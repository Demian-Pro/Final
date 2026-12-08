<?php
/** Incidencias. El color del equipo se deriva de los tickets sin resolver. */
final class TicketService
{
    private const CATEGORIAS = ['hardware', 'software', 'red', 'periferico', 'otro'];
    private const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
    private const ESTATUS = ['abierto', 'en_revision', 'resuelto'];

    public static function crear(array $datos): string
    {
        $v = new Validator($datos);
        $equipoId    = $v->entero('equipo_id', 1, PHP_INT_MAX);
        $reportaId   = $v->matricula('reporta_id');
        $nombre      = $v->persona('reporta_nombre');
        $tipo        = $v->opcion('reporta_tipo', ['alumno', 'docente']);
        $categoria   = $v->opcion('categoria', self::CATEGORIAS);
        $prioridad   = $v->opcion('prioridad', self::PRIORIDADES);
        $descripcion = $v->texto('descripcion', 10, 500);
        $v->comprobar();

        return Database::transaccion(function () use ($equipoId, $reportaId, $nombre, $tipo, $categoria, $prioridad, $descripcion) {
            $equipo = EquipoService::bloquear($equipoId);
            self::impedirDuplicado($equipoId, $categoria);
            Database::consultar(
                'INSERT INTO tickets (equipo_id, reporta_id, reporta_nombre, reporta_tipo, categoria, prioridad, descripcion, creado_en, actualizado_en)
                 VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
                [$equipoId, $reportaId, $nombre, $tipo, $categoria, $prioridad, $descripcion]
            );
            $folio = Database::conexion()->lastInsertId();
            return "Reporte #$folio enviado para {$equipo['codigo']}.";
        });
    }

    public static function actualizar(array $datos): string
    {
        $v = new Validator($datos);
        $id        = $v->entero('id', 1, PHP_INT_MAX);
        $estatus   = $v->opcion('estatus', self::ESTATUS);
        $prioridad = $v->opcion('prioridad', self::PRIORIDADES);
        $solucion  = $estatus === 'resuelto' ? $v->texto('solucion', 5, 500) : trim((string) ($datos['solucion'] ?? ''));
        if (mb_strlen($solucion) > 500) {
            $v->error('solucion', 'Máximo 500 caracteres.');
        }
        $v->comprobar();

        return Database::transaccion(function () use ($id, $estatus, $prioridad, $solucion) {
            $t = Database::uno(
                'SELECT t.equipo_id, t.categoria, e.eliminado_en FROM tickets t JOIN equipos e ON e.id = t.equipo_id
                 WHERE t.id = ? FOR UPDATE',
                [$id]
            );
            if (!$t) {
                throw new ApiError('El ticket no existe.', 404);
            }
            if ($estatus !== 'resuelto') {
                if ($t['eliminado_en']) {
                    throw new ApiError('No se puede reabrir: el equipo fue dado de baja.', 409);
                }
                self::impedirDuplicado((int) $t['equipo_id'], $t['categoria'], $id);
            }
            Database::consultar(
                'UPDATE tickets SET estatus = ?, prioridad = ?, solucion = ?, actualizado_en = NOW() WHERE id = ?',
                [$estatus, $prioridad, $solucion === '' ? null : $solucion, $id]
            );
            return "Ticket #$id actualizado.";
        });
    }

    private static function impedirDuplicado(int $equipoId, string $categoria, int $excepto = 0): void
    {
        $previo = Database::uno(
            "SELECT id FROM tickets WHERE equipo_id = ? AND categoria = ? AND estatus <> 'resuelto' AND id <> ?",
            [$equipoId, $categoria, $excepto]
        );
        if ($previo) {
            throw new ApiError("Ya hay un reporte abierto (#{$previo['id']}) de esa categoría para este equipo.", 409);
        }
    }

    public static function listar(array $filtros): array
    {
        $estatus = (string) ($filtros['estatus'] ?? '');
        $valido = in_array($estatus, self::ESTATUS, true);
        return Database::todos(
            'SELECT t.id, t.equipo_id, e.codigo, t.reporta_id, t.reporta_nombre, t.reporta_tipo, t.categoria, t.prioridad,
                    t.descripcion, t.estatus, t.solucion, t.creado_en, t.actualizado_en
             FROM tickets t JOIN equipos e ON e.id = t.equipo_id'
            . ($valido ? ' WHERE t.estatus = ?' : '')
            . " ORDER BY t.estatus = 'resuelto', FIELD(t.prioridad,'critica','alta','media','baja'), t.creado_en DESC LIMIT 200",
            $valido ? [$estatus] : []
        );
    }
}
