/** Formularios compartidos entre el mapa y las vistas dedicadas. */
import { post } from '../api.js';
import { estado } from '../estado.js';
import { formulario, campo, aviso, llenarOpciones } from '../ui.js';
import { CATEGORIAS, PRIORIDADES, ESTADOS } from '../constantes.js';

const MATRICULA = { pattern: '\\s*[A-Za-z0-9]{4,15}\\s*', title: 'De 4 a 15 letras o números, sin espacios.', maxlength: 15, autocapitalize: 'characters' };
const PERSONA = { minlength: 3, maxlength: 100 };

export const opcionesLibres = () => [
  ['', 'Selecciona un equipo…'],
  ...estado.equipos
    .filter((e) => e.estado === 'disponible' || e.estado === 'falla_menor')
    .map((e) => [e.id, `${e.codigo} — ${ESTADOS[e.estado]}`]),
];
export const opcionesTodos = () => [['', 'Selecciona un equipo…'], ...estado.equipos.map((e) => [e.id, `${e.codigo} — ${e.sala}`])];

export function refrescarSelect(form, opciones) {
  const select = form.querySelector('[name="equipo_id"]');
  // No se reconstruye mientras la persona lo está usando
  if (document.activeElement !== select) llenarOpciones(select, opciones);
}

export function formCheckin(equipoId, alTerminar) {
  return formulario({
    boton: 'Registrar entrada',
    campos: [
      campo({ nombre: 'equipo_id', etiqueta: 'Equipo', tipo: 'select', opciones: opcionesLibres(), valor: equipoId ?? '', required: true, ancho: true }),
      campo({ nombre: 'matricula', etiqueta: 'Matrícula', required: true, ...MATRICULA }),
      campo({ nombre: 'alumno', etiqueta: 'Nombre del alumno', required: true, ...PERSONA }),
      campo({ nombre: 'grupo', etiqueta: 'Grupo', required: true, maxlength: 15, pattern: '\\s*[A-Za-z0-9\\-]{1,15}\\s*', title: 'Ejemplo: 5A o ISC-501.' }),
      campo({ nombre: 'docente', etiqueta: 'Docente', required: true, ...PERSONA }),
      campo({ nombre: 'asignatura', etiqueta: 'Asignatura', required: true, minlength: 3, maxlength: 80, ancho: true }),
    ],
    enviar: async (datos, form) => {
      aviso((await post('checkin', datos)).mensaje);
      form.reset();
      await alTerminar();
    },
  });
}

export function formCheckout(alTerminar) {
  return formulario({
    clase: 'rejilla',
    boton: 'Registrar salida',
    campos: [campo({ nombre: 'matricula', etiqueta: 'Tu matrícula', required: true, ...MATRICULA })],
    enviar: async (datos, form) => {
      aviso((await post('checkout', datos)).mensaje);
      form.reset();
      await alTerminar();
    },
  });
}

export function formReporte(equipoId, alTerminar) {
  const vacio = [['', 'Selecciona…']];
  return formulario({
    boton: 'Enviar reporte',
    campos: [
      campo({ nombre: 'equipo_id', etiqueta: 'Equipo', tipo: 'select', opciones: opcionesTodos(), valor: equipoId ?? '', required: true, ancho: true }),
      campo({ nombre: 'reporta_tipo', etiqueta: 'Soy', tipo: 'select', opciones: [['alumno', 'Alumno'], ['docente', 'Docente']] }),
      campo({ nombre: 'reporta_id', etiqueta: 'Matrícula o núm. de empleado', required: true, ...MATRICULA }),
      campo({ nombre: 'reporta_nombre', etiqueta: 'Tu nombre', required: true, ...PERSONA, ancho: true }),
      campo({ nombre: 'categoria', etiqueta: 'Categoría', tipo: 'select', opciones: [...vacio, ...Object.entries(CATEGORIAS)], required: true }),
      campo({ nombre: 'prioridad', etiqueta: 'Prioridad', tipo: 'select', opciones: [...vacio, ...Object.entries(PRIORIDADES)], required: true }),
      campo({ nombre: 'descripcion', etiqueta: 'Describe la falla', tipo: 'textarea', required: true, minlength: 10, maxlength: 500, ancho: true }),
    ],
    enviar: async (datos, form) => {
      aviso((await post('tickets/crear', datos)).mensaje);
      form.reset();
      await alTerminar();
    },
  });
}
