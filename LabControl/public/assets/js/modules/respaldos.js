/** Exportar / importar respaldos y cambio de contraseña. */
import { post, url, enDemo, descargarDemo } from '../api.js';
import { esAdmin } from '../estado.js';
import { h, campo, formulario, aviso, confirmar } from '../ui.js';

const MAX_BYTES = 5 * 1024 * 1024;

async function leer(form) {
  const archivo = form.querySelector('input[type="file"]').files[0];
  if (!archivo) throw new Error('Selecciona un archivo.');
  if (archivo.size > MAX_BYTES) throw new Error('El archivo supera los 5 MB.');
  return archivo.text();
}

export function montar(contenedor, { refrescar }) {
  const descarga = (ruta, texto, params) => h('a', {
    class: 'boton boton--sec', href: url(ruta, params), download: '',
    onclick: (ev) => {
      if (!enDemo()) return;
      ev.preventDefault();
      descargarDemo(ruta, params).catch((error) => aviso(error.message, true));
    },
  }, texto);

  const importar = (titulo, accept, enviar) => h('div', {}, h('h2', {}, titulo), formulario({
    clase: 'rejilla', boton: 'Importar',
    campos: [campo({ nombre: 'archivo', etiqueta: 'Archivo', tipo: 'file', accept })],
    enviar: async (_, form) => {
      const respuesta = await enviar(await leer(form));
      if (!respuesta) return;
      aviso(respuesta.mensaje);
      form.reset();
      await refrescar();
    },
  }));

  contenedor.append(h('div', { class: 'rejilla rejilla--2' },
    h('section', { class: 'tarjeta' }, h('h2', {}, 'Exportar'),
      h('p', { class: 'suave' }, 'El JSON contiene todos los datos (sin contraseñas). Los CSV se abren en Excel.'),
      h('div', { class: 'acciones' },
        descarga('respaldo/json', 'Respaldo completo (JSON)'),
        descarga('respaldo/csv', 'Equipos (CSV)', { tabla: 'equipos' }),
        descarga('respaldo/csv', 'Bitácora (CSV)', { tabla: 'bitacora' }),
        descarga('respaldo/csv', 'Tickets (CSV)', { tabla: 'tickets' }))),
    esAdmin() ? h('section', { class: 'tarjeta' },
      importar('Restaurar respaldo JSON', '.json,application/json', async (texto) => {
        let datos;
        try { datos = JSON.parse(texto); } catch { throw new Error('El archivo no es un JSON válido.'); }
        if (!confirmar('Se REEMPLAZARÁN todos los datos actuales. ¿Continuar?')) return null;
        return post('respaldo/importar-json', datos);
      }),
      h('p', {}),
      importar('Importar equipos desde CSV', '.csv,text/csv', (csv) => post('respaldo/importar-csv', { csv })),
      h('p', { class: 'suave' }, 'Usa las mismas columnas del CSV de equipos. El software se separa con | y las salas deben existir.')) : null,
    h('section', { class: 'tarjeta' }, h('h2', {}, 'Cambiar mi contraseña'), formulario({
      clase: 'rejilla', boton: 'Cambiar contraseña',
      campos: [
        campo({ nombre: 'actual', etiqueta: 'Contraseña actual', tipo: 'password', required: true, autocomplete: 'current-password' }),
        campo({ nombre: 'nueva', etiqueta: 'Nueva contraseña', tipo: 'password', required: true, minlength: 8, maxlength: 72, autocomplete: 'new-password' }),
      ],
      enviar: async (datos, form) => {
        aviso((await post('password', datos)).mensaje);
        form.reset();
      },
    }))));
  return {};
}
