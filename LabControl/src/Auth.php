<?php
/** Sesión y control de roles. Alumno/Docente = sin sesión. Personal = admin o encargado. */
final class Auth
{
    public static function iniciar(): void
    {
        session_name('labcontrol');
        session_set_cookie_params([
            'httponly' => true,
            'samesite' => 'Strict',
            'secure'   => !empty($_SERVER['HTTPS']),
        ]);
        session_start();
    }

    public static function usuario(): ?array
    {
        return $_SESSION['usuario'] ?? null;
    }

    public static function requerirPersonal(): array
    {
        return self::usuario() ?? throw new ApiError('Inicia sesión como encargado o administrador.', 401);
    }

    public static function requerirAdmin(): array
    {
        $u = self::requerirPersonal();
        if ($u['rol'] !== 'admin') {
            throw new ApiError('Esta acción es exclusiva del administrador.', 403);
        }
        return $u;
    }

    public static function login(array $datos): array
    {
        $u = Database::uno('SELECT * FROM usuarios WHERE usuario = ?', [trim((string) ($datos['usuario'] ?? ''))]);
        if (!$u || !password_verify((string) ($datos['password'] ?? ''), $u['password_hash'])) {
            sleep(1); // frena los intentos por fuerza bruta
            throw new ApiError('Usuario o contraseña incorrectos.', 401);
        }
        session_regenerate_id(true);
        return $_SESSION['usuario'] = [
            'id' => (int) $u['id'], 'nombre' => $u['nombre'], 'rol' => $u['rol'],
        ];
    }

    public static function logout(): void
    {
        $_SESSION = [];
        session_destroy();
    }

    public static function cambiarPassword(array $datos): void
    {
        $u = self::requerirPersonal();
        $nueva = (string) ($datos['nueva'] ?? '');
        $fila = Database::uno('SELECT password_hash FROM usuarios WHERE id = ?', [$u['id']]);
        if (!$fila || !password_verify((string) ($datos['actual'] ?? ''), $fila['password_hash'])) {
            throw new ApiError('La contraseña actual no es correcta.', 422, ['actual' => 'No coincide.']);
        }
        if (strlen($nueva) < 8 || strlen($nueva) > 72) {
            throw new ApiError('La nueva contraseña debe tener de 8 a 72 caracteres.', 422, ['nueva' => 'De 8 a 72 caracteres.']);
        }
        Database::consultar('UPDATE usuarios SET password_hash = ? WHERE id = ?', [password_hash($nueva, PASSWORD_BCRYPT), $u['id']]);
    }
}
