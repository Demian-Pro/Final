<?php
/** Error de negocio que se devuelve al navegador con su código HTTP. */
final class ApiError extends RuntimeException
{
    public function __construct(string $mensaje, public int $status = 400, public array $campos = [])
    {
        parent::__construct($mensaje);
    }
}

final class Http
{
    public static function json(mixed $datos, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    }

    public static function cuerpo(): array
    {
        $datos = json_decode(file_get_contents('php://input') ?: '', true);
        if (!is_array($datos)) {
            throw new ApiError('La petición no contiene datos válidos.');
        }
        return $datos;
    }
}
