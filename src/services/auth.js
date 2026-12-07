import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Guardar el JWT de acuerdo con la plataforma.
export async function guardarToken(token) {
  if (Platform.OS === 'web') {
    sessionStorage.setItem('token', token);
    return;
  }

  await SecureStore.setItemAsync('token', token);
}

// Recuperar el JWT guardado.
export async function obtenerToken() {
  if (Platform.OS === 'web') {
    return sessionStorage.getItem('token');
  }

  return await SecureStore.getItemAsync('token');
}

// Eliminar el JWT al cerrar sesión.
export async function eliminarToken() {
  if (Platform.OS === 'web') {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    return;
  }

  await SecureStore.deleteItemAsync('token');
  await SecureStore.deleteItemAsync('usuario');
}

// Iniciar sesión utilizando el backend.
export async function iniciarSesion(correo, contrasena) {
  const API_URL = process.env.EXPO_PUBLIC_API_URL;
  console.log('DIRECCIÓN DE API:', API_URL);

  if (!API_URL) {
    throw new Error('No se ha configurado la dirección de la API.');
  }

  const respuesta = await fetch(
    `${API_URL}/api/usuarios/login`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        correo: correo.trim().toLowerCase(),
        contrasena,
      }),
    }
  );

  const resultado = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || 'No se pudo iniciar sesión.'
    );
  }

  // Guardamos el JWT y los datos del usuario.
  await guardarToken(resultado.token);
  await guardarUsuario(resultado.usuario);

  // Devolvemos los datos del usuario.
  return resultado.usuario;
}

// Guardar los datos del usuario.
export async function guardarUsuario(usuario) {
  const datos = JSON.stringify(usuario);

  if (Platform.OS === 'web') {
    sessionStorage.setItem('usuario', datos);
    return;
  }

  await SecureStore.setItemAsync('usuario', datos);
}

// Recuperar los datos del usuario.
export async function obtenerUsuario() {
  let datos;

  if (Platform.OS === 'web') {
    datos = sessionStorage.getItem('usuario');
  } else {
    datos = await SecureStore.getItemAsync('usuario');
  }

  return datos ? JSON.parse(datos) : null;
}