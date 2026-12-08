<?php
/** Controlador frontal de la API: api/index.php?r=<ruta> */
declare(strict_types=1);

ini_set('display_errors', '0');
$raiz = dirname(__DIR__, 2);
$config = require "$raiz/config/config.php";
date_default_timezone_set($config['zona_horaria']);

foreach (['Database', 'Http', 'Validator', 'Auth', 'services/EquipoService', 'services/BitacoraService',
          'services/TicketService', 'services/RespaldoService'] as $archivo) {
    require "$raiz/src/$archivo.php";
}
Database::configurar($config);

try {
    Auth::iniciar();
    $ruta = (string) ($_GET['r'] ?? '');
    $metodo = $_SERVER['REQUEST_METHOD'];

    // Protección CSRF: un sitio externo no puede enviar esta cabecera sin permiso CORS
    if ($metodo === 'POST' && ($_SERVER['HTTP_X_LABCONTROL'] ?? '') !== '1') {
        throw new ApiError('Petición no autorizada.', 403);
    }

    $personal = Auth::usuario() !== null;
    $mensaje = static fn(string $m) => Http::json(['mensaje' => $m]);

    switch ("$metodo $ruta") {
        // --- Acceso público (alumno / docente) ---
        case 'GET sesion':
            Http::json(['usuario' => Auth::usuario()]);
            break;
        case 'GET mapa':
            Http::json(EquipoService::mapa($personal));
            break;
        case 'POST login':
            Http::json(['usuario' => Auth::login(Http::cuerpo())]);
            break;
        case 'POST logout':
            Auth::logout();
            $mensaje('Sesión cerrada.');
            break;
        case 'POST checkin':
            $mensaje(BitacoraService::checkin(Http::cuerpo()));
            break;
        case 'POST checkout':
            $mensaje(BitacoraService::checkout(Http::cuerpo(), $personal));
            break;
        case 'POST tickets/crear':
            $mensaje(TicketService::crear(Http::cuerpo()));
            break;

        // --- Panel restringido (encargado y administrador) ---
        case 'POST password':
            Auth::cambiarPassword(Http::cuerpo());
            $mensaje('Contraseña actualizada.');
            break;
        case 'GET tickets':
            Auth::requerirPersonal();
            Http::json(TicketService::listar($_GET));
            break;
        case 'POST tickets/actualizar':
            Auth::requerirPersonal();
            $mensaje(TicketService::actualizar(Http::cuerpo()));
            break;
        case 'GET bitacora':
            Auth::requerirPersonal();
            Http::json(BitacoraService::historial($_GET));
            break;
        case 'POST equipos/guardar':
            Auth::requerirPersonal();
            EquipoService::guardar(Http::cuerpo());
            $mensaje('Equipo guardado.');
            break;
        case 'POST salas/crear':
            Auth::requerirPersonal();
            EquipoService::crearSala(Http::cuerpo());
            $mensaje('Sala creada.');
            break;
        case 'POST software/crear':
            Auth::requerirPersonal();
            EquipoService::crearSoftware(Http::cuerpo());
            $mensaje('Software agregado.');
            break;
        case 'GET respaldo/json':
            Auth::requerirPersonal();
            header('Content-Disposition: attachment; filename="labcontrol_respaldo_' . date('Ymd_His') . '.json"');
            Http::json(RespaldoService::exportarJson());
            break;
        case 'GET respaldo/csv':
            Auth::requerirPersonal();
            RespaldoService::enviarCsv((string) ($_GET['tabla'] ?? ''));
            break;

        // --- Exclusivo del administrador ---
        case 'POST equipos/eliminar':
            Auth::requerirAdmin();
            $mensaje(EquipoService::eliminar((int) (Http::cuerpo()['id'] ?? 0)));
            break;
        case 'POST salas/eliminar':
            Auth::requerirAdmin();
            EquipoService::eliminarSala((int) (Http::cuerpo()['id'] ?? 0));
            $mensaje('Sala eliminada.');
            break;
        case 'POST software/eliminar':
            Auth::requerirAdmin();
            EquipoService::eliminarSoftware((int) (Http::cuerpo()['id'] ?? 0));
            $mensaje('Software eliminado.');
            break;
        case 'POST respaldo/importar-json':
            Auth::requerirAdmin();
            $mensaje(RespaldoService::importarJson(Http::cuerpo()));
            break;
        case 'POST respaldo/importar-csv':
            Auth::requerirAdmin();
            $mensaje(RespaldoService::importarCsvEquipos((string) (Http::cuerpo()['csv'] ?? '')));
            break;

        default:
            throw new ApiError('Ruta no encontrada.', 404);
    }
} catch (ApiError $e) {
    Http::json(['error' => $e->getMessage(), 'campos' => $e->campos], $e->status);
} catch (PDOException $e) {
    error_log($e->getMessage());
    if (($e->errorInfo[1] ?? 0) === 1062) {
        Http::json(['error' => 'Ese registro ya existe (dato duplicado).'], 409);
    } else {
        Http::json(['error' => 'Error de base de datos. Verifica que MySQL esté encendido y que importaste los scripts.'], 500);
    }
} catch (Throwable $e) {
    error_log((string) $e);
    Http::json(['error' => 'Ocurrió un error inesperado.'], 500);
}
