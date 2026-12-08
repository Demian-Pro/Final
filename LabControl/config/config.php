<?php
/**
 * Configuración de LabControl. Los valores por defecto son los de XAMPP.
 * Para cambiarlos sin tocar este archivo (y sin subir contraseñas a Git):
 *   - define variables de entorno LABCONTROL_DB_HOST / PORT / NAME / USER / PASS, o
 *   - copia config.local.example.php como config.local.php y edítalo (está en .gitignore).
 */
$config = [
    'db' => [
        'host'     => getenv('LABCONTROL_DB_HOST') ?: '127.0.0.1',
        'port'     => (int) (getenv('LABCONTROL_DB_PORT') ?: 3306),
        'nombre'   => getenv('LABCONTROL_DB_NAME') ?: 'labcontrol',
        'usuario'  => getenv('LABCONTROL_DB_USER') ?: 'root',
        'password' => getenv('LABCONTROL_DB_PASS') ?: '',
    ],
    'zona_horaria' => 'America/Mexico_City',
];

$local = __DIR__ . '/config.local.php';
if (is_file($local)) {
    $config = array_replace_recursive($config, require $local);
}

return $config;
