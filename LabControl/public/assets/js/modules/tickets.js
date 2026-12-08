/** Módulo 4 (panel técnico): seguimiento de tickets. */
import { get, post } from '../api.js';
import { h, campo, formulario, abrirDialogo, cerrarDialogo, aviso, tabla, fecha } from '../ui.js';
import { ESTATUS, PRIORIDADES, CATEGORIAS, COLOR_ESTATUS } from '../constantes.js';

export function montar(contenedor, { refrescar }) {
  const filtro = campo({ nombre: 'estatus', etiqueta: 'Estatus', tipo: 'select', opciones: [['', 'Todos'], ...Object.entries(ESTATUS)] });
  const lista = h('div', {}, h('p', { class: 'vacio' }, 'Cargando…'));
  const select = filtro.querySelector('select');
  let firma = '';

  async function cargar() {
    try {
      const filas = await get('tickets', { estatus: select.value });
      const nueva = JSON.stringify(filas);
      if (nueva === firma) return; // sin cambios: no se redibuja
      firma = nueva;
      lista.replaceChildren(tabla([
        ['Folio', (t) => `#${t.id}`],
        ['Equipo', (t) => h('strong', {}, t.codigo)],
        ['Falla', (t) => [h('div', {}, `${CATEGORIAS[t.categoria]}: ${t.descripcion}`),
          t.solucion ? h('div', { class: 'suave' }, `Solución: ${t.solucion}`) : null]],
        ['Prioridad', (t) => PRIORIDADES[t.prioridad].split(' ')[0]],
        ['Reportó', (t) => `${t.reporta_nombre} (${t.reporta_tipo})`],
        ['Fecha', (t) => fecha(t.creado_en)],
        ['Estatus', (t) => h('span', { class: `chip ${COLOR_ESTATUS[t.estatus]}` }, ESTATUS[t.estatus])],
        ['Acción', (t) => h('button', { class: 'boton boton--sec boton--chico', onclick: () => gestionar(t) }, 'Gestionar')],
      ], filas));
    } catch (error) {
      lista.replaceChildren(h('p', { class: 'vacio' }, error.message));
      firma = '';
    }
  }

  function gestionar(t) {
    abrirDialogo(`Ticket #${t.id} — ${t.codigo}`, h('p', {}, t.descripcion), formulario({
      boton: 'Guardar cambios',
      campos: [
        campo({ nombre: 'estatus', etiqueta: 'Estatus', tipo: 'select', opciones: Object.entries(ESTATUS), valor: t.estatus }),
        campo({ nombre: 'prioridad', etiqueta: 'Prioridad', tipo: 'select', opciones: Object.entries(PRIORIDADES), valor: t.prioridad }),
        campo({ nombre: 'solucion', etiqueta: 'Solución o notas', tipo: 'textarea', valor: t.solucion ?? '', maxlength: 500, ancho: true, ayuda: 'Obligatoria para marcar como Resuelto.' }),
      ],
      enviar: async (datos) => {
        aviso((await post('tickets/actualizar', { ...datos, id: t.id })).mensaje);
        cerrarDialogo();
        await refrescar();
      },
    }));
  }

  select.addEventListener('change', cargar);
  contenedor.append(h('div', { class: 'barra' }, filtro), lista);
  cargar();
  return { actualizar: cargar };
}
