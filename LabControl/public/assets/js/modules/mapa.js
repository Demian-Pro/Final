/** Módulo 1: mapa interactivo con semáforo y filtros. */
import { post } from '../api.js';
import { estado, esPersonal, equipoPorId } from '../estado.js';
import { h, campo, llenarOpciones, abrirDialogo, cerrarDialogo, aviso, fecha } from '../ui.js';
import { ESTADOS } from '../constantes.js';
import { formCheckin, formCheckout, formReporte } from './formularios.js';

const filtros = { sala: '', estado: '', software: '' };

export function montar(contenedor, { refrescar }) {
  const leyenda = h('div', { class: 'leyenda' });
  const salas = h('div', {});
  const marca = h('p', { class: 'suave' });

  const selector = (nombre, etiqueta) => {
    const nodo = campo({ nombre, etiqueta, tipo: 'select', opciones: [] });
    nodo.querySelector('select').addEventListener('change', (e) => { filtros[nombre] = e.target.value; pintar(); });
    return nodo;
  };
  const barra = h('div', { class: 'barra' }, selector('sala', 'Sala'), selector('estado', 'Estado'), selector('software', 'Software instalado'));
  contenedor.append(leyenda, barra, salas, marca);

  const terminar = async () => { cerrarDialogo(); await refrescar(); };

  function pintar() {
    const opciones = {
      sala: [['', 'Todas'], ...estado.salas.map((s) => [s.id, s.nombre])],
      estado: [['', 'Todos'], ...Object.entries(ESTADOS)],
      software: [['', 'Cualquiera'], ...estado.software.map((s) => [s.id, s.nombre])],
    };
    for (const [nombre, lista] of Object.entries(opciones)) {
      const select = barra.querySelector(`[name="${nombre}"]`);
      if (document.activeElement !== select) llenarOpciones(select, lista, filtros[nombre]);
    }

    // Contadores según sala y software (el filtro de estado se aplica después)
    const base = estado.equipos.filter((e) =>
      (!filtros.sala || e.sala_id === Number(filtros.sala)) &&
      (!filtros.software || e.software.includes(Number(filtros.software))));
    leyenda.replaceChildren(...Object.entries(ESTADOS).map(([clave, texto]) => h('button', {
      type: 'button', class: `estado-${clave}`, 'aria-pressed': String(filtros.estado === clave),
      onclick: () => { filtros.estado = filtros.estado === clave ? '' : clave; pintar(); },
    }, h('strong', {}, String(base.filter((e) => e.estado === clave).length)), texto)));

    const visibles = base.filter((e) => !filtros.estado || e.estado === filtros.estado);
    const bloques = estado.salas
      .map((sala) => [sala, visibles.filter((e) => e.sala_id === sala.id)])
      .filter(([, equipos]) => equipos.length)
      .map(([sala, equipos]) => bloqueSala(sala, equipos));
    salas.replaceChildren(...(bloques.length ? bloques : [h('p', { class: 'vacio' }, 'Ningún equipo coincide con los filtros.')]));
    marca.textContent = `Actualizado a las ${new Date().toLocaleTimeString('es-MX')}`;
  }

  function bloqueSala(sala, equipos) {
    const mesas = Map.groupBy ? Map.groupBy(equipos, (e) => e.mesa)
      : equipos.reduce((m, e) => m.set(e.mesa, [...(m.get(e.mesa) ?? []), e]), new Map());
    return h('section', { class: 'sala tarjeta' },
      h('h2', {}, sala.nombre),
      h('p', { class: 'suave' }, sala.ubicacion),
      h('div', { class: 'pizarron' }, 'Pizarrón / frente de la sala'),
      h('div', { class: 'mesas' }, [...mesas].map(([numero, puestos]) => h('div', { class: 'mesa' },
        h('div', { class: 'mesa__nombre' }, `Mesa ${numero}`),
        h('div', { class: 'mesa__puestos' }, puestos.map(puesto))))));
  }

  function puesto(e) {
    return h('button', {
      type: 'button', class: `puesto estado-${e.estado}`, onclick: () => verFicha(e.id),
      'aria-label': `${e.codigo}, ${ESTADOS[e.estado]}`,
    },
    h('strong', {}, e.codigo),
    h('small', {}, ESTADOS[e.estado]),
    e.tickets_abiertos ? h('span', { class: 'puesto__aviso', title: 'Reportes sin resolver' }, `! ${e.tickets_abiertos}`) : null);
  }

  function verFicha(id) {
    const e = equipoPorId(id);
    if (!e) return;
    const software = estado.software.filter((s) => e.software.includes(s.id));
    const datos = [
      ['Sala', `${e.sala}, mesa ${e.mesa}`],
      ...(esPersonal() ? [['Núm. de serie', e.numero_serie]] : []),
      ['Procesador', e.procesador], ['RAM', `${e.ram_gb} GB`], ['Almacenamiento', e.almacenamiento],
      ['Periféricos', e.perifericos], ['Sistema', e.sistema_operativo],
      ...(e.sesion ? [['Usuario', `${e.sesion.alumno} (${e.sesion.matricula}), grupo ${e.sesion.grupo}`],
        ['Clase', `${e.sesion.asignatura} con ${e.sesion.docente}`], ['Entrada', fecha(e.sesion.hora_entrada)]] : []),
    ];
    const liberar = async () => {
      try {
        aviso((await post('checkout', { equipo_id: e.id })).mensaje);
        await terminar();
      } catch (error) { aviso(error.message, true); }
    };
    const puedeEntrar = e.estado === 'disponible' || e.estado === 'falla_menor';

    abrirDialogo(e.codigo,
      h('span', { class: `chip estado-${e.estado}` }, ESTADOS[e.estado]),
      h('dl', { class: 'ficha' }, datos.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])),
      h('div', { class: 'chips' }, software.map((s) => h('span', { class: 'chip' }, s.nombre))),
      h('p', {}),
      h('div', { class: 'acciones' },
        puedeEntrar ? h('button', { class: 'boton', onclick: () => abrirDialogo(`Entrada en ${e.codigo}`, formCheckin(e.id, terminar)) }, 'Registrar entrada') : null,
        e.con_sesion && esPersonal() ? h('button', { class: 'boton', onclick: liberar }, 'Registrar salida') : null,
        e.con_sesion && !esPersonal() ? h('button', { class: 'boton', onclick: () => abrirDialogo(`Salida de ${e.codigo}`, formCheckout(terminar)) }, 'Registrar mi salida') : null,
        h('button', { class: 'boton boton--sec', onclick: () => abrirDialogo(`Reportar falla en ${e.codigo}`, formReporte(e.id, terminar)) }, 'Reportar falla')));
  }

  pintar();
  return { actualizar: pintar };
}
