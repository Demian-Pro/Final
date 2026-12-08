<?php
/** Acceso a datos: una sola conexión PDO y utilidades de consulta. */
final class Database
{
    private static ?PDO $pdo = null;
    private static array $config = [];

    public static function configurar(array $config): void
    {
        self::$config = $config;
    }

    public static function conexion(): PDO
    {
        if (self::$pdo === null) {
            $c = self::$config['db'];
            self::$pdo = new PDO(
                "mysql:host={$c['host']};port={$c['port']};dbname={$c['nombre']};charset=utf8mb4",
                $c['usuario'],
                $c['password'],
                [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES   => false,
                ]
            );
            // Modo estricto y misma zona horaria en PHP y en la base
            self::$pdo->exec("SET SESSION sql_mode = 'STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION'");
            self::$pdo->prepare('SET time_zone = ?')->execute([date('P')]);
        }
        return self::$pdo;
    }

    public static function consultar(string $sql, array $params = []): PDOStatement
    {
        $st = self::conexion()->prepare($sql);
        $st->execute($params);
        return $st;
    }

    public static function todos(string $sql, array $params = []): array
    {
        return self::consultar($sql, $params)->fetchAll();
    }

    public static function uno(string $sql, array $params = []): ?array
    {
        return self::consultar($sql, $params)->fetch() ?: null;
    }

    public static function transaccion(callable $fn): mixed
    {
        $pdo = self::conexion();
        if ($pdo->inTransaction()) {
            return $fn(); // ya hay una transacción abierta: se reutiliza
        }
        $pdo->beginTransaction();
        try {
            $resultado = $fn();
            $pdo->commit();
            return $resultado;
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }
}
