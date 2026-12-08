<?php
/** Configuración de LabControl. Los valores por defecto son los de XAMPP. */
return [
    'db' => [
        'host'     => getenv('LABCONTROL_DB_HOST') ?: '127.0.0.1',
        'port'     => (int) (getenv('LABCONTROL_DB_PORT') ?: 3306),
        'nombre'   => getenv('LABCONTROL_DB_NAME') ?: 'labcontrol',
        'usuario'  => getenv('LABCONTROL_DB_USER') ?: 'root',
        'password' => getenv('LABCONTROL_DB_PASS') ?: '',
    ],
    'zona_horaria' => 'America/Mexico_City',
];
