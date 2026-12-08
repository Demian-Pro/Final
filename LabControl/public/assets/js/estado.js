/** Estado compartido de la aplicación (siempre proviene del servidor). */
import { get } from './api.js';

export const estado = { usuario: null, salas: [], software: [], equipos: [] };

export const esPersonal = () => estado.usuario !== null;
export const esAdmin = () => estado.usuario?.rol === 'admin';
export const equipoPorId = (id) => estado.equipos.find((e) => e.id === Number(id));

export async function cargarMapa() {
  Object.assign(estado, await get('mapa'));
  // Si la sesión del servidor expiró, el mapa llega sin datos restringidos
  const expiro = esPersonal() && estado.equipos.length > 0 && !('numero_serie' in estado.equipos[0]);
  if (expiro) estado.usuario = null;
  return { expiro };
}
