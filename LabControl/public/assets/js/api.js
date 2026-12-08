/** Única puerta de comunicación con el servidor (con modo demostración idéntico al real para GitHub Pages). */
export class ApiError extends Error {
  constructor(mensaje, status, campos = {}) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

export const url = (ruta, params = {}) => `api/index.php?${new URLSearchParams({ r: ruta, ...params })}`;

// --- DATOS DE DEMOSTRACIÓN COMPLETOS ---
const demo = {
  usuario: null,
  salas: [
    { id: 1, nombre: 'Laboratorio 1 - Programación', ubicacion: 'Edificio A, planta baja' },
    { id: 2, nombre: 'Laboratorio 2 - Bases de Datos', ubicacion: 'Edificio A, primer piso' },
    { id: 3, nombre: 'Laboratorio 3 - Redes', ubicacion: 'Edificio B, planta baja' }
  ],
  software: [
    { id: 1, nombre: 'Visual Studio Code', tipo: 'ide' },
    { id: 2, nombre: 'MySQL', tipo: 'bd' },
    { id: 3, nombre: 'Python 3', tipo: 'lenguaje' },
    { id: 4, nombre: 'Cisco Packet Tracer', tipo: 'simulador' },
    { id: 5, nombre: 'NetBeans', tipo: 'ide' },
    { id: 6, nombre: 'Wireshark', tipo: 'red' }
  ],
  equipos: [
    // Laboratorio 1 - Mesa 1
    { id: 1, codigo: 'LAB1-PC01', numero_serie: 'SN-1001', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 1, posicion: 1, procesador: 'Intel Core i7-12700', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", teclado y mouse óptico', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 3, 5], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 2, codigo: 'LAB1-PC02', numero_serie: 'SN-1002', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 1, posicion: 2, procesador: 'Intel Core i7-12700', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", teclado y mouse óptico', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'en_uso', software: [1, 2, 3], tickets_abiertos: 0, con_sesion: true, sesion: { alumno: 'Ana López García', matricula: '2023001', grupo: '5A', docente: 'Ing. Roberto Morales', asignatura: 'Programación Web', hora_entrada: '2026-12-07 09:00:00' } },
    { id: 3, codigo: 'LAB1-PC03', numero_serie: 'SN-1003', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 1, posicion: 3, procesador: 'Intel Core i7-12700', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", teclado y mouse óptico', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 3], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 4, codigo: 'LAB1-PC04', numero_serie: 'SN-1004', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 1, posicion: 4, procesador: 'Intel Core i7-12700', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", teclado y mouse óptico', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 5], tickets_abiertos: 0, con_sesion: false, sesion: null },
    // Laboratorio 1 - Mesa 2
    { id: 5, codigo: 'LAB1-PC05', numero_serie: 'SN-1005', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 2, posicion: 1, procesador: 'Intel Core i5-11400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 22", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'falla_menor', software: [1, 3], tickets_abiertos: 1, con_sesion: false, sesion: null },
    { id: 6, codigo: 'LAB1-PC06', numero_serie: 'SN-1006', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 2, posicion: 2, procesador: 'Intel Core i5-11400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 22", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 3], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 7, codigo: 'LAB1-PC07', numero_serie: 'SN-1007', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 2, posicion: 3, procesador: 'Intel Core i5-11400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 22", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 3, 5], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 8, codigo: 'LAB1-PC08', numero_serie: 'SN-1008', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 2, posicion: 4, procesador: 'Intel Core i5-11400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 22", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 3], tickets_abiertos: 0, con_sesion: false, sesion: null },
    // Laboratorio 1 - Mesa 3
    { id: 9, codigo: 'LAB1-PC09', numero_serie: 'SN-1009', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 3, posicion: 1, procesador: 'Intel Core i5-11400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 22", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 5], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 10, codigo: 'LAB1-PC10', numero_serie: 'SN-1010', sala_id: 1, sala: 'Laboratorio 1 - Programación', mesa: 3, posicion: 2, procesador: 'Intel Core i5-11400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 22", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 3], tickets_abiertos: 0, con_sesion: false, sesion: null },
    // Laboratorio 2 - Mesa 1
    { id: 11, codigo: 'LAB2-PC01', numero_serie: 'SN-2001', sala_id: 2, sala: 'Laboratorio 2 - Bases de Datos', mesa: 1, posicion: 1, procesador: 'AMD Ryzen 7 5700G', ram_gb: 32, almacenamiento: 'SSD 1 TB', perifericos: 'Monitor 24", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 2], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 12, codigo: 'LAB2-PC02', numero_serie: 'SN-2002', sala_id: 2, sala: 'Laboratorio 2 - Bases de Datos', mesa: 1, posicion: 2, procesador: 'AMD Ryzen 7 5700G', ram_gb: 32, almacenamiento: 'SSD 1 TB', perifericos: 'Monitor 24", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'en_uso', software: [1, 2], tickets_abiertos: 0, con_sesion: true, sesion: { alumno: 'Luis Fernando Pérez', matricula: '2023015', grupo: '5B', docente: 'Mtra. Elena Soto', asignatura: 'Administración de BD', hora_entrada: '2026-12-07 09:15:00' } },
    { id: 13, codigo: 'LAB2-PC03', numero_serie: 'SN-2003', sala_id: 2, sala: 'Laboratorio 2 - Bases de Datos', mesa: 1, posicion: 3, procesador: 'AMD Ryzen 7 5700G', ram_gb: 32, almacenamiento: 'SSD 1 TB', perifericos: 'Monitor 24", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'disponible', software: [1, 2], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 14, codigo: 'LAB2-PC04', numero_serie: 'SN-2004', sala_id: 2, sala: 'Laboratorio 2 - Bases de Datos', mesa: 1, posicion: 4, procesador: 'AMD Ryzen 7 5700G', ram_gb: 32, almacenamiento: 'SSD 1 TB', perifericos: 'Monitor 24", teclado y mouse', sistema_operativo: 'Windows 11 Pro', fuera_servicio: 0, estado: 'falla_menor', software: [2], tickets_abiertos: 1, con_sesion: false, sesion: null },
    // Laboratorio 3 - Mesa 1
    { id: 15, codigo: 'LAB3-PC01', numero_serie: 'SN-3001', sala_id: 3, sala: 'Laboratorio 3 - Redes', mesa: 1, posicion: 1, procesador: 'Intel Core i5-12400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", doble tarjeta de red', sistema_operativo: 'Ubuntu 22.04 LTS', fuera_servicio: 0, estado: 'disponible', software: [4, 6], tickets_abiertos: 0, con_sesion: false, sesion: null },
    { id: 16, codigo: 'LAB3-PC02', numero_serie: 'SN-3002', sala_id: 3, sala: 'Laboratorio 3 - Redes', mesa: 1, posicion: 2, procesador: 'Intel Core i5-12400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", doble tarjeta de red', sistema_operativo: 'Ubuntu 22.04 LTS', fuera_servicio: 1, estado: 'fuera_servicio', software: [4, 6], tickets_abiertos: 1, con_sesion: false, sesion: null },
    { id: 17, codigo: 'LAB3-PC03', numero_serie: 'SN-3003', sala_id: 3, sala: 'Laboratorio 3 - Redes', mesa: 1, posicion: 3, procesador: 'Intel Core i5-12400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", doble tarjeta de red', sistema_operativo: 'Ubuntu 22.04 LTS', fuera_servicio: 0, estado: 'en_uso', software: [4, 6], tickets_abiertos: 0, con_sesion: true, sesion: { alumno: 'María José Díaz', matricula: '2023042', grupo: '7A', docente: 'Ing. Héctor Vargas', asignatura: 'Conmutación y Enrutamiento', hora_entrada: '2026-12-07 10:00:00' } },
    { id: 18, codigo: 'LAB3-PC04', numero_serie: 'SN-3004', sala_id: 3, sala: 'Laboratorio 3 - Redes', mesa: 1, posicion: 4, procesador: 'Intel Core i5-12400', ram_gb: 16, almacenamiento: 'SSD 512 GB', perifericos: 'Monitor 24", doble tarjeta de red', sistema_operativo: 'Ubuntu 22.04 LTS', fuera_servicio: 1, estado: 'fuera_servicio', software: [4], tickets_abiertos: 1, con_sesion: false, sesion: null }
  ],
  tickets: [
    { id: 1, equipo_id: 5, codigo: 'LAB1-PC05', reporta_nombre: 'Carlos Mendoza', reporta_tipo: 'alumno', categoria: 'periferico', prioridad: 'media', descripcion: 'El clic izquierdo del mouse falla ocasionalmente.', estatus: 'abierto', solucion: '', creado_en: '2026-12-07 08:40:00' },
    { id: 2, equipo_id: 14, codigo: 'LAB2-PC04', reporta_nombre: 'Mtra. Elena Soto', reporta_tipo: 'docente', categoria: 'software', prioridad: 'baja', descripcion: 'MySQL Workbench pide actualización de licencia.', estatus: 'en_revision', solucion: 'Revisando instalador local', creado_en: '2026-12-07 09:20:00' },
    { id: 3, equipo_id: 16, codigo: 'LAB3-PC02', reporta_nombre: 'Ing. Héctor Vargas', reporta_tipo: 'docente', categoria: 'hardware', prioridad: 'alta', descripcion: 'El equipo no da video al encender.', estatus: 'abierto', solucion: '', creado_en: '2026-12-06 14:30:00' },
Usa el código con precaución.
{ id: 4, equipo_id: 18, codigo: 'LAB3-PC04', reporta_nombre: 'Laura Torres', reporta_tipo: 'alumno', categoria: 'red', prioridad: 'critica', descripcion: 'Puerto Ethernet dañado, no detecta cable de red.', estatus: 'abierto', solucion: '', creado_en: '2026-12-06 16:10:00' }
],
bitacora: [
{ id: 1, equipo_id: 2, codigo: 'LAB1-PC02', matricula: '2023001', alumno: 'Ana López García', grupo: '5A', docente: 'Ing. Roberto Morales', asignatura: 'Programación Web', hora_entrada: '2026-12-07 09:00:00', hora_salida: null },
{ id: 2, equipo_id: 12, codigo: 'LAB2-PC02', matricula: '2023015', alumno: 'Luis Fernando Pérez', grupo: '5B', docente: 'Mtra. Elena Soto', asignatura: 'Administración de BD', hora_entrada: '2026-12-07 09:15:00', hora_salida: null },
{ id: 3, equipo_id: 17, codigo: 'LAB3-PC03', matricula: '2023042', alumno: 'María José Díaz', grupo: '7A', docente: 'Ing. Héctor Vargas', asignatura: 'Conmutación y Enrutamiento', hora_entrada: '2026-12-07 10:00:00', hora_salida: null },
{ id: 4, equipo_id: 1, codigo: 'LAB1-PC01', matricula: '2023009', alumno: 'Jorge Ramírez', grupo: '5A', docente: 'Ing. Roberto Morales', asignatura: 'Programación Web', hora_entrada: '2026-12-07 07:00:00', hora_salida: '2026-12-07 08:50:00' }
]
};
function recalcularEstado(eq) {
if (eq.fuera_servicio) { eq.estado = 'fuera_servicio'; return; }
const abiertos = demo.tickets.filter(t => t.equipo_id === eq.id && t.estatus !== 'resuelto');
eq.tickets_abiertos = abiertos.length;
if (abiertos.some(t => t.prioridad === 'alta' || t.prioridad === 'critica')) { eq.estado = 'fuera_servicio'; return; }
if (eq.con_sesion) { eq.estado = 'en_uso'; return; }
eq.estado = abiertos.length > 0 ? 'falla_menor' : 'disponible';
}
function responderDemo(ruta, params = {}, cuerpo = {}) {
const ahora = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
if (ruta === 'sesion') return { usuario: demo.usuario };
if (ruta === 'login') {
if ((cuerpo.usuario === 'admin' || cuerpo.usuario === 'encargado') && cuerpo.password) {
demo.usuario = { id: 1, usuario: cuerpo.usuario, nombre: cuerpo.usuario === 'admin' ? 'Administrador General' : 'Encargado de Laboratorio', rol: cuerpo.usuario === 'admin' ? 'administrador' : 'encargado' };
return { usuario: demo.usuario };
}
throw new ApiError('Usa usuario "admin" o "encargado" con cualquier contraseña.', 401);
}
if (ruta === 'logout') { demo.usuario = null; return { ok: true }; }
if (ruta === 'mapa') return { usuario: demo.usuario, salas: demo.salas, software: demo.software, equipos: demo.equipos };
if (ruta === 'checkin') {
const eq = demo.equipos.find(e => e.id === Number(cuerpo.equipo_id));
if (!eq) throw new ApiError('Equipo no encontrado.', 404);
eq.con_sesion = true;
eq.sesion = { alumno: cuerpo.alumno, matricula: cuerpo.matricula.toUpperCase(), grupo: cuerpo.grupo.toUpperCase(), docente: cuerpo.docente, asignatura: cuerpo.asignatura, hora_entrada: ahora() };
recalcularEstado(eq);
demo.bitacora.unshift({ id: Date.now(), equipo_id: eq.id, codigo: eq.codigo, ...eq.sesion, hora_salida: null });
return { mensaje: Entrada registrada en ${eq.codigo}. };
}
if (ruta === 'checkout') {
const eq = cuerpo.equipo_id
? demo.equipos.find(e => e.id === Number(cuerpo.equipo_id))
: demo.equipos.find(e => e.con_sesion && e.sesion?.matricula.toUpperCase() === String(cuerpo.matricula).trim().toUpperCase());
if (!eq || !eq.con_sesion) throw new ApiError('No se encontró una sesión activa con esos datos.', 404);
const reg = demo.bitacora.find(b => b.equipo_id === eq.id && !b.hora_salida);
if (reg) reg.hora_salida = ahora();
eq.con_sesion = false;
eq.sesion = null;
recalcularEstado(eq);
return { mensaje: Salida registrada en ${eq.codigo}. };
}
if (ruta === 'tickets') {
return demo.tickets.filter(t => !params.estatus || t.estatus === params.estatus);
}
if (ruta === 'tickets/crear') {
const eq = demo.equipos.find(e => e.id === Number(cuerpo.equipo_id));
if (!eq) throw new ApiError('Equipo no encontrado.', 404);
const nuevo = { id: demo.tickets.length + 1, equipo_id: eq.id, codigo: eq.codigo, reporta_nombre: cuerpo.reporta_nombre, reporta_tipo: cuerpo.reporta_tipo, categoria: cuerpo.categoria, prioridad: cuerpo.prioridad, descripcion: cuerpo.descripcion, estatus: 'abierto', solucion: '', creado_en: ahora() };
demo.tickets.unshift(nuevo);
recalcularEstado(eq);
return { mensaje: Reporte #${nuevo.id} registrado en ${eq.codigo}. };
}
if (ruta === 'tickets/actualizar') {
const t = demo.tickets.find(x => x.id === Number(cuerpo.id));
if (t) {
Object.assign(t, { estatus: cuerpo.estatus, prioridad: cuerpo.prioridad, solucion: cuerpo.solucion });
const eq = demo.equipos.find(e => e.id === t.equipo_id);
if (eq) recalcularEstado(eq);
}
return { mensaje: 'Ticket actualizado.' };
}
if (ruta === 'bitacora') {
const q = (params.q || '').toLowerCase();
return demo.bitacora.filter(b => (!q || ${b.codigo} ${b.matricula} ${b.alumno} ${b.grupo}.toLowerCase().includes(q)) && (!params.fecha || b.hora_entrada.startsWith(params.fecha)));
}
if (ruta === 'equipos/guardar') {
const sala = demo.salas.find(s => s.id === Number(cuerpo.sala_id));
const datos = { codigo: cuerpo.codigo.toUpperCase(), numero_serie: cuerpo.numero_serie, sala_id: Number(cuerpo.sala_id), sala: sala?.nombre || '', mesa: Number(cuerpo.mesa), posicion: Number(cuerpo.posicion), procesador: cuerpo.procesador, ram_gb: Number(cuerpo.ram_gb), almacenamiento: cuerpo.almacenamiento, sistema_operativo: cuerpo.sistema_operativo, perifericos: cuerpo.perifericos, software: cuerpo.software || [], fuera_servicio: cuerpo.fuera_servicio ? 1 : 0 };
if (cuerpo.id) {
const eq = demo.equipos.find(e => e.id === Number(cuerpo.id));
Object.assign(eq, datos);
recalcularEstado(eq);
} else {
const nuevo = { id: Date.now(), ...datos, tickets_abiertos: 0, con_sesion: false, sesion: null };
recalcularEstado(nuevo);
demo.equipos.push(nuevo);
}
return { mensaje: 'Equipo guardado.' };
}
if (ruta === 'equipos/eliminar') {
demo.equipos = demo.equipos.filter(e => e.id !== Number(cuerpo.id));
return { mensaje: 'Equipo eliminado.' };
}
if (ruta === 'salas/crear') {
demo.salas.push({ id: Date.now(), nombre: cuerpo.nombre, ubicacion: cuerpo.ubicacion });
return { mensaje: 'Sala agregada.' };
}
if (ruta === 'salas/eliminar') {
demo.salas = demo.salas.filter(s => s.id !== Number(cuerpo.id));
return { mensaje: 'Sala eliminada.' };
}
if (ruta === 'software/crear') {
demo.software.push({ id: Date.now(), nombre: cuerpo.nombre, tipo: cuerpo.tipo });
return { mensaje: 'Software agregado.' };
}
if (ruta === 'software/eliminar') {
demo.software = demo.software.filter(s => s.id !== Number(cuerpo.id));
return { mensaje: 'Software eliminado.' };
}
return { mensaje: 'Acción realizada.' };
}
async function pedir(direccion, opciones) {
const urlObj = new URL(direccion, location.href);
const ruta = urlObj.searchParams.get('r');
const params = Object.fromEntries(urlObj.searchParams.entries());
const cuerpo = opciones?.body ? JSON.parse(opciones.body) : {};
if (location.hostname.includes('github.io')) {
return responderDemo(ruta, params, cuerpo);
}
let respuesta;
try {
respuesta = await fetch(direccion, { credentials: 'same-origin', ...opciones });
} catch {
throw new ApiError('No hay conexión con el servidor.', 0);
}
let datos;
try {
datos = await respuesta.json();
} catch {
throw new ApiError('Respuesta no válida. ¿Estás abriendo el sistema desde Apache o PHP?', respuesta.status);
}
if (!respuesta.ok) throw new ApiError(datos.error ?? 'Error', respuesta.status, datos.campos);
return datos;
}
export const get = (ruta, params) => pedir(url(ruta, params));
export const post = (ruta, cuerpo = {}) => pedir(url(ruta), {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'X-LabControl': '1' },
body: JSON.stringify(cuerpo),
});
