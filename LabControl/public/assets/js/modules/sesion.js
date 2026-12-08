/** Inicio de sesión del personal. */
import { post } from '../api.js';
import { estado } from '../estado.js';
import { abrirDialogo, cerrarDialogo, formulario, campo, aviso } from '../ui.js';

export function abrirLogin(alEntrar) {
  abrirDialogo('Acceso de encargado / administrador', formulario({
    clase: 'rejilla',
    boton: 'Entrar',
    campos: [
      campo({ nombre: 'usuario', etiqueta: 'Usuario', required: true, autocomplete: 'username' }),
      campo({ nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', required: true, autocomplete: 'current-password' }),
    ],
    enviar: async (datos) => {
      estado.usuario = (await post('login', datos)).usuario;
      cerrarDialogo();
      aviso(`Bienvenido, ${estado.usuario.nombre}.`);
      await alEntrar();
    },
  }));
}
