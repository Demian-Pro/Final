/** Utilidades de interfaz. Todo el texto se inserta como nodo de texto (sin riesgo de inyección). */
export function h(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (clave.startsWith('on')) el.addEventListener(clave.slice(2), valor);
    else el.setAttribute(clave, valor === true ? '' : valor);
  }
  el.append(...hijos.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}

export function aviso(mensaje, esError = false) {
  const nodo = h('div', { class: `aviso${esError ? ' aviso--error' : ''}`, role: esError ? 'alert' : 'status' }, mensaje);
  const dialogo = document.getElementById('dialogo');
  const caja = document.getElementById('avisos');
  // Un diálogo modal tapa todo: el aviso debe vivir dentro de él para verse
  (dialogo.open ? dialogo : document.body).append(caja);
  caja.append(nodo);
  setTimeout(() => nodo.remove(), 4500);
}

export function abrirDialogo(titulo, ...contenido) {
  const d = document.getElementById('dialogo');
  document.body.append(document.getElementById('avisos'));
  d.replaceChildren(
    h('div', { class: 'dialogo__cabecera' },
      h('h2', {}, titulo),
      h('button', { type: 'button', class: 'boton boton--sec boton--chico', onclick: cerrarDialogo }, 'Cerrar')),
    ...contenido.filter(Boolean),
  );
  if (!d.open) d.showModal();
}

export function cerrarDialogo() {
  const d = document.getElementById('dialogo');
  document.body.append(document.getElementById('avisos'));
  if (d.open) d.close();
}

let contador = 0;

/** Genera un campo con etiqueta y espacio para su error. */
export function campo({ nombre, etiqueta, tipo = 'text', opciones, valor = '', ancho = false, ayuda, ...resto }) {
  const id = `c${++contador}`;
  let control;
  if (tipo === 'select') {
    control = h('select', { id, name: nombre, ...resto });
    llenarOpciones(control, opciones, valor);
  } else if (tipo === 'textarea') {
    control = h('textarea', { id, name: nombre, ...resto }, String(valor));
  } else {
    control = h('input', { id, name: nombre, type: tipo, value: valor, ...resto });
  }
  return h('div', { class: ancho ? 'rejilla__ancho' : null },
    h('label', { for: id }, etiqueta),
    control,
    ayuda ? h('p', { class: 'suave' }, ayuda) : null,
    h('p', { class: 'error', 'data-error': nombre }));
}

/** opciones: [[valor, texto], ...]. Conserva la selección si sigue existiendo. */
export function llenarOpciones(select, opciones, seleccion = select.value) {
  select.replaceChildren(...opciones.map(([v, t]) => h('option', { value: v }, t)));
  if (opciones.some(([v]) => String(v) === String(seleccion))) select.value = seleccion;
}

function mensajeDe(control) {
  const v = control.validity;
  if (v.valueMissing || (control.required && !control.value.trim())) return 'Este campo es obligatorio.';
  if (v.patternMismatch) return control.title || 'Formato no válido.';
  if (v.tooShort || (control.minLength > 0 && control.value.trim().length < control.minLength)) {
    return `Escribe al menos ${control.minLength} caracteres.`;
  }
  return v.valid ? '' : control.validationMessage;
}

function marcarErrores(form, errores) {
  let primero = null;
  for (const control of form.querySelectorAll('input[name], select[name], textarea[name]')) {
    const texto = errores[control.name] ?? '';
    const hueco = form.querySelector(`[data-error="${control.name}"]`);
    if (hueco) hueco.textContent = texto;
    control.setAttribute('aria-invalid', texto ? 'true' : 'false');
    if (texto && !primero) primero = control;
  }
  primero?.focus();
  return primero !== null;
}

/**
 * Formulario con validación en el navegador, errores del servidor y bloqueo de doble envío.
 * enviar(datos, form) debe lanzar ApiError si algo falla.
 */
export function formulario({ campos, boton, enviar, clase = 'rejilla rejilla--2' }) {
  const enviarBtn = h('button', { type: 'submit', class: 'boton' }, boton);
  const form = h('form', { class: clase, novalidate: true }, ...campos, h('div', { class: 'rejilla__ancho acciones' }, enviarBtn));
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const errores = {};
    for (const control of form.querySelectorAll('input[name], select[name], textarea[name]')) {
      if (control.type === 'checkbox' || control.type === 'file') continue;
      const m = mensajeDe(control);
      if (m) errores[control.name] = m;
    }
    if (marcarErrores(form, errores)) return;
    enviarBtn.disabled = true;
    try {
      await enviar(Object.fromEntries(new FormData(form)), form);
    } catch (error) {
      marcarErrores(form, error.campos ?? {});
      aviso(error.campos && Object.keys(error.campos).length ? 'Revisa los campos marcados.' : error.message, true);
    } finally {
      enviarBtn.disabled = false;
    }
  });
  return form;
}

/** Tabla que en móvil se convierte en tarjetas. */
export function tabla(columnas, filas) {
  if (!filas.length) return h('p', { class: 'vacio' }, 'No hay registros.');
  return h('table', { class: 'tabla' },
    h('thead', {}, h('tr', {}, columnas.map(([t]) => h('th', {}, t)))),
    h('tbody', {}, filas.map((f) => h('tr', {}, columnas.map(([t, fn]) => h('td', { 'data-label': t }, h('div', {}, fn(f))))))));
}

export const fecha = (texto) => (texto
  ? new Date(texto.replace(' ', 'T')).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })
  : '—');

export const confirmar = (mensaje) => window.confirm(mensaje);
