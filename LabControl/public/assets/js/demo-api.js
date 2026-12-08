/**
 * Servidor simulado para la demostración (GitHub Pages u otro hosting sin PHP/MySQL).
 * Replica las rutas y reglas de public/api/index.php usando localStorage del navegador.
 * Los datos son los mismos de database/02_datos_ejemplo.sql. Para reiniciarlos: añade ?reset a la URL.
 */
import { ApiError } from './api.js';

const CLAVE = 'labcontrol-demo-v1';
const CLAVE_SESION = 'labcontrol-demo-sesion';
const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
const CATEGORIAS = ['hardware', 'software', 'red', 'periferico', 'otro'];
const ESTATUS = ['abierto', 'en_revision', 'resuelto'];

/* ---------- Utilidades ---------- */
const pad = (n) => String(n).padStart(2, '0');
const ahora = (minutos = 0) => {
  const d = new Date(Date.now() + minutos * 60000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};
const copia = (x) => JSON.parse(JSON.stringify(x));
const siguiente = (filas) => Math.max(0, ...filas.map((f) => f.id)) + 1;

/* ---------- Validación (misma lógica que src/Validator.php) ---------- */
class Validador {
  constructor(datos) { this.datos = { ...datos }; this.errores = {}; }
  valor(campo) {
    const v = this.datos[campo];
    return v === undefined || v === null || typeof v === 'object' ? '' : String(v).replace(/\s+/gu, ' ').trim();
  }
  error(campo, mensaje) { this.errores[campo] ??= mensaje; }
  texto(campo, min, max, regex = null, ayuda = '') {
    const v = this.valor(campo);
    const largo = [...v].length;
    if (v === '') this.error(campo, 'Este campo es obligatorio.');
    else if (largo < min || largo > max) this.error(campo, `Debe tener entre ${min} y ${max} caracteres.`);
    else if (regex && !regex.test(v)) this.error(campo, ayuda || 'Formato no válido.');
    return v;
  }
  codigo(campo, regex, ayuda) {
    this.datos[campo] = this.valor(campo).toUpperCase();
    return this.texto(campo, 1, 40, regex, ayuda);
  }
  matricula(campo) { return this.codigo(campo, /^[A-Z0-9]{4,15}$/, 'Usa de 4 a 15 letras o números, sin espacios.'); }
  persona(campo) { return this.texto(campo, 3, 100, /^[\p{L} .'-]+$/u, 'Solo letras, espacios, puntos y guiones.'); }
  entero(campo, min, max) {
    const v = this.valor(campo);
    const n = Number(v);
    if (!/^[+-]?\d+$/.test(v) || n < min || n > max) {
      this.error(campo, `Escribe un número entero entre ${min} y ${max}.`);
      return 0;
    }
    return n;
  }
  opcion(campo, permitidas) {
    const v = this.valor(campo);
    if (!permitidas.includes(v)) this.error(campo, 'Selecciona una opción de la lista.');
    return v;
  }
  comprobar() {
    const claves = Object.keys(this.errores);
    if (claves.length) {
      throw new ApiError(`Revisa los datos. ${claves.map((c) => `${c}: ${this.errores[c]}`).join(' ')}`, 422, this.errores);
    }
  }
}

/* ---------- Datos de ejemplo ---------- */
function semilla() {
  const salas = [
    { id: 1, nombre: 'Laboratorio 1 - Programación', ubicacion: 'Edificio A, planta baja' },
    { id: 2, nombre: 'Laboratorio 2 - Bases de Datos', ubicacion: 'Edificio A, primer piso' },
    { id: 3, nombre: 'Laboratorio 3 - Redes', ubicacion: 'Edificio B, planta baja' },
  ];
  const software = [
    [1, 'Visual Studio Code', 'ide'], [2, 'Visual Studio 2022', 'ide'], [3, 'NetBeans', 'ide'],
    [4, 'MySQL', 'base_datos'], [5, 'SQL Server', 'base_datos'], [6, 'PostgreSQL', 'base_datos'],
    [7, 'GCC', 'compilador'], [8, 'JDK 21', 'compilador'], [9, 'Python 3', 'compilador'], [10, 'Cisco Packet Tracer', 'otro'],
  ].map(([id, nombre, tipo]) => ({ id, nombre, tipo }));

  const lab = [
    { sala: 1, n: 12, cpu: 'Intel Core i5-12400', ram: 16, disco: 'SSD 512 GB', so: 'Windows 11 Pro', sw: [1, 2, 3, 7, 8, 9] },
    { sala: 2, n: 8, cpu: 'AMD Ryzen 5 5600G', ram: 16, disco: 'SSD 1 TB', so: 'Windows 11 Pro', sw: [1, 4, 5, 6, 8] },
    { sala: 3, n: 8, cpu: 'Intel Core i3-10100', ram: 8, disco: 'SSD 256 GB', so: 'Ubuntu 24.04 LTS', sw: [1, 7, 9, 10] },
  ];
  const equipos = [];
  const equipo_software = [];
  for (const l of lab) {
    for (let i = 1; i <= l.n; i++) {
      const id = equipos.length + 1;
      equipos.push({
        id, codigo: `LAB${l.sala}-PC${pad(i)}`, numero_serie: `SN-${l.sala}A${String(i).padStart(4, '0')}`,
        sala_id: l.sala, mesa: Math.floor((i - 1) / 4) + 1, posicion: ((i - 1) % 4) + 1,
        procesador: l.cpu, ram_gb: l.ram, almacenamiento: l.disco,
        perifericos: 'Monitor 24", teclado USB, mouse óptico', sistema_operativo: l.so,
        fuera_servicio: id === 28 ? 1 : 0, eliminado_en: null,
      });
      l.sw.forEach((software_id) => equipo_software.push({ equipo_id: id, software_id }));
    }
  }
  const sesion = (id, equipo_id, matricula, alumno, grupo, docente, asignatura, entrada, salida) =>
    ({ id, equipo_id, matricula, alumno, grupo, docente, asignatura, hora_entrada: ahora(entrada), hora_salida: salida === null ? null : ahora(salida) });
  const bitacora = [
    sesion(1, 2, 'A2023001', 'Mariana López Ruiz', '5A', 'Ing. Roberto Sánchez', 'Programación Web', -40, null),
    sesion(2, 3, 'A2023002', 'Diego Hernández Cruz', '5A', 'Ing. Roberto Sánchez', 'Programación Web', -38, null),
    sesion(3, 14, 'A2023015', 'Sofía Ramírez Torres', '3B', 'Mtra. Laura Gómez', 'Bases de Datos', -15, null),
    sesion(4, 1, 'A2023004', 'Carlos Mendoza Vega', '5A', 'Ing. Roberto Sánchez', 'Programación Web', -1440, -1320),
  ];
  const ticket = (id, equipo_id, reporta_id, reporta_nombre, reporta_tipo, categoria, prioridad, descripcion, estatus, creado, actualizado) =>
    ({ id, equipo_id, reporta_id, reporta_nombre, reporta_tipo, categoria, prioridad, descripcion, estatus, solucion: null, creado_en: ahora(creado), actualizado_en: ahora(actualizado) });
  const tickets = [
    ticket(1, 5, 'A2023004', 'Carlos Mendoza Vega', 'alumno', 'periferico', 'baja', 'La rueda del mouse no responde.', 'abierto', -180, -180),
    ticket(2, 15, 'D1005', 'Laura Gómez', 'docente', 'software', 'media', 'SQL Server no inicia el servicio.', 'en_revision', -1440, -120),
    ticket(3, 22, 'D1002', 'Roberto Sánchez', 'docente', 'hardware', 'critica', 'El equipo no enciende.', 'abierto', -300, -300),
  ];
  const usuarios = [
    { id: 1, usuario: 'admin', nombre: 'Administrador', password: 'Admin123*', rol: 'admin' },
    { id: 2, usuario: 'encargado', nombre: 'Encargado de turno', password: 'Encargado123*', rol: 'encargado' },
  ];
  return { usuarios, salas, software, equipos, equipo_software, bitacora, tickets };
}

/* ---------- Persistencia (localStorage con respaldo en memoria) ---------- */
let memoria = null;
let sesionMemoria = null;

if (new URLSearchParams(location.search).has('reset')) {
  try { localStorage.removeItem(CLAVE); sessionStorage.removeItem(CLAVE_SESION); } catch { /* sin almacenamiento */ }
}

function leer() {
  let datos = null;
  try { datos = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin datos guardados */ }
  memoria = datos ?? memoria ?? semilla();
  return memoria;
}
function guardar(datos) {
  memoria = datos;
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* se conserva en memoria */ }
}
function usuarioActual() {
  try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION)); } catch { return sesionMemoria; }
}
function fijarUsuario(u) {
  sesionMemoria = u;
  try {
    if (u) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(u));
    else sessionStorage.removeItem(CLAVE_SESION);
  } catch { /* se conserva en memoria */ }
}

/* ---------- Consultas ---------- */
const activo = (e) => !e.eliminado_en;
const abiertosDe = (d, id) => d.tickets.filter((t) => t.equipo_id === id && t.estatus !== 'resuelto');
const sesionAbierta = (d, id) => d.bitacora.find((b) => b.equipo_id === id && !b.hora_salida);

/** Semáforo: rojo > azul > amarillo > verde (igual que la vista v_equipos_estado). */
function estadoDe(d, e) {
  const abiertos = abiertosDe(d, e.id);
  if (e.fuera_servicio || abiertos.some((t) => ['alta', 'critica'].includes(t.prioridad))) return 'fuera_servicio';
  if (sesionAbierta(d, e.id)) return 'en_uso';
  return abiertos.length ? 'falla_menor' : 'disponible';
}

function listarEquipos(d, personal) {
  const sala = (id) => d.salas.find((s) => s.id === id);
  return d.equipos.filter(activo)
    .sort((a, b) => sala(a.sala_id).nombre.localeCompare(sala(b.sala_id).nombre, 'es') || a.mesa - b.mesa || a.posicion - b.posicion)
    .map((e) => {
      const { eliminado_en, ...base } = e;
      const s = sesionAbierta(d, e.id);
      const fila = {
        ...base, sala: sala(e.sala_id).nombre, estado: estadoDe(d, e),
        software: d.equipo_software.filter((x) => x.equipo_id === e.id).map((x) => x.software_id),
        tickets_abiertos: abiertosDe(d, e.id).length, con_sesion: Boolean(s),
      };
      if (personal) {
        fila.sesion = s ? { equipo_id: s.equipo_id, matricula: s.matricula, alumno: s.alumno, grupo: s.grupo, docente: s.docente, asignatura: s.asignatura, hora_entrada: s.hora_entrada } : null;
      } else {
        delete fila.numero_serie;
      }
      return fila;
    });
}

const equipoActivo = (d, id) => {
  const e = d.equipos.find((x) => x.id === id && activo(x));
  if (!e) throw new ApiError('El equipo no existe.', 404);
  return e;
};

/* ---------- Operaciones ---------- */
function checkin(d, datos) {
  const v = new Validador(datos);
  const equipoId = v.entero('equipo_id', 1, Number.MAX_SAFE_INTEGER);
  const matricula = v.matricula('matricula');
  const alumno = v.persona('alumno');
  const grupo = v.codigo('grupo', /^[A-Z0-9-]{1,15}$/, 'Ejemplo: 5A o ISC-501.');
  const docente = v.persona('docente');
  const asignatura = v.texto('asignatura', 3, 80);
  v.comprobar();

  const e = equipoActivo(d, equipoId);
  const estado = estadoDe(d, e);
  if (estado === 'en_uso') throw new ApiError('Ese equipo ya está ocupado.', 409);
  if (estado === 'fuera_servicio') throw new ApiError('Ese equipo está fuera de servicio.', 409);
  const otra = d.bitacora.find((b) => b.matricula === matricula && !b.hora_salida);
  if (otra) throw new ApiError(`La matrícula ${matricula} ya tiene una sesión abierta en ${d.equipos.find((x) => x.id === otra.equipo_id).codigo}.`, 409);
  d.bitacora.push({ id: siguiente(d.bitacora), equipo_id: equipoId, matricula, alumno, grupo, docente, asignatura, hora_entrada: ahora(), hora_salida: null });
  return `Entrada registrada en ${e.codigo}.`;
}

function checkout(d, datos, personal) {
  let coincide;
  if (personal && datos.equipo_id) {
    coincide = (b) => b.equipo_id === Number(datos.equipo_id);
  } else {
    const v = new Validador(datos);
    const matricula = v.matricula('matricula');
    v.comprobar();
    coincide = (b) => b.matricula === matricula;
  }
  const s = d.bitacora.find((b) => !b.hora_salida && coincide(b));
  if (!s) throw new ApiError('No hay ninguna sesión abierta con esos datos.', 404);
  s.hora_salida = ahora();
  return `Salida registrada. ${d.equipos.find((e) => e.id === s.equipo_id).codigo} quedó libre.`;
}

function impedirDuplicado(d, equipoId, categoria, excepto = 0) {
  const previo = d.tickets.find((t) => t.equipo_id === equipoId && t.categoria === categoria && t.estatus !== 'resuelto' && t.id !== excepto);
  if (previo) throw new ApiError(`Ya hay un reporte abierto (#${previo.id}) de esa categoría para este equipo.`, 409);
}

function crearTicket(d, datos) {
  const v = new Validador(datos);
  const equipoId = v.entero('equipo_id', 1, Number.MAX_SAFE_INTEGER);
  const reporta_id = v.matricula('reporta_id');
  const reporta_nombre = v.persona('reporta_nombre');
  const reporta_tipo = v.opcion('reporta_tipo', ['alumno', 'docente']);
  const categoria = v.opcion('categoria', CATEGORIAS);
  const prioridad = v.opcion('prioridad', PRIORIDADES);
  const descripcion = v.texto('descripcion', 10, 500);
  v.comprobar();

  const e = equipoActivo(d, equipoId);
  impedirDuplicado(d, equipoId, categoria);
  const id = siguiente(d.tickets);
  d.tickets.push({ id, equipo_id: equipoId, reporta_id, reporta_nombre, reporta_tipo, categoria, prioridad, descripcion, estatus: 'abierto', solucion: null, creado_en: ahora(), actualizado_en: ahora() });
  return `Reporte #${id} enviado para ${e.codigo}.`;
}

function actualizarTicket(d, datos) {
  const v = new Validador(datos);
  const id = v.entero('id', 1, Number.MAX_SAFE_INTEGER);
  const estatus = v.opcion('estatus', ESTATUS);
  const prioridad = v.opcion('prioridad', PRIORIDADES);
  const solucion = estatus === 'resuelto' ? v.texto('solucion', 5, 500) : String(datos.solucion ?? '').trim();
  if ([...solucion].length > 500) v.error('solucion', 'Máximo 500 caracteres.');
  v.comprobar();

  const t = d.tickets.find((x) => x.id === id);
  if (!t) throw new ApiError('El ticket no existe.', 404);
  if (estatus !== 'resuelto') {
    if (d.equipos.find((e) => e.id === t.equipo_id).eliminado_en) throw new ApiError('No se puede reabrir: el equipo fue dado de baja.', 409);
    impedirDuplicado(d, t.equipo_id, t.categoria, id);
  }
  Object.assign(t, { estatus, prioridad, solucion: solucion === '' ? null : solucion, actualizado_en: ahora() });
  return `Ticket #${id} actualizado.`;
}

function listarTickets(d, filtros) {
  const valido = ESTATUS.includes(filtros.estatus);
  return d.tickets.filter((t) => !valido || t.estatus === filtros.estatus)
    .sort((a, b) => (a.estatus === 'resuelto') - (b.estatus === 'resuelto')
      || PRIORIDADES.indexOf(b.prioridad) - PRIORIDADES.indexOf(a.prioridad)
      || b.creado_en.localeCompare(a.creado_en))
    .slice(0, 200)
    .map((t) => ({ ...t, codigo: d.equipos.find((e) => e.id === t.equipo_id).codigo }));
}

function historial(d, filtros) {
  const q = String(filtros.q ?? '').trim().toLowerCase();
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha ?? '') ? filtros.fecha : '';
  return d.bitacora.map((b) => ({ ...b, codigo: d.equipos.find((e) => e.id === b.equipo_id).codigo }))
    .filter((b) => !q || [b.matricula, b.alumno, b.codigo, b.grupo].some((c) => c.toLowerCase().includes(q)))
    .filter((b) => !fecha || b.hora_entrada.slice(0, 10) === fecha)
    .sort((a, b) => (Boolean(b.hora_salida) ? 0 : 1) - (Boolean(a.hora_salida) ? 0 : 1) || b.hora_entrada.localeCompare(a.hora_entrada))
    .slice(0, 200);
}

function guardarEquipo(d, datos) {
  const id = Number(datos.id) || 0;
  const v = new Validador(datos);
  const e = {
    codigo: v.codigo('codigo', /^[A-Z0-9]{2,10}-PC\d{2,3}$/, 'Usa el formato LAB1-PC04.'),
    numero_serie: v.codigo('numero_serie', /^[A-Z0-9-]{4,40}$/, 'De 4 a 40 letras, números o guiones.'),
    sala_id: v.entero('sala_id', 1, 1000000),
    mesa: v.entero('mesa', 1, 50),
    posicion: v.entero('posicion', 1, 12),
    procesador: v.texto('procesador', 3, 80),
    ram_gb: v.entero('ram_gb', 1, 1024),
    almacenamiento: v.texto('almacenamiento', 3, 60),
    perifericos: v.texto('perifericos', 3, 200),
    sistema_operativo: v.texto('sistema_operativo', 3, 60),
    fuera_servicio: datos.fuera_servicio && datos.fuera_servicio !== '0' ? 1 : 0,
  };
  v.comprobar();
  const software = [...new Set((Array.isArray(datos.software) ? datos.software : []).map(Number))];

  if (id && !d.equipos.find((x) => x.id === id && activo(x))) throw new ApiError('El equipo no existe.', 404);
  if (!d.salas.some((s) => s.id === e.sala_id)) v.error('sala_id', 'La sala no existe.');
  for (const [campo, nombre] of [['codigo', 'ese ID'], ['numero_serie', 'ese número de serie']]) {
    const otro = d.equipos.find((x) => x[campo] === e[campo] && x.id !== id);
    if (otro) v.error(campo, otro.eliminado_en ? `Un equipo dado de baja ya usó ${nombre}.` : `Ya existe un equipo con ${nombre} (${otro.codigo}).`);
  }
  const ocupado = d.equipos.find((x) => x.sala_id === e.sala_id && x.mesa === e.mesa && x.posicion === e.posicion && activo(x) && x.id !== id);
  if (ocupado) v.error('posicion', `Ese lugar ya lo ocupa ${ocupado.codigo}.`);
  v.comprobar();
  if (software.some((s) => !d.software.some((x) => x.id === s))) throw new ApiError('Se seleccionó un software que no existe.', 422);

  let equipo = d.equipos.find((x) => x.id === id);
  if (equipo) Object.assign(equipo, e);
  else {
    equipo = { id: siguiente(d.equipos), ...e, eliminado_en: null };
    d.equipos.push(equipo);
  }
  d.equipo_software = d.equipo_software.filter((x) => x.equipo_id !== equipo.id);
  software.forEach((software_id) => d.equipo_software.push({ equipo_id: equipo.id, software_id }));
}

function eliminarEquipo(d, id) {
  const e = equipoActivo(d, id);
  if (sesionAbierta(d, id)) throw new ApiError('El equipo está en uso. Registra primero la salida.', 409);
  const historia = d.bitacora.some((b) => b.equipo_id === id) || d.tickets.some((t) => t.equipo_id === id);
  if (!historia) {
    d.equipos = d.equipos.filter((x) => x.id !== id);
    d.equipo_software = d.equipo_software.filter((x) => x.equipo_id !== id);
    return `${e.codigo} eliminado.`;
  }
  d.tickets.filter((t) => t.equipo_id === id && t.estatus !== 'resuelto')
    .forEach((t) => Object.assign(t, { estatus: 'resuelto', solucion: 'Equipo dado de baja.', actualizado_en: ahora() }));
  e.eliminado_en = ahora();
  return `${e.codigo} dado de baja. Su historial se conserva.`;
}

function crearSala(d, datos) {
  const v = new Validador(datos);
  const nombre = v.texto('nombre', 3, 60);
  const ubicacion = v.texto('ubicacion', 3, 100);
  if (d.salas.some((s) => s.nombre === nombre)) v.error('nombre', 'Ya existe una sala con ese nombre.');
  v.comprobar();
  d.salas.push({ id: siguiente(d.salas), nombre, ubicacion });
}

function eliminarSala(d, id) {
  if (d.equipos.some((e) => e.sala_id === id)) throw new ApiError('La sala tiene equipos (o historial de equipos) y no puede eliminarse.', 409);
  d.salas = d.salas.filter((s) => s.id !== id);
}

function crearSoftware(d, datos) {
  const v = new Validador(datos);
  const nombre = v.texto('nombre', 1, 60);
  const tipo = v.opcion('tipo', ['ide', 'base_datos', 'compilador', 'otro']);
  if (d.software.some((s) => s.nombre === nombre)) v.error('nombre', 'Ese software ya está registrado.');
  v.comprobar();
  d.software.push({ id: siguiente(d.software), nombre, tipo });
}

function eliminarSoftware(d, id) {
  if (d.equipo_software.some((x) => x.software_id === id)) throw new ApiError('Hay equipos con ese software instalado. Quítalo de ellos primero.', 409);
  d.software = d.software.filter((s) => s.id !== id);
}

function cambiarPassword(d, u, datos) {
  const fila = d.usuarios.find((x) => x.id === u.id);
  const nueva = String(datos.nueva ?? '');
  if (!fila || fila.password !== String(datos.actual ?? '')) throw new ApiError('La contraseña actual no es correcta.', 422, { actual: 'No coincide.' });
  if (nueva.length < 8 || nueva.length > 72) throw new ApiError('La nueva contraseña debe tener de 8 a 72 caracteres.', 422, { nueva: 'De 8 a 72 caracteres.' });
  fila.password = nueva;
}

/* ---------- Respaldos ---------- */
const TABLAS = ['salas', 'software', 'equipos', 'equipo_software', 'bitacora', 'tickets'];

function exportarJson(d) {
  return { sistema: 'LabControl', version: 1, generado: new Date().toISOString(), tablas: Object.fromEntries(TABLAS.map((t) => [t, copia(d[t])])) };
}

function importarJson(d, respaldo) {
  if (respaldo?.sistema !== 'LabControl' || respaldo?.version !== 1) throw new ApiError('El archivo no es un respaldo de LabControl.', 422);
  for (const t of TABLAS) {
    if (!Array.isArray(respaldo.tablas?.[t])) throw new ApiError(`Al respaldo le falta la tabla ${t}.`, 422);
  }
  TABLAS.forEach((t) => { d[t] = copia(respaldo.tablas[t]); });
  return 'Respaldo restaurado correctamente.';
}

function exportarCsv(d, tabla) {
  const nombreSw = Object.fromEntries(d.software.map((s) => [s.id, s.nombre]));
  const codigo = (id) => d.equipos.find((e) => e.id === id).codigo;
  let encabezados;
  let filas;
  if (tabla === 'equipos') {
    encabezados = ['codigo', 'numero_serie', 'sala', 'mesa', 'posicion', 'procesador', 'ram_gb', 'almacenamiento', 'perifericos', 'sistema_operativo', 'fuera_servicio', 'software'];
    filas = listarEquipos(d, true).map((e) => encabezados.map((c) => (c === 'software' ? e.software.map((s) => nombreSw[s]).join('|') : e[c])));
  } else if (tabla === 'bitacora') {
    encabezados = ['codigo', 'matricula', 'alumno', 'grupo', 'docente', 'asignatura', 'hora_entrada', 'hora_salida'];
    filas = [...d.bitacora].sort((a, b) => a.hora_entrada.localeCompare(b.hora_entrada)).map((b) => encabezados.map((c) => (c === 'codigo' ? codigo(b.equipo_id) : b[c])));
  } else if (tabla === 'tickets') {
    encabezados = ['folio', 'codigo', 'reporta_id', 'reporta_nombre', 'reporta_tipo', 'categoria', 'prioridad', 'descripcion', 'estatus', 'solucion', 'creado_en', 'actualizado_en'];
    filas = [...d.tickets].sort((a, b) => a.id - b.id).map((t) => encabezados.map((c) => (c === 'folio' ? t.id : c === 'codigo' ? codigo(t.equipo_id) : t[c])));
  } else {
    throw new ApiError('Tabla no disponible para exportar.', 404);
  }
  const celda = (v) => {
    let s = v === null || v === undefined ? '' : String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\uFEFF${[encabezados, ...filas].map((f) => f.map(celda).join(',')).join('\r\n')}\r\n`;
}

/** Descarga de respaldos en modo demostración: devuelve { nombre, tipo, contenido }. */
export function descargar(ruta, params = {}) {
  const d = leer();
  if (!usuarioActual()) throw new ApiError('Inicia sesión como encargado o administrador.', 401);
  const marca = ahora().replace(/\D/g, '').replace(/^(\d{8})(\d{6})$/, '$1_$2');
  if (ruta === 'respaldo/json') {
    return { nombre: `labcontrol_respaldo_${marca}.json`, tipo: 'application/json', contenido: JSON.stringify(exportarJson(d), null, 2) };
  }
  return { nombre: `labcontrol_${params.tabla}_${marca}.csv`, tipo: 'text/csv;charset=utf-8', contenido: exportarCsv(d, String(params.tabla ?? '')) };
}

/* ---------- Enrutador (equivalente a public/api/index.php) ---------- */
export async function despachar(metodo, ruta, params = {}, cuerpo = {}) {
  const d = leer();
  const u = usuarioActual();
  const personal = u !== null;
  const requerirPersonal = () => {
    if (!personal) throw new ApiError('Inicia sesión como encargado o administrador.', 401);
  };
  const requerirAdmin = () => {
    requerirPersonal();
    if (u.rol !== 'admin') throw new ApiError('Esta acción es exclusiva del administrador.', 403);
  };
  const id = () => Number(cuerpo?.id) || 0;
  const mensaje = (m) => ({ mensaje: m });
  let respuesta;
  let escribe = true;

  switch (`${metodo} ${ruta}`) {
    case 'GET sesion': escribe = false; respuesta = { usuario: u }; break;
    case 'GET mapa':
      escribe = false;
      respuesta = {
        salas: [...d.salas].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
        software: [...d.software].sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nombre.localeCompare(b.nombre, 'es')),
        equipos: listarEquipos(d, personal),
      };
      break;
    case 'POST login': {
      const f = d.usuarios.find((x) => x.usuario === String(cuerpo.usuario ?? '').trim());
      if (!f || f.password !== String(cuerpo.password ?? '')) throw new ApiError('Usuario o contraseña incorrectos.', 401);
      fijarUsuario({ id: f.id, nombre: f.nombre, rol: f.rol });
      respuesta = { usuario: { id: f.id, nombre: f.nombre, rol: f.rol } };
      escribe = false;
      break;
    }
    case 'POST logout': fijarUsuario(null); escribe = false; respuesta = mensaje('Sesión cerrada.'); break;
    case 'POST checkin': respuesta = mensaje(checkin(d, cuerpo)); break;
    case 'POST checkout': respuesta = mensaje(checkout(d, cuerpo, personal)); break;
    case 'POST tickets/crear': respuesta = mensaje(crearTicket(d, cuerpo)); break;

    case 'POST password': requerirPersonal(); cambiarPassword(d, u, cuerpo); respuesta = mensaje('Contraseña actualizada.'); break;
    case 'GET tickets': requerirPersonal(); escribe = false; respuesta = listarTickets(d, params); break;
    case 'POST tickets/actualizar': requerirPersonal(); respuesta = mensaje(actualizarTicket(d, cuerpo)); break;
    case 'GET bitacora': requerirPersonal(); escribe = false; respuesta = historial(d, params); break;
    case 'POST equipos/guardar': requerirPersonal(); guardarEquipo(d, cuerpo); respuesta = mensaje('Equipo guardado.'); break;
    case 'POST salas/crear': requerirPersonal(); crearSala(d, cuerpo); respuesta = mensaje('Sala creada.'); break;
    case 'POST software/crear': requerirPersonal(); crearSoftware(d, cuerpo); respuesta = mensaje('Software agregado.'); break;

    case 'POST equipos/eliminar': requerirAdmin(); respuesta = mensaje(eliminarEquipo(d, id())); break;
    case 'POST salas/eliminar': requerirAdmin(); eliminarSala(d, id()); respuesta = mensaje('Sala eliminada.'); break;
    case 'POST software/eliminar': requerirAdmin(); eliminarSoftware(d, id()); respuesta = mensaje('Software eliminado.'); break;
    case 'POST respaldo/importar-json': requerirAdmin(); respuesta = mensaje(importarJson(d, cuerpo)); break;
    case 'POST respaldo/importar-csv':
      requerirAdmin();
      throw new ApiError('La importación de CSV no está disponible en la demostración. Usa la instalación con PHP y MySQL.', 501);
    default: throw new ApiError('Ruta no encontrada.', 404);
  }
  if (escribe) guardar(d);
  return copia(respuesta);
}
