/** Etiquetas que se muestran para los valores guardados en la base. */
export const ESTADOS = { disponible: 'Disponible', en_uso: 'En uso', falla_menor: 'Falla menor', fuera_servicio: 'Fuera de servicio' };
export const CATEGORIAS = { hardware: 'Hardware', software: 'Software', red: 'Red / Internet', periferico: 'Periférico', otro: 'Otro' };
export const PRIORIDADES = {
  baja: 'Baja (se puede usar)', media: 'Media (se puede usar)',
  alta: 'Alta (no se puede usar)', critica: 'Crítica (no se puede usar)',
};
export const ESTATUS = { abierto: 'Abierto', en_revision: 'En revisión', resuelto: 'Resuelto' };
export const TIPOS_SOFTWARE = { ide: 'IDE', base_datos: 'Base de datos', compilador: 'Compilador', otro: 'Otro' };
export const COLOR_ESTATUS = { abierto: 'estado-fuera_servicio', en_revision: 'estado-falla_menor', resuelto: 'estado-disponible' };
