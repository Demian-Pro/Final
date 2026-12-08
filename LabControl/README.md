# LabControl
[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)
![PHP 8](https://img.shields.io/badge/PHP-8%2B-777BB4?logo=php&logoColor=white)
![MySQL/MariaDB](https://img.shields.io/badge/MySQL-MariaDB-4479A1?logo=mysql&logoColor=white)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-green)

Sistema de Gestión y Control de Laboratorios de Cómputo.
PHP 8 + MySQL/MariaDB + HTML, CSS y JavaScript sin frameworks (no necesita Internet, npm ni Composer).

## Clonar
```bash
git clone https://github.com/TU_USUARIO/LabControl.git
```

## Instalación con XAMPP
1. Copia la carpeta `LabControl` en `C:\xampp\htdocs\`.
2. En el panel de XAMPP enciende **Apache** y **MySQL**.
3. Abre `http://localhost/phpmyadmin`, pestaña **Importar**, y sube en este orden:
   1. `database/01_estructura.sql`
   2. `database/02_datos_ejemplo.sql`
4. Abre `http://localhost/LabControl/`.

> `01_estructura.sql` borra y recrea las tablas de la base `labcontrol`. Úsalo solo para instalar o reiniciar.

Si tu MySQL usa otra contraseña o puerto, **no edites** `config/config.php` (así no subes contraseñas a Git):
copia `config/config.local.example.php` como `config/config.local.php` y ajústalo (ese archivo está en `.gitignore`),
o define las variables de entorno `LABCONTROL_DB_HOST`, `LABCONTROL_DB_PORT`, `LABCONTROL_DB_NAME`, `LABCONTROL_DB_USER` y `LABCONTROL_DB_PASS`.

### Editar en Visual Studio
- **Visual Studio Code:** Archivo > Abrir carpeta > `LabControl`. Para probar sin Apache: Terminal > Ejecutar tarea > *Iniciar LabControl* (o doble clic en `iniciar_servidor.bat`) y entra a `http://localhost:8000`.
- **Visual Studio 2022:** Archivo > Abrir > Carpeta. Se editan los archivos ahí y se ejecuta con XAMPP.

## Cuentas de prueba
| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `Admin123*` |
| Encargado | `encargado` | `Encargado123*` |

Cámbialas en **Respaldos > Cambiar mi contraseña** antes de usar el sistema en serio.

## Roles
| Acción | Alumno / Docente (sin cuenta) | Encargado | Administrador |
|---|:-:|:-:|:-:|
| Ver mapa y ficha técnica | Sí | Sí | Sí |
| Check-in / check-out propio, reportar fallas | Sí | Sí | Sí |
| Ver quién usa cada equipo y número de serie | No | Sí | Sí |
| Liberar cualquier equipo, bitácora, tickets | No | Sí | Sí |
| Crear y editar equipos, salas y software; exportar | No | Sí | Sí |
| Eliminar registros e importar respaldos | No | No | Sí |

## Semáforo
El color **no se guarda**: lo calcula la vista `v_equipos_estado`, así nunca se desincroniza.
Se aplica la primera regla que se cumpla:

1. **Rojo:** marcado fuera de servicio, o ticket sin resolver de prioridad alta o crítica.
2. **Azul:** hay una sesión abierta.
3. **Amarillo:** ticket sin resolver de prioridad baja o media.
4. **Verde:** ninguna de las anteriores.

"Abierto" y "En revisión" cuentan como sin resolver. Al marcar **Resuelto** el color se recalcula solo.
El mapa consulta el servidor cada 5 segundos.

## Estructura del proyecto
```
LabControl/
├── config/config.php           Conexión a la base (config.local.php opcional, ignorado por Git)
├── database/                   Scripts SQL
├── src/                        Lógica del servidor (no accesible desde el navegador)
│   ├── Database.php  Auth.php  Validator.php  Http.php
│   └── services/               Equipo, Bitacora, Ticket, Respaldo
└── public/                     Lo único que ve el navegador
    ├── index.html              Cascarón sin datos
    ├── api/index.php           Rutas y permisos
    └── assets/
        ├── css/                base, layout, components
        └── js/                 api, estado, ui, app y modules/ (uno por pantalla)
```

## Estructura de datos
```
usuarios          (id, usuario*, nombre, password_hash, rol)
salas             (id, nombre*, ubicacion)
software          (id, nombre*, tipo)
equipos           (id, codigo*, numero_serie*, sala_id→salas, mesa, posicion, procesador,
                   ram_gb, almacenamiento, perifericos, sistema_operativo, fuera_servicio, eliminado_en)
equipo_software   (equipo_id→equipos, software_id→software)
bitacora          (id, equipo_id→equipos, matricula, alumno, grupo, docente, asignatura,
                   hora_entrada, hora_salida)
tickets           (id, equipo_id→equipos, reporta_id, reporta_nombre, reporta_tipo, categoria,
                   prioridad, descripcion, estatus, solucion, creado_en, actualizado_en)
```
`*` = único. La base además impide: dos equipos en el mismo lugar, dos sesiones abiertas en un equipo
o con la misma matrícula, y dos tickets sin resolver del mismo equipo y categoría.

Un equipo sin historial se borra; si tiene bitácora o tickets se **da de baja** para conservarlos.

## Respaldos
- **JSON:** todos los datos excepto las cuentas. Restaurarlo **reemplaza** la información actual.
- **CSV:** equipos, bitácora y tickets. El de equipos también se puede importar (crea o actualiza por `codigo`).
- Si una importación tiene un error, no se guarda nada.

## Límites a considerar
- El check-in no pide contraseña al alumno: cualquiera que conozca una matrícula puede usarla o cerrar su sesión.
  Si necesitas más control, el siguiente paso es dar cuenta a los alumnos.
- Cualquier persona puede reportar una falla crítica y poner un equipo en rojo; el encargado puede ajustar la prioridad.
- Está pensado para la red local de la escuela. Para publicarlo en Internet usa HTTPS, un usuario de MySQL
  con contraseña y apunta el servidor web a la carpeta `public/`.

## Licencia
[MIT](LICENSE)
