/** Arranque, navegación según el rol y actualización automática. */
import { get, post } from './api.js';
import { estado, cargarMapa, esPersonal } from './estado.js';
import { h, aviso, cerrarDialogo } from './ui.js';
import * as mapa from './modules/mapa.js';
import * as acceso from './modules/acceso.js';
import * as reportar from './modules/reportar.js';
import * as inventario from './modules/inventario.js';
import * as tickets from './modules/tickets.js';
import * as historial from './modules/historial.js';
import * as respaldos from './modules/respaldos.js';
import { abrirLogin } from './modules/sesion.js';

const RUTAS = {
  mapa:       { titulo: 'Mapa', modulo: mapa },
  acceso:     { titulo: 'Entrada / Salida', modulo: acceso },
  reportar:   { titulo: 'Reportar falla', modulo: reportar },
  inventario: { titulo: 'Inventario', modulo: inventario, restringida: true },
  tickets:    { titulo: 'Tickets', modulo: tickets, restringida: true },
  historial:  { titulo: 'Bitácora', modulo: historial, restringida: true },
  respaldos:  { titulo: 'Respaldos', modulo: respaldos, restringida: true },
};
const INTERVALO_MS = 5000;

let actual = null; // { actualizar() }

const rutaActual = () => {
  const nombre = location.hash.slice(1);
  const ruta = RUTAS[nombre];
  return ruta && (!ruta.restringida || esPersonal()) ? nombre : 'mapa';
};

function pintarCabecera(nombre) {
  document.getElementById('menu').replaceChildren(...Object.entries(RUTAS)
    .filter(([, r]) => !r.restringida || esPersonal())
    .map(([id, r]) => h('a', { href: `#${id}`, 'aria-current': id === nombre ? 'page' : null }, r.titulo)));
  document.querySelector('#menu [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });

  const salir = async () => {
    await post('logout');
    estado.usuario = null;
    location.hash = '#mapa';
    await refrescar(true);
  };
  document.getElementById('cuenta').replaceChildren(...(esPersonal()
    ? [h('span', {}, `${estado.usuario.nombre} (${estado.usuario.rol})`),
       h('button', { class: 'boton boton--sec boton--chico', onclick: salir }, 'Salir')]
    : [h('span', {}, 'Vista Alumno / Docente'),
       h('button', { class: 'boton boton--sec boton--chico', onclick: () => abrirLogin(() => refrescar(true)) }, 'Soy encargado')]));
}

function mostrarVista() {
  const nombre = rutaActual();
  cerrarDialogo();
  pintarCabecera(nombre);
  const contenedor = h('div', {});
  document.getElementById('vista').replaceChildren(h('h1', {}, RUTAS[nombre].titulo), contenedor);
  actual = RUTAS[nombre].modulo.montar(contenedor, { refrescar });
}

/** Vuelve a leer el servidor. completo=true reconstruye la vista (cambio de rol). */
async function refrescar(completo = false) {
  const { expiro } = await cargarMapa();
  if (expiro) aviso('Tu sesión expiró. Vuelve a iniciar sesión.', true);
  if (completo || expiro) mostrarVista();
  else await actual?.actualizar?.();
}

async function sondear() {
  if (!document.hidden) {
    try {
      await refrescar();
    } catch { /* se reintenta en el siguiente ciclo */ }
  }
  setTimeout(sondear, INTERVALO_MS);
}

async function iniciar() {
  try {
    estado.usuario = (await get('sesion')).usuario;
    await cargarMapa();
  } catch (error) {
    document.getElementById('vista').replaceChildren(h('p', { class: 'vacio' }, error.message));
    return;
  }
  window.addEventListener('hashchange', mostrarVista);
  mostrarVista();
  setTimeout(sondear, INTERVALO_MS);
}

iniciar();
