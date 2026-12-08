/** Módulo 3: check-in y check-out rápidos. */
import { h } from '../ui.js';
import { formCheckin, formCheckout, opcionesLibres, refrescarSelect } from './formularios.js';

export function montar(contenedor, { refrescar }) {
  const entrada = formCheckin(null, refrescar);
  contenedor.append(h('div', { class: 'rejilla rejilla--2' },
    h('section', { class: 'tarjeta' }, h('h2', {}, 'Check-in'),
      h('p', { class: 'suave' }, 'La hora de entrada se toma automáticamente.'), entrada),
    h('section', { class: 'tarjeta' }, h('h2', {}, 'Check-out'),
      h('p', { class: 'suave' }, 'Escribe tu matrícula para liberar tu equipo.'), formCheckout(refrescar))));
  return { actualizar: () => refrescarSelect(entrada, opcionesLibres()) };
}
