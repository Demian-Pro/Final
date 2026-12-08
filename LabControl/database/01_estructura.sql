-- LabControl :: estructura de la base de datos (MySQL 8 / MariaDB 10.4+)
-- ATENCIÓN: este script borra y vuelve a crear las tablas de la base "labcontrol".
CREATE DATABASE IF NOT EXISTS labcontrol CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE labcontrol;
SET NAMES utf8mb4;

DROP VIEW IF EXISTS v_equipos_estado;
DROP TABLE IF EXISTS tickets, bitacora, equipo_software, equipos, software, salas, usuarios;

-- Personal con acceso al panel restringido (alumnos y docentes no necesitan cuenta)
CREATE TABLE usuarios (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario       VARCHAR(30)  NOT NULL UNIQUE,
  nombre        VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol           ENUM('admin','encargado') NOT NULL DEFAULT 'encargado'
) ENGINE=InnoDB;

CREATE TABLE salas (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(60)  NOT NULL UNIQUE,
  ubicacion VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE software (
  id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE,
  tipo   ENUM('ide','base_datos','compilador','otro') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE equipos (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo            VARCHAR(20)  NOT NULL UNIQUE,          -- Ej. LAB1-PC04
  numero_serie      VARCHAR(40)  NOT NULL UNIQUE,
  sala_id           INT UNSIGNED NOT NULL,
  mesa              TINYINT UNSIGNED NOT NULL,
  posicion          TINYINT UNSIGNED NOT NULL,             -- lugar dentro de la mesa
  procesador        VARCHAR(80)  NOT NULL,
  ram_gb            SMALLINT UNSIGNED NOT NULL,
  almacenamiento    VARCHAR(60)  NOT NULL,
  perifericos       VARCHAR(200) NOT NULL,
  sistema_operativo VARCHAR(60)  NOT NULL,
  fuera_servicio    TINYINT(1)   NOT NULL DEFAULT 0,       -- baja temporal decidida por el encargado
  eliminado_en      DATETIME     NULL,                     -- baja lógica (conserva historial)
  -- Un lugar físico solo puede tener un equipo activo
  lugar_activo      VARCHAR(30) AS (IF(eliminado_en IS NULL, CONCAT(sala_id,'-',mesa,'-',posicion), NULL)) VIRTUAL,
  UNIQUE KEY uq_equipo_lugar (lugar_activo),
  CONSTRAINT fk_equipo_sala FOREIGN KEY (sala_id) REFERENCES salas(id)
) ENGINE=InnoDB;

CREATE TABLE equipo_software (
  equipo_id   INT UNSIGNED NOT NULL,
  software_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (equipo_id, software_id),
  CONSTRAINT fk_es_equipo   FOREIGN KEY (equipo_id)   REFERENCES equipos(id) ON DELETE CASCADE,
  CONSTRAINT fk_es_software FOREIGN KEY (software_id) REFERENCES software(id)
) ENGINE=InnoDB;

CREATE TABLE bitacora (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  equipo_id    INT UNSIGNED NOT NULL,
  matricula    VARCHAR(15)  NOT NULL,
  alumno       VARCHAR(100) NOT NULL,
  grupo        VARCHAR(15)  NOT NULL,
  docente      VARCHAR(100) NOT NULL,
  asignatura   VARCHAR(80)  NOT NULL,
  hora_entrada DATETIME     NOT NULL,
  hora_salida  DATETIME     NULL,
  -- Impiden dos sesiones abiertas en el mismo equipo o con la misma matrícula
  equipo_activo    INT UNSIGNED AS (IF(hora_salida IS NULL, equipo_id, NULL)) VIRTUAL,
  matricula_activa VARCHAR(15)  AS (IF(hora_salida IS NULL, matricula, NULL)) VIRTUAL,
  UNIQUE KEY uq_sesion_equipo (equipo_activo),
  UNIQUE KEY uq_sesion_matricula (matricula_activa),
  KEY ix_bitacora_entrada (hora_entrada),
  CONSTRAINT fk_bitacora_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id)
) ENGINE=InnoDB;

CREATE TABLE tickets (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  equipo_id       INT UNSIGNED NOT NULL,
  reporta_id      VARCHAR(15)  NOT NULL,                   -- matrícula o número de empleado
  reporta_nombre  VARCHAR(100) NOT NULL,
  reporta_tipo    ENUM('alumno','docente') NOT NULL,
  categoria       ENUM('hardware','software','red','periferico','otro') NOT NULL,
  prioridad       ENUM('baja','media','alta','critica') NOT NULL,
  descripcion     VARCHAR(500) NOT NULL,
  estatus         ENUM('abierto','en_revision','resuelto') NOT NULL DEFAULT 'abierto',
  solucion        VARCHAR(500) NULL,
  creado_en       DATETIME     NOT NULL,
  actualizado_en  DATETIME     NOT NULL,
  -- Un solo ticket sin resolver por equipo y categoría
  clave_abierta   VARCHAR(30) AS (IF(estatus <> 'resuelto', CONCAT(equipo_id,'-',categoria), NULL)) VIRTUAL,
  UNIQUE KEY uq_ticket_abierto (clave_abierta),
  KEY ix_ticket_equipo (equipo_id, estatus),
  CONSTRAINT fk_ticket_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id)
) ENGINE=InnoDB;

-- SEMÁFORO: el color NO se guarda, se calcula. Así el mapa siempre está sincronizado.
-- Prioridad: rojo > azul > amarillo > verde
CREATE VIEW v_equipos_estado AS
SELECT e.id AS equipo_id,
  CASE
    WHEN e.fuera_servicio = 1 OR EXISTS (SELECT 1 FROM tickets t WHERE t.equipo_id = e.id
         AND t.estatus <> 'resuelto' AND t.prioridad IN ('alta','critica')) THEN 'fuera_servicio'
    WHEN EXISTS (SELECT 1 FROM bitacora b WHERE b.equipo_id = e.id AND b.hora_salida IS NULL) THEN 'en_uso'
    WHEN EXISTS (SELECT 1 FROM tickets t WHERE t.equipo_id = e.id AND t.estatus <> 'resuelto') THEN 'falla_menor'
    ELSE 'disponible'
  END AS estado
FROM equipos e
WHERE e.eliminado_en IS NULL;
