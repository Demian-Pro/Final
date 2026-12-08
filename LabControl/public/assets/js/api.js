/** Única puerta de comunicación con el servidor. */
export class ApiError extends Error {
  constructor(mensaje, status, campos = {}) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

export const url = (ruta, params = {}) => `api/index.php?${new URLSearchParams({ r: ruta, ...params })}`;

async function pedir(direccion, opciones) {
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
