/** Única puerta de comunicación con el servidor. */
export class ApiError extends Error {
  constructor(mensaje, status, campos = {}) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

export const url = (ruta, params = {}) => `api/index.php?${new URLSearchParams({ r: ruta, ...params })}`;

/**
 * Modo demostración: si no hay PHP detrás (por ejemplo en GitHub Pages) el sistema usa
 * demo-api.js, que simula el servidor en el navegador. Se activa solo, o con ?demo en la URL.
 */
let demo = location.hostname.endsWith('.github.io') || new URLSearchParams(location.search).has('demo');
let motorDemo = null;
export const enDemo = () => demo;

async function cargarDemo() {
  demo = true;
  motorDemo ??= await import('./demo-api.js');
  return motorDemo;
}

async function pedir(metodo, ruta, params, cuerpo) {
  if (demo) {
    return (await cargarDemo()).despachar(metodo, ruta, params, cuerpo);
  }
  const opciones = metodo === 'POST' ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-LabControl': '1' },
    body: JSON.stringify(cuerpo),
  } : undefined;
  let respuesta;
  try {
    respuesta = await fetch(url(ruta, metodo === 'GET' ? params : {}), { credentials: 'same-origin', ...opciones });
  } catch {
    throw new ApiError('No hay conexión con el servidor.', 0);
  }
  let texto = '';
  let datos;
  try {
    texto = await respuesta.text();
    datos = JSON.parse(texto);
  } catch {
    // Sin PHP (página HTML, 403/404/405/501 o código fuente como texto): se usa la demostración
    if (respuesta.ok || [403, 404, 405, 501].includes(respuesta.status) || texto.includes('<?php')) {
      return (await cargarDemo()).despachar(metodo, ruta, params, cuerpo);
    }
    throw new ApiError('Respuesta no válida. ¿Estás abriendo el sistema desde Apache o PHP?', respuesta.status);
  }
  if (!respuesta.ok) throw new ApiError(datos.error ?? 'Error', respuesta.status, datos.campos);
  return datos;
}

export const get = (ruta, params = {}) => pedir('GET', ruta, params);
export const post = (ruta, cuerpo = {}) => pedir('POST', ruta, {}, cuerpo);

/** Descarga de respaldos: en modo demostración se genera el archivo en el navegador. */
export async function descargarDemo(ruta, params) {
  const { nombre, tipo, contenido } = (await cargarDemo()).descargar(ruta, params);
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
