/** Única puerta de comunicación con el servidor (con modo demostración para GitHub Pages). */
export class ApiError extends Error {
  constructor(mensaje, status, campos = {}) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

export const url = (ruta, params = {}) => `api/index.php?${new URLSearchParams({ r: ruta, ...params })}`;

// --- DATOS DE DEMOSTRACIÓN (Se activan automáticamente en GitHub Pages) ---
const demo = {
  usuario: null,
  salas: [
    { id: 1, nombre: 'Laboratorio 1 - Programación', ubicacion: 'Edificio A, planta baja' },
    { id: 2, nombre: 'Laboratorio 2 - Bases de Datos', ubicacion: 'Edificio A, primer piso' },
    { id: 3, nombre: 'Laboratorio 3 - Redes', ubicacion: 'Edificio B, planta baja' }
  ],
  software: [
    { id: 1, nombre: 'Visual Studio Code', tipo: 'IDE' },
    { id: 2, nombre: 'MySQL', tipo: 'Base de Datos' },
    { id: 3, nombre: 'Python 3', tipo: 'Lenguaje' },
    { id: 4, nombre: 'Cisco Packet Tracer', tipo: 'Simulador' },
    { id: 5, nombre: 'NetBeans', tipo: 'IDE' }
  ],
  equipos: [
    { id: 1, codigo: 'LAB1-PC01', numero_serie: 'SN-1001', sala_id: 1, mesa: 1, posicion: 1, procesador: 'Core i7', ram_gb: 16, almacenamiento: '512GB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'verde', estado: 'Disponible', software: ['Visual Studio Code', 'Python 3'], tickets_abiertos: 0 },
    { id: 2, codigo: 'LAB1-PC02', numero_serie: 'SN-1002', sala_id: 1, mesa: 1, posicion: 2, procesador: 'Core i7', ram_gb: 16, almacenamiento: '512GB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'azul', estado: 'En uso', alumno: 'Ana López', matricula: '2023001', software: ['Visual Studio Code', 'MySQL'], tickets_abiertos: 0 },
    { id: 3, codigo: 'LAB1-PC03', numero_serie: 'SN-1003', sala_id: 1, mesa: 1, posicion: 3, procesador: 'Core i7', ram_gb: 16, almacenamiento: '512GB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'azul', estado: 'En uso', alumno: 'Carlos Ruiz', matricula: '2023002', software: ['Visual Studio Code'], tickets_abiertos: 0 },
    { id: 4, codigo: 'LAB1-PC04', numero_serie: 'SN-1004', sala_id: 1, mesa: 1, posicion: 4, procesador: 'Core i7', ram_gb: 16, almacenamiento: '512GB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'verde', estado: 'Disponible', software: ['NetBeans', 'Python 3'], tickets_abiertos: 0 },
    { id: 5, codigo: 'LAB1-PC05', numero_serie: 'SN-1005', sala_id: 1, mesa: 2, posicion: 1, procesador: 'Core i5', ram_gb: 8, almacenamiento: '256GB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'amarillo', estado: 'Falla menor', software: ['Visual Studio Code'], tickets_abiertos: 1 },
    { id: 6, codigo: 'LAB1-PC06', numero_serie: 'SN-1006', sala_id: 1, mesa: 2, posicion: 2, procesador: 'Core i5', ram_gb: 8, almacenamiento: '256GB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'verde', estado: 'Disponible', software: ['Python 3'], tickets_abiertos: 0 },
    { id: 7, codigo: 'LAB2-PC01', numero_serie: 'SN-2001', sala_id: 2, mesa: 1, posicion: 1, procesador: 'Ryzen 7', ram_gb: 16, almacenamiento: '1TB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'verde', estado: 'Disponible', software: ['MySQL'], tickets_abiertos: 0 },
    { id: 8, codigo: 'LAB2-PC02', numero_serie: 'SN-2002', sala_id: 2, mesa: 1, posicion: 2, procesador: 'Ryzen 7', ram_gb: 16, almacenamiento: '1TB SSD', sistema_operativo: 'Windows 11', fuera_servicio: 0, color: 'azul', estado: 'En uso', alumno: 'Luis Pérez', matricula: '2023015', software: ['MySQL'], tickets_abiertos: 0 },
    { id: 9, codigo: 'LAB3-PC01', numero_serie: 'SN-3001', sala_id: 3, mesa: 1, posicion: 1, procesador: 'Core i5', ram_gb: 16, almacenamiento: '512GB SSD', sistema_operativo: 'Ubuntu 22.04', fuera_servicio: 0, color: 'verde', estado: 'Disponible', software: ['Cisco Packet Tracer'], tickets_abiertos: 0 },
    { id: 10, codigo: 'LAB3-PC02', numero_serie: 'SN-3002', sala_id: 3, mesa: 1, posicion: 2, procesador: 'Core i5', ram_gb: 16, almacenamiento: '512GB SSD', sistema_operativo: 'Ubuntu 22.04', fuera_servicio: 1, color: 'rojo', estado: 'Fuera de servicio', software: ['Cisco Packet Tracer'], tickets_abiertos: 1 }
  ],
  tickets: [
    { id: 1, equipo_id: 5, codigo: 'LAB1-PC05', sala: 'Laboratorio 1 - Programación', reporta_nombre: 'Docente García', categoria: 'Periféricos', prioridad: 'media', descripcion: 'El clic izquierdo del mouse falla ocasionalmente.', estatus: 'Abierto', creado_en: '2026-12-07 10:00:00' },
    { id: 2, equipo_id: 10, codigo: 'LAB3-PC02', sala: 'Laboratorio 3 - Redes', reporta_nombre: 'Encargado', categoria: 'Hardware', prioridad: 'alta', descripcion: 'No enciende la fuente de poder.', estatus: 'En revisión', creado_en: '2026-12-06 14:30:00' }
  ],
  bitacora: [
    { id: 1, codigo: 'LAB1-PC02', sala: 'Laboratorio 1 - Programación', matricula: '2023001', alumno: 'Ana López', grupo: '5A', docente: 'Ing. Morales', asignatura: 'Programación Web', hora_entrada: '2026-12-07 09:00:00', hora_salida: null },
    { id: 2, codigo: 'LAB1-PC03', sala: 'Laboratorio 1 - Programación', matricula: '2023002', alumno: 'Carlos Ruiz', grupo: '5A', docente: 'Ing. Morales', asignatura: 'Programación Web', hora_entrada: '2026-12-07 09:05:00', hora_salida: null }
  ]
};

function responderDemo(ruta, cuerpo = {}) {
  if (ruta === 'sesion') return { usuario: demo.usuario };
  if (ruta === 'login') {
    if (cuerpo.usuario === 'admin' || cuerpo.usuario === 'encargado') {
      demo.usuario = { id: 1, usuario: cuerpo.usuario, nombre: cuerpo.usuario === 'admin' ? 'Administrador' : 'Encargado Lab', rol: cuerpo.usuario === 'admin' ? 'administrador' : 'encargado' };
      return { usuario: demo.usuario };
    }
    throw new ApiError('Usa admin / Admin123* para probar', 401);
  }
  if (ruta === 'logout') { demo.usuario = null; return { ok: true }; }
  if (ruta === 'mapa') {
    return { usuario: demo.usuario, salas: demo.salas, software: demo.software, equipos: demo.equipos };
  }
  if (ruta === 'checkin') {
    const eq = demo.equipos.find(e => e.id == cuerpo.equipo_id || e.codigo === cuerpo.codigo);
    if (eq) {
      eq.color = 'azul'; eq.estado = 'En uso'; eq.alumno = cuerpo.alumno || 'Alumno Demo'; eq.matricula = cuerpo.matricula || '0000';
      demo.bitacora.unshift({ id: Date.now(), codigo: eq.codigo, sala: 'Laboratorio', matricula: eq.matricula, alumno: eq.alumno, grupo: cuerpo.grupo || '1A', docente: cuerpo.docente || 'Docente', asignatura: cuerpo.asignatura || 'Práctica', hora_entrada: new Date().toISOString().slice(0, 19).replace('T', ' '), hora_salida: null });
    }
    return { ok: true };
  }
  if (ruta === 'checkout' || ruta === 'liberar') {
    const eq = demo.equipos.find(e => e.id == cuerpo.equipo_id || e.matricula === cuerpo.matricula);
    if (eq) { eq.color = eq.tickets_abiertos > 0 ? 'amarillo' : 'verde'; eq.estado = eq.tickets_abiertos > 0 ? 'Falla menor' : 'Disponible'; eq.alumno = null; eq.matricula = null; }
    return { ok: true };
  }
  if (ruta === 'reportar') {
    const eq = demo.equipos.find(e => e.id == cuerpo.equipo_id);
    if (eq) {
      eq.tickets_abiertos++;
      if (cuerpo.prioridad === 'alta' || cuerpo.prioridad === 'critica') { eq.color = 'rojo'; eq.estado = 'Fuera de servicio'; }
      else if (eq.color === 'verde') { eq.color = 'amarillo'; eq.estado = 'Falla menor'; }
      demo.tickets.unshift({ id: Date.now(), equipo_id: eq.id, codigo: eq.codigo, sala: 'Laboratorio', reporta_nombre: cuerpo.reporta_nombre || 'Usuario', categoria: cuerpo.categoria || 'General', prioridad: cuerpo.prioridad || 'media', descripcion: cuerpo.descripcion || '', estatus: 'Abierto', creado_en: new Date().toISOString().slice(0, 19).replace('T', ' ') });
    }
    return { ok: true };
  }
  if (ruta === 'tickets') return { tickets: demo.tickets };
  if (ruta === 'bitacora') return { bitacora: demo.bitacora };
  if (ruta === 'equipos') return { equipos: demo.equipos, salas: demo.salas, software: demo.software };
  return { ok: true };
}

async function pedir(direccion, opciones) {
  const urlObj = new URL(direccion, location.href);
  const ruta = urlObj.searchParams.get('r');
  const cuerpo = opciones?.body ? JSON.parse(opciones.body) : {};

  // Si está en GitHub Pages, usa directamente los datos de demostración
  if (location.hostname.includes('github.io')) {
    return responderDemo(ruta, cuerpo);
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
