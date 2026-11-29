import { obtenerToken } from './auth';

// Dirección del backend
const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Función para realizar solicitudes autenticadas
export async function solicitudAPI(ruta, opciones = {}) {

  // Obtener el JWT guardado al iniciar sesión
  const token = await obtenerToken();

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,

    headers: {
      'Content-Type': 'application/json',
      ...opciones.headers,

      // Enviar el token para comprobar la sesión
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  // Convertir la respuesta del servidor a JSON
  const resultado = await respuesta.json();

  // Comprobar si ocurrió algún error
  if (!respuesta.ok) {
    throw new Error(
      resultado.mensaje || 'Error al comunicarse con el servidor.'
    );
  }

  return resultado;
}
