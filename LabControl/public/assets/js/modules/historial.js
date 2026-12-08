/** Módulo 3 (personal): bitácora de uso. */
import { get, post } from '../api.js';
import { h, campo, tabla, aviso, fecha } from '../ui.js';

export function montar(contenedor, { refrescar }) {
  const buscar = campo({ nombre: 'q', etiqueta: 'Buscar', tipo: 'search', placeholder: 'Matrícula, nombre, equipo o grupo', maxlength: 60 });
  const dia = campo({ nombre: 'fecha', etiqueta: 'Día', tipo: 'date' });
  const lista = h('div', {}, h('p', { class: 'vacio' }, 'Cargando…'));
  const q = buscar.querySelector('input');
  const f = dia.querySelector('input');
  let firma = '';
  let espera;

  async function salida(registro) {
    try {
      aviso((await post('checkout', { equipo_id: registro.equipo_id })).mensaje);
      await refrescar();
    } catch (error) { aviso(error.message, true); }
  }

  async function cargar() {
    try {
      const filas = await get('bitacora', { q: q.value, fecha: f.value });
      const nueva = JSON.stringify(filas);
      if (nueva === firma) return;
      firma = nueva;
      lista.replaceChildren(tabla([
        ['Equipo', (r) => h('strong', {}, r.codigo)],
        ['Matrícula', (r) => r.matricula],
        ['Alumno', (r) => r.alumno],
        ['Grupo', (r) => r.grupo],
        ['Docente', (r) => r.docente],
        ['Asignatura', (r) => r.asignatura],
        ['Entrada', (r) => fecha(r.hora_entrada)],
        ['Salida', (r) => (r.hora_salida ? fecha(r.hora_salida)
          : h('button', { class: 'boton boton--sec boton--chico', onclick: () => salida(r) }, 'Registrar salida'))],
      ], filas));
    } catch (error) {
      lista.replaceChildren(h('p', { class: 'vacio' }, error.message));
      firma = '';
    }
  }

  q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(cargar, 300); });
  f.addEventListener('change', cargar);
  contenedor.append(h('div', { class: 'barra' }, buscar, dia),
    h('p', { class: 'suave' }, 'Se muestran hasta 200 registros. El historial completo está en Respaldos (CSV).'), lista);
  cargar();
  return { actualizar: cargar };
}
