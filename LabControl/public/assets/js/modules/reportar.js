/** Módulo 4 (usuarios): reporte de fallas. */
import { h } from '../ui.js';
import { formReporte, opcionesTodos, refrescarSelect } from './formularios.js';

export function montar(contenedor, { refrescar }) {
  const form = formReporte(null, refrescar);
  contenedor.append(h('section', { class: 'tarjeta' },
    h('p', { class: 'suave' }, 'Prioridad baja o media: el equipo se marca en amarillo. Alta o crítica: en rojo.'), form));
  return { actualizar: () => refrescarSelect(form, opcionesTodos()) };
}
