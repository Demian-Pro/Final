/** Módulo 2: CRUD de equipos y catálogos. */
import { post } from '../api.js';
import { estado, esAdmin } from '../estado.js';
import { h, campo, formulario, abrirDialogo, cerrarDialogo, aviso, tabla, confirmar } from '../ui.js';
import { ESTADOS, TIPOS_SOFTWARE } from '../constantes.js';

export function montar(contenedor, { refrescar }) {
  const buscar = campo({ nombre: 'q', etiqueta: 'Buscar equipo', tipo: 'search', placeholder: 'ID, serie, sala o procesador' });
  const q = buscar.querySelector('input');
  const lista = h('div', {});
  const catalogoSalas = h('ul', { class: 'lista' });
  const catalogoSoftware = h('ul', { class: 'lista' });
  let firma = '';

  async function borrar(ruta, id, pregunta) {
    if (!confirmar(pregunta)) return;
    try {
      aviso((await post(ruta, { id })).mensaje);
      await refrescar();
    } catch (error) { aviso(error.message, true); }
  }

  function editar(equipo = {}) {
    if (!estado.salas.length) {
      aviso('Primero crea una sala en "Catálogos".', true);
      return;
    }
    const c = (nombre, etiqueta, extra = {}) => campo({ nombre, etiqueta, valor: equipo[nombre] ?? '', required: true, ...extra });
    const instalados = equipo.software ?? [];
    const casillas = h('fieldset', { class: 'rejilla__ancho' }, h('legend', {}, 'Software instalado'),
      h('div', { class: 'casillas' }, estado.software.map((s) => h('label', { class: 'casilla' },
        h('input', { type: 'checkbox', 'data-software': s.id, checked: instalados.includes(s.id) }),
        `${s.nombre} (${TIPOS_SOFTWARE[s.tipo]})`))));
    const fuera = h('label', { class: 'casilla rejilla__ancho' },
      h('input', { type: 'checkbox', name: 'fuera_servicio', checked: Boolean(equipo.fuera_servicio) }),
      'Marcar como fuera de servicio');

    abrirDialogo(equipo.id ? `Editar ${equipo.codigo}` : 'Nuevo equipo', formulario({
      boton: 'Guardar equipo',
      campos: [
        c('codigo', 'ID único', { placeholder: 'LAB1-PC04', maxlength: 20, pattern: '\\s*[A-Za-z0-9]{2,10}-[Pp][Cc]\\d{2,3}\\s*', title: 'Usa el formato LAB1-PC04.' }),
        c('numero_serie', 'Número de serie', { minlength: 4, maxlength: 40, pattern: '\\s*[A-Za-z0-9\\-]{4,40}\\s*', title: 'Letras, números o guiones.' }),
        c('sala_id', 'Sala', { tipo: 'select', opciones: estado.salas.map((s) => [s.id, s.nombre]) }),
        c('mesa', 'Mesa', { tipo: 'number', min: 1, max: 50 }),
        c('posicion', 'Lugar en la mesa', { tipo: 'number', min: 1, max: 12 }),
        c('procesador', 'Procesador', { minlength: 3, maxlength: 80 }),
        c('ram_gb', 'RAM (GB)', { tipo: 'number', min: 1, max: 1024 }),
        c('almacenamiento', 'Almacenamiento', { minlength: 3, maxlength: 60, placeholder: 'SSD 512 GB' }),
        c('sistema_operativo', 'Sistema operativo', { minlength: 3, maxlength: 60 }),
        c('perifericos', 'Periféricos', { minlength: 3, maxlength: 200 }),
        casillas, fuera,
      ],
      enviar: async (datos, form) => {
        const software = [...form.querySelectorAll('[data-software]:checked')].map((x) => Number(x.dataset.software));
        aviso((await post('equipos/guardar', { ...datos, id: equipo.id, software })).mensaje);
        cerrarDialogo();
        await refrescar();
      },
    }));
  }

  function pintarLista() {
    const texto = q.value.trim().toLowerCase();
    const filas = estado.equipos.filter((e) => `${e.codigo} ${e.numero_serie} ${e.sala} ${e.procesador}`.toLowerCase().includes(texto));
    lista.replaceChildren(tabla([
      ['ID', (e) => h('strong', {}, e.codigo)],
      ['Serie', (e) => e.numero_serie],
      ['Sala / mesa', (e) => `${e.sala}, mesa ${e.mesa}`],
      ['Hardware', (e) => `${e.procesador}, ${e.ram_gb} GB, ${e.almacenamiento}`],
      ['S.O.', (e) => e.sistema_operativo],
      ['Estado', (e) => h('span', { class: `chip estado-${e.estado}` }, ESTADOS[e.estado])],
      ['Acciones', (e) => h('div', { class: 'acciones' },
        h('button', { class: 'boton boton--sec boton--chico', onclick: () => editar(e) }, 'Editar'),
        esAdmin() ? h('button', {
          class: 'boton boton--peligro boton--chico',
          onclick: () => borrar('equipos/eliminar', e.id, `¿Eliminar ${e.codigo}?`),
        }, 'Eliminar') : null)],
    ], filas));
  }

  const renglon = (texto, ruta, id) => h('li', {}, h('span', {}, texto), esAdmin()
    ? h('button', { class: 'boton boton--peligro boton--chico', onclick: () => borrar(ruta, id, `¿Eliminar "${texto}"?`) }, 'Quitar')
    : null);

  function actualizar() {
    const nueva = JSON.stringify([estado.salas, estado.software, estado.equipos]);
    if (nueva === firma) return;
    firma = nueva;
    pintarLista();
    catalogoSalas.replaceChildren(...estado.salas.map((s) => renglon(s.nombre, 'salas/eliminar', s.id)));
    catalogoSoftware.replaceChildren(...estado.software.map((s) => renglon(s.nombre, 'software/eliminar', s.id)));
  }

  const alta = (ruta, campos) => formulario({
    boton: 'Agregar', campos,
    enviar: async (datos, form) => {
      aviso((await post(ruta, datos)).mensaje);
      form.reset();
      await refrescar();
    },
  });

  q.addEventListener('input', pintarLista);
  contenedor.append(
    h('div', { class: 'barra' }, buscar, h('button', { class: 'boton', onclick: () => editar() }, 'Nuevo equipo')),
    lista,
    h('h1', {}, 'Catálogos'),
    h('div', { class: 'rejilla rejilla--2' },
      h('section', { class: 'tarjeta' }, h('h2', {}, 'Salas'), alta('salas/crear', [
        campo({ nombre: 'nombre', etiqueta: 'Nombre', required: true, minlength: 3, maxlength: 60 }),
        campo({ nombre: 'ubicacion', etiqueta: 'Ubicación', required: true, minlength: 3, maxlength: 100 }),
      ]), catalogoSalas),
      h('section', { class: 'tarjeta' }, h('h2', {}, 'Software'), alta('software/crear', [
        campo({ nombre: 'nombre', etiqueta: 'Nombre', required: true, maxlength: 60 }),
        campo({ nombre: 'tipo', etiqueta: 'Tipo', tipo: 'select', opciones: Object.entries(TIPOS_SOFTWARE) }),
      ]), catalogoSoftware)));
  actualizar();
  return { actualizar };
}
