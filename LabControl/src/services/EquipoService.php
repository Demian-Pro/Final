<?php
/** Mapa, inventario (CRUD) y catálogos de salas y software. */
final class EquipoService
{
    private const SELECT = 'SELECT e.id, e.codigo, e.numero_serie, e.sala_id, s.nombre AS sala, e.mesa, e.posicion,
            e.procesador, e.ram_gb, e.almacenamiento, e.perifericos, e.sistema_operativo, e.fuera_servicio, v.estado
        FROM equipos e
        JOIN salas s ON s.id = e.sala_id
        JOIN v_equipos_estado v ON v.equipo_id = e.id';

    /** Equipos activos con su estado calculado y software. */
    public static function listar(bool $esPersonal): array
    {
        $equipos = Database::todos(self::SELECT . ' ORDER BY s.nombre, e.mesa, e.posicion');

        $software = [];
        foreach (Database::todos('SELECT equipo_id, software_id FROM equipo_software') as $f) {
            $software[$f['equipo_id']][] = (int) $f['software_id'];
        }
        $tickets = [];
        foreach (Database::todos("SELECT equipo_id, COUNT(*) AS n FROM tickets WHERE estatus <> 'resuelto' GROUP BY equipo_id") as $f) {
            $tickets[$f['equipo_id']] = (int) $f['n'];
        }
        $sesiones = [];
        foreach (Database::todos('SELECT equipo_id, matricula, alumno, grupo, docente, asignatura, hora_entrada FROM bitacora WHERE hora_salida IS NULL') as $f) {
            $sesiones[$f['equipo_id']] = $f;
        }

        return array_map(function (array $e) use ($software, $tickets, $sesiones, $esPersonal) {
            $e['software'] = $software[$e['id']] ?? [];
            $e['tickets_abiertos'] = $tickets[$e['id']] ?? 0;
            $e['con_sesion'] = isset($sesiones[$e['id']]);
            // Los datos personales y el número de serie solo los ve el personal
            if ($esPersonal) {
                $e['sesion'] = $sesiones[$e['id']] ?? null;
            } else {
                unset($e['numero_serie']);
            }
            return $e;
        }, $equipos);
    }

    public static function mapa(bool $esPersonal): array
    {
        return [
            'salas'    => Database::todos('SELECT id, nombre, ubicacion FROM salas ORDER BY nombre'),
            'software' => Database::todos('SELECT id, nombre, tipo FROM software ORDER BY tipo, nombre'),
            'equipos'  => self::listar($esPersonal),
        ];
    }

    /** Bloquea la fila del equipo dentro de una transacción y devuelve su estado actual. */
    public static function bloquear(int $id): array
    {
        $e = Database::uno('SELECT id, codigo FROM equipos WHERE id = ? AND eliminado_en IS NULL FOR UPDATE', [$id]);
        if (!$e) {
            throw new ApiError('El equipo no existe.', 404);
        }
        $e['estado'] = Database::uno('SELECT estado FROM v_equipos_estado WHERE equipo_id = ?', [$id])['estado'];
        return $e;
    }

    /** Crea (sin id) o actualiza (con id) un equipo. */
    public static function guardar(array $datos): int
    {
        $id = (int) ($datos['id'] ?? 0);
        $v = new Validator($datos);
        $e = [
            'codigo'            => $v->codigo('codigo', '/^[A-Z0-9]{2,10}-PC\d{2,3}$/', 'Usa el formato LAB1-PC04.'),
            'numero_serie'      => $v->codigo('numero_serie', '/^[A-Z0-9-]{4,40}$/', 'De 4 a 40 letras, números o guiones.'),
            'sala_id'           => $v->entero('sala_id', 1, 1000000),
            'mesa'              => $v->entero('mesa', 1, 50),
            'posicion'          => $v->entero('posicion', 1, 12),
            'procesador'        => $v->texto('procesador', 3, 80),
            'ram_gb'            => $v->entero('ram_gb', 1, 1024),
            'almacenamiento'    => $v->texto('almacenamiento', 3, 60),
            'perifericos'       => $v->texto('perifericos', 3, 200),
            'sistema_operativo' => $v->texto('sistema_operativo', 3, 60),
            'fuera_servicio'    => empty($datos['fuera_servicio']) ? 0 : 1,
        ];
        $v->comprobar();
        $software = array_unique(array_map('intval', is_array($datos['software'] ?? null) ? $datos['software'] : []));

        return Database::transaccion(function () use ($id, $e, $software, $v) {
            if ($id && !Database::uno('SELECT id FROM equipos WHERE id = ? AND eliminado_en IS NULL FOR UPDATE', [$id])) {
                throw new ApiError('El equipo no existe.', 404);
            }
            if (!Database::uno('SELECT id FROM salas WHERE id = ?', [$e['sala_id']])) {
                $v->error('sala_id', 'La sala no existe.');
            }
            foreach (['codigo' => 'ese ID', 'numero_serie' => 'ese número de serie'] as $campo => $nombre) {
                $otro = Database::uno("SELECT codigo, eliminado_en FROM equipos WHERE $campo = ? AND id <> ?", [$e[$campo], $id]);
                if ($otro) {
                    $v->error($campo, $otro['eliminado_en']
                        ? "Un equipo dado de baja ya usó $nombre."
                        : "Ya existe un equipo con $nombre ({$otro['codigo']}).");
                }
            }
            $ocupado = Database::uno(
                'SELECT codigo FROM equipos WHERE sala_id = ? AND mesa = ? AND posicion = ? AND eliminado_en IS NULL AND id <> ?',
                [$e['sala_id'], $e['mesa'], $e['posicion'], $id]
            );
            if ($ocupado) {
                $v->error('posicion', "Ese lugar ya lo ocupa {$ocupado['codigo']}.");
            }
            $v->comprobar();

            $columnas = array_keys($e);
            if ($id) {
                $set = implode(', ', array_map(fn($c) => "$c = ?", $columnas));
                Database::consultar("UPDATE equipos SET $set WHERE id = ?", [...array_values($e), $id]);
            } else {
                $marcas = implode(', ', array_fill(0, count($columnas), '?'));
                Database::consultar('INSERT INTO equipos (' . implode(', ', $columnas) . ") VALUES ($marcas)", array_values($e));
                $id = (int) Database::conexion()->lastInsertId();
            }

            Database::consultar('DELETE FROM equipo_software WHERE equipo_id = ?', [$id]);
            foreach ($software as $softwareId) {
                if (!Database::uno('SELECT id FROM software WHERE id = ?', [$softwareId])) {
                    throw new ApiError('Se seleccionó un software que no existe.', 422);
                }
                Database::consultar('INSERT INTO equipo_software VALUES (?, ?)', [$id, $softwareId]);
            }
            return $id;
        });
    }

    /** Borra el equipo. Si tiene historial se da de baja para no perder la bitácora. */
    public static function eliminar(int $id): string
    {
        return Database::transaccion(function () use ($id) {
            $e = self::bloquear($id);
            if (Database::uno('SELECT id FROM bitacora WHERE equipo_id = ? AND hora_salida IS NULL', [$id])) {
                throw new ApiError('El equipo está en uso. Registra primero la salida.', 409);
            }
            $historial = Database::uno(
                'SELECT (SELECT COUNT(*) FROM bitacora WHERE equipo_id = ?) + (SELECT COUNT(*) FROM tickets WHERE equipo_id = ?) AS n',
                [$id, $id]
            )['n'];
            if (!$historial) {
                Database::consultar('DELETE FROM equipos WHERE id = ?', [$id]);
                return "{$e['codigo']} eliminado.";
            }
            Database::consultar(
                "UPDATE tickets SET estatus = 'resuelto', solucion = 'Equipo dado de baja.', actualizado_en = NOW()
                 WHERE equipo_id = ? AND estatus <> 'resuelto'",
                [$id]
            );
            Database::consultar('UPDATE equipos SET eliminado_en = NOW() WHERE id = ?', [$id]);
            return "{$e['codigo']} dado de baja. Su historial se conserva.";
        });
    }

    public static function crearSala(array $datos): void
    {
        $v = new Validator($datos);
        $nombre = $v->texto('nombre', 3, 60);
        $ubicacion = $v->texto('ubicacion', 3, 100);
        if (Database::uno('SELECT id FROM salas WHERE nombre = ?', [$nombre])) {
            $v->error('nombre', 'Ya existe una sala con ese nombre.');
        }
        $v->comprobar();
        Database::consultar('INSERT INTO salas (nombre, ubicacion) VALUES (?, ?)', [$nombre, $ubicacion]);
    }

    public static function eliminarSala(int $id): void
    {
        if (Database::uno('SELECT id FROM equipos WHERE sala_id = ? LIMIT 1', [$id])) {
            throw new ApiError('La sala tiene equipos (o historial de equipos) y no puede eliminarse.', 409);
        }
        Database::consultar('DELETE FROM salas WHERE id = ?', [$id]);
    }

    public static function crearSoftware(array $datos): void
    {
        $v = new Validator($datos);
        $nombre = $v->texto('nombre', 1, 60);
        $tipo = $v->opcion('tipo', ['ide', 'base_datos', 'compilador', 'otro']);
        if (Database::uno('SELECT id FROM software WHERE nombre = ?', [$nombre])) {
            $v->error('nombre', 'Ese software ya está registrado.');
        }
        $v->comprobar();
        Database::consultar('INSERT INTO software (nombre, tipo) VALUES (?, ?)', [$nombre, $tipo]);
    }

    public static function eliminarSoftware(int $id): void
    {
        if (Database::uno('SELECT 1 FROM equipo_software WHERE software_id = ? LIMIT 1', [$id])) {
            throw new ApiError('Hay equipos con ese software instalado. Quítalo de ellos primero.', 409);
        }
        Database::consultar('DELETE FROM software WHERE id = ?', [$id]);
    }
}
