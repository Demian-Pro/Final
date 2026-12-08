<?php
/** Check-in y check-out de estaciones. */
final class BitacoraService
{
    public static function checkin(array $datos): string
    {
        $v = new Validator($datos);
        $equipoId   = $v->entero('equipo_id', 1, PHP_INT_MAX);
        $matricula  = $v->matricula('matricula');
        $alumno     = $v->persona('alumno');
        $grupo      = $v->codigo('grupo', '/^[A-Z0-9-]{1,15}$/', 'Ejemplo: 5A o ISC-501.');
        $docente    = $v->persona('docente');
        $asignatura = $v->texto('asignatura', 3, 80);
        $v->comprobar();

        return Database::transaccion(function () use ($equipoId, $matricula, $alumno, $grupo, $docente, $asignatura) {
            $equipo = EquipoService::bloquear($equipoId);
            if ($equipo['estado'] === 'en_uso') {
                throw new ApiError('Ese equipo ya está ocupado.', 409);
            }
            if ($equipo['estado'] === 'fuera_servicio') {
                throw new ApiError('Ese equipo está fuera de servicio.', 409);
            }
            $otra = Database::uno(
                'SELECT e.codigo FROM bitacora b JOIN equipos e ON e.id = b.equipo_id WHERE b.matricula = ? AND b.hora_salida IS NULL',
                [$matricula]
            );
            if ($otra) {
                throw new ApiError("La matrícula $matricula ya tiene una sesión abierta en {$otra['codigo']}.", 409);
            }
            Database::consultar(
                'INSERT INTO bitacora (equipo_id, matricula, alumno, grupo, docente, asignatura, hora_entrada)
                 VALUES (?, ?, ?, ?, ?, ?, NOW())',
                [$equipoId, $matricula, $alumno, $grupo, $docente, $asignatura]
            );
            return "Entrada registrada en {$equipo['codigo']}.";
        });
    }

    /**
     * Alumno: basta su matrícula (cierra su propia sesión).
     * Personal: puede liberar un equipo indicando equipo_id.
     */
    public static function checkout(array $datos, bool $esPersonal): string
    {
        if ($esPersonal && !empty($datos['equipo_id'])) {
            $campo = 'b.equipo_id';
            $valor = (int) $datos['equipo_id'];
        } else {
            $v = new Validator($datos);
            $valor = $v->matricula('matricula');
            $v->comprobar();
            $campo = 'b.matricula';
        }

        return Database::transaccion(function () use ($campo, $valor) {
            $s = Database::uno(
                "SELECT b.id, e.codigo FROM bitacora b JOIN equipos e ON e.id = b.equipo_id
                 WHERE $campo = ? AND b.hora_salida IS NULL FOR UPDATE",
                [$valor]
            );
            if (!$s) {
                throw new ApiError('No hay ninguna sesión abierta con esos datos.', 404);
            }
            Database::consultar('UPDATE bitacora SET hora_salida = NOW() WHERE id = ?', [$s['id']]);
            return "Salida registrada. {$s['codigo']} quedó libre.";
        });
    }

    public static function historial(array $filtros): array
    {
        $where = [];
        $params = [];
        $q = trim((string) ($filtros['q'] ?? ''));
        if ($q !== '') {
            $where[] = '(b.matricula LIKE ? OR b.alumno LIKE ? OR e.codigo LIKE ? OR b.grupo LIKE ?)';
            $params = array_fill(0, 4, '%' . addcslashes($q, '%_\\') . '%');
        }
        $fecha = (string) ($filtros['fecha'] ?? '');
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
            $where[] = 'DATE(b.hora_entrada) = ?';
            $params[] = $fecha;
        }
        return Database::todos(
            'SELECT b.id, b.equipo_id, e.codigo, b.matricula, b.alumno, b.grupo, b.docente, b.asignatura, b.hora_entrada, b.hora_salida
             FROM bitacora b JOIN equipos e ON e.id = b.equipo_id'
            . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
            . ' ORDER BY b.hora_salida IS NULL DESC, b.hora_entrada DESC LIMIT 200',
            $params
        );
    }
}
