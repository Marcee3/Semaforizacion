import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Permite mostrar notificaciones cuando la app está abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registrarNotificaciones() {
  console.log('Iniciando registro de notificaciones');

  // Las notificaciones push se registrarán únicamente en Android.
  if (Platform.OS !== 'android') {
    console.log('El registro de notificaciones push solo está habilitado en Android.');
    return null;
  }

  // Comprobamos que se esté utilizando un dispositivo físico.
  if (!Device.isDevice) {
    console.log('Necesitas un dispositivo físico.');
    return null;
  }

  // Configuramos el canal de notificaciones de Android.
  await Notifications.setNotificationChannelAsync('default', {
    name: 'Notificaciones',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
  });

  // Consultamos los permisos actuales.
  const { status: estadoInicial } =
    await Notifications.getPermissionsAsync();

  let estado = estadoInicial;

  // Si no tenemos permiso, lo solicitamos.
  if (estado !== 'granted') {
    const respuesta =
      await Notifications.requestPermissionsAsync();
    estado = respuesta.status;
  }

  if (estado !== 'granted') {
    console.log('No se concedió permiso para notificaciones.');
    return null;
  }

  // Obtenemos el ID del proyecto de Expo.
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    console.log('No se encontró el ID del proyecto de Expo.');
    return null;
  }

  // Solicitamos el token para recibir notificaciones push.
  const token = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  console.log('Token de Expo:', token.data);

  return token.data;
}
