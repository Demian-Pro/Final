<?php
/** Exportación e importación de respaldos (JSON completo y CSV). Nunca incluye contraseñas. */
final class RespaldoService
{
    /** Orden de inserción (padres antes que hijos) y columnas permitidas. */
    private const TABLAS = [
        'salas'           => ['id', 'nombre', 'ubicacion'],
        'software'        => ['id', 'nombre', 'tipo'],
        'equipos'         => ['id', 'codigo', 'numero_serie', 'sala_id', 'mesa', 'posicion', 'procesador', 'ram_gb',
                              'almacenamiento', 'perifericos', 'sistema_operativo', 'fuera_servicio', 'eliminado_en'],
        'equipo_software' => ['equipo_id', 'software_id'],
        'bitacora'        => ['id', 'equipo_id', 'matricula', 'alumno', 'grupo', 'docente', 'asignatura', 'hora_entrada', 'hora_salida'],
        'tickets'         => ['id', 'equipo_id', 'reporta_id', 'reporta_nombre', 'reporta_tipo', 'categoria', 'prioridad',
                              'descripcion', 'estatus', 'solucion', 'creado_en', 'actualizado_en'],
    ];

    private const CSV_EQUIPOS = ['codigo', 'numero_serie', 'sala', 'mesa', 'posicion', 'procesador', 'ram_gb',
                                 'almacenamiento', 'perifericos', 'sistema_operativo', 'fuera_servicio', 'software'];

    public static function exportarJson(): array
    {
        $respaldo = ['sistema' => 'LabControl', 'version' => 1, 'generado' => date('c'), 'tablas' => []];
        Database::transaccion(function () use (&$respaldo) {
            foreach (self::TABLAS as $tabla => $columnas) {
                $respaldo['tablas'][$tabla] = Database::todos('SELECT ' . implode(', ', $columnas) . " FROM $tabla");
            }
        });
        return $respaldo;
    }

    /** Reemplaza TODOS los datos. Si algo falla no cambia nada (transacción). */
    public static function importarJson(array $respaldo): string
    {
        if (($respaldo['sistema'] ?? '') !== 'LabControl' || ($respaldo['version'] ?? 0) !== 1) {
            throw new ApiError('El archivo no es un respaldo de LabControl.', 422);
        }
        foreach (self::TABLAS as $tabla => $columnas) {
            $filas = $respaldo['tablas'][$tabla] ?? null;
            if (!is_array($filas)) {
                throw new ApiError("Al respaldo le falta la tabla $tabla.", 422);
            }
            foreach ($filas as $fila) {
                if (!is_array($fila) || array_diff($columnas, array_keys($fila))) {
                    throw new ApiError("Hay un registro incompleto en $tabla.", 422);
                }
                foreach ($columnas as $c) {
                    if ($fila[$c] !== null && (!is_scalar($fila[$c]) || trim((string) $fila[$c]) === '')) {
                        throw new ApiError("Hay un dato vacío o no válido en $tabla.$c.", 422);
                    }
                }
            }
        }

        try {
            Database::transaccion(function () use ($respaldo) {
                foreach (array_reverse(array_keys(self::TABLAS)) as $tabla) {
                    Database::consultar("DELETE FROM $tabla");
                }
                foreach (self::TABLAS as $tabla => $columnas) {
                    $marcas = implode(', ', array_fill(0, count($columnas), '?'));
                    $st = Database::conexion()->prepare("INSERT INTO $tabla (" . implode(', ', $columnas) . ") VALUES ($marcas)");
                    foreach ($respaldo['tablas'][$tabla] as $fila) {
                        $st->execute(array_map(fn($c) => $fila[$c], $columnas));
                    }
                }
            });
        } catch (PDOException $e) {
            throw new ApiError('El respaldo tiene datos duplicados o inconsistentes. No se modificó nada.', 422);
        }
        return 'Respaldo restaurado correctamente.';
    }

    public static function exportarCsv(string $tabla): array
    {
        switch ($tabla) {
            case 'equipos':
                $nombres = array_column(Database::todos('SELECT id, nombre FROM software'), 'nombre', 'id');
                $filas = array_map(function (array $e) use ($nombres) {
                    $e['software'] = implode('|', array_map(fn($id) => $nombres[$id], $e['software']));
                    return array_map(fn($c) => $e[$c], self::CSV_EQUIPOS);
                }, EquipoService::listar(true));
                return [self::CSV_EQUIPOS, $filas];
            case 'bitacora':
                $filas = Database::todos(
                    'SELECT e.codigo, b.matricula, b.alumno, b.grupo, b.docente, b.asignatura, b.hora_entrada, b.hora_salida
                     FROM bitacora b JOIN equipos e ON e.id = b.equipo_id ORDER BY b.hora_entrada');
                break;
            case 'tickets':
                $filas = Database::todos(
                    'SELECT t.id AS folio, e.codigo, t.reporta_id, t.reporta_nombre, t.reporta_tipo, t.categoria, t.prioridad,
                            t.descripcion, t.estatus, t.solucion, t.creado_en, t.actualizado_en
                     FROM tickets t JOIN equipos e ON e.id = t.equipo_id ORDER BY t.id');
                break;
            default:
                throw new ApiError('Tabla no disponible para exportar.', 404);
        }
        return [$filas ? array_keys($filas[0]) : ['sin_registros'], array_map('array_values', $filas)];
    }

    public static function enviarCsv(string $tabla): void
    {
        [$encabezados, $filas] = self::exportarCsv($tabla);
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="labcontrol_' . $tabla . '_' . date('Ymd_His') . '.csv"');
        $salida = fopen('php://output', 'w');
        fwrite($salida, "\xEF\xBB\xBF"); // para que Excel respete los acentos
        fputcsv($salida, $encabezados, ',', '"', '');
        foreach ($filas as $fila) {
            // Evita que Excel interprete un texto como fórmula
            fputcsv($salida, array_map(
                fn($v) => is_string($v) && preg_match('/^[=+\-@]/', $v) ? "'$v" : $v,
                $fila
            ), ',', '"', '');
        }
        fclose($salida);
    }

    /** Alta o actualización masiva de equipos (se identifica cada uno por su código). */
    public static function importarCsvEquipos(string $contenido): string
    {
        $contenido = preg_replace('/^\xEF\xBB\xBF/', '', $contenido);
        if (!mb_check_encoding($contenido, 'UTF-8')) {
            throw new ApiError('Guarda el archivo como "CSV UTF-8" e inténtalo de nuevo.', 422);
        }
        $f = fopen('php://temp', 'r+');
        fwrite($f, $contenido);
        rewind($f);

        $primera = (string) fgets($f);
        $sep = substr_count($primera, ';') > substr_count($primera, ',') ? ';' : ',';
        rewind($f);
        $encabezados = array_map('trim', fgetcsv($f, null, $sep, '"', '') ?: []);
        if ($faltan = array_diff(self::CSV_EQUIPOS, $encabezados)) {
            throw new ApiError('Faltan columnas en el CSV: ' . implode(', ', $faltan), 422);
        }

        $filas = [];
        $linea = 1;
        $vistos = [];
        while (($celdas = fgetcsv($f, null, $sep, '"', '')) !== false) {
            $linea++;
            if (implode('', array_map('strval', $celdas)) === '') {
                continue;
            }
            if (count($celdas) !== count($encabezados)) {
                throw new ApiError("Línea $linea: número de columnas incorrecto.", 422);
            }
            $fila = array_map(
                fn($v) => preg_replace('/^\'(?=[=+\-@])/', '', trim($v)),
                array_combine($encabezados, $celdas)
            );
            $codigo = mb_strtoupper($fila['codigo']);
            if (isset($vistos[$codigo])) {
                throw new ApiError("Línea $linea: el código $codigo está repetido en el archivo.", 422);
            }
            $vistos[$codigo] = true;
            $filas[$linea] = $fila;
        }
        fclose($f);
        if (!$filas) {
            throw new ApiError('El archivo no contiene equipos.', 422);
        }

        // Cada fila se valida igual que el formulario. Con un solo error no se guarda nada.
        $salas = $softwares = [];
        foreach (Database::todos('SELECT id, nombre FROM salas') as $s) {
            $salas[mb_strtolower($s['nombre'])] = $s['id'];
        }
        foreach (Database::todos('SELECT id, nombre FROM software') as $s) {
            $softwares[mb_strtolower($s['nombre'])] = $s['id'];
        }

        $nuevos = $cambiados = 0;
        Database::transaccion(function () use ($filas, $salas, $softwares, &$nuevos, &$cambiados) {
            foreach ($filas as $linea => $fila) {
                $fila['sala_id'] = $salas[mb_strtolower($fila['sala'])]
                    ?? throw new ApiError("Línea $linea: la sala \"{$fila['sala']}\" no existe.", 422);
                $fila['software'] = [];
                foreach (array_filter(array_map('trim', explode('|', $filas[$linea]['software']))) as $nombre) {
                    $fila['software'][] = $softwares[mb_strtolower($nombre)]
                        ?? throw new ApiError("Línea $linea: el software \"$nombre\" no está en el catálogo.", 422);
                }
                $actual = Database::uno('SELECT id FROM equipos WHERE codigo = ? AND eliminado_en IS NULL', [$fila['codigo']]);
                $fila['id'] = $actual['id'] ?? 0;
                try {
                    EquipoService::guardar($fila);
                } catch (ApiError $e) {
                    throw new ApiError("Línea $linea: {$e->getMessage()}", 422);
                }
                $actual ? $cambiados++ : $nuevos++;
            }
        });
        return "Importación terminada: $nuevos equipos nuevos y $cambiados actualizados.";
    }
}
