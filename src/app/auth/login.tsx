import { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { iniciarSesion } from '../../services/auth';

import { registrarNotificaciones } from '../../services/notificaciones';
import { solicitudAPI } from '../../services/api';

export default function LoginScreen() {
  
  // Estados para guardar los datos del formulario
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');

  // Estados para mensajes y carga
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const [redirigir, setRedirigir] = useState(false);

  // Redirigir al dashboard después de mostrar el mensaje.
  useEffect(() => {
    if (!redirigir) return;

    const temporizador = setTimeout(() => {
      router.replace('/pages/dashboard');
    }, 2000);

    return () => clearTimeout(temporizador);
  }, [redirigir]);

  // Validar los datos e iniciar sesión con el backend.
  async function handleSubmit() {
    setError('');
    setMensaje('');
    setRedirigir(false);

    if (!correo.trim() || !contrasena) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(correo.trim())) {
      setError('Escribe un correo electrónico válido.');
      return;
    }

    if (cargando) return;

    setCargando(true);

    try {
      // Iniciar sesión y guardar el JWT.
      const usuario = await iniciarSesion(correo, contrasena);

      console.log('Usuario autenticado:', usuario);

      // Registrar el dispositivo para recibir notificaciones.
      try {
        // Obtener el token de Expo.
        const expoPushToken = await registrarNotificaciones();

        // Si se obtuvo el token, enviarlo al backend.
        if (expoPushToken) {
          const resultado = await solicitudAPI(
            '/api/usuarios/dispositivo-token',
            {
              method: 'POST',
              body: JSON.stringify({
                expoPushToken
              })
            }
          );

          console.log(resultado.mensaje);
        }

      } catch (error) {
        // Un error en las notificaciones no debe impedir el inicio de sesión.
        console.error(
          'No se pudo registrar el dispositivo:',
          error
        );
      }

      // Mostrar mensaje de bienvenida.
      setMensaje('¡Inicio de sesión correcto! Bienvenida.');
      setRedirigir(true);

    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('Ocurrió un error al iniciar sesión.');
      }
    } finally {
      setCargando(false);
    }
  }


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        {/* Regresar a la pantalla principal */}
        <Pressable onPress={() => router.replace('/')} style={styles.backButton}>
          <Text style={styles.backText}>← Volver al inicio</Text>
        </Pressable>

        {/* Encabezado */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>📊</Text>
        </View>

        <Text style={styles.title}>¡Bienvenida!</Text>

        <Text style={styles.subtitle}> Inicia sesión para consultar tus metas y resultados.</Text>

        {/* Campo de correo */}
        <View style={styles.field}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput style={styles.input} value={correo} onChangeText={setCorreo} placeholder="ejemplo@correo.com"
            placeholderTextColor="#93877B" keyboardType="email-address" autoCapitalize="none" autoCorrect={false}/>
        </View>

        {/* Campo de contraseña */}
        <View style={styles.field}>
          <Text style={styles.label}>Contraseña</Text>
          <TextInput style={styles.input} value={contrasena} onChangeText={setContrasena} placeholder="Escribe tu contraseña"
            placeholderTextColor="#93877B" secureTextEntry autoCapitalize="none" autoCorrect={false}/>
        </View>

        {/* Mensajes de validación */}
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : null}

        {mensaje ? (
          <Text style={styles.success}>{mensaje}</Text>
        ) : null}

        {/* Botón de inicio de sesión */}
        <Pressable
          style={[styles.button, cargando && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={cargando}
        >
          <Text style={styles.buttonText}>
            {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </Text>
        </Pressable>

        {/* Enlace al registro */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>
            ¿Aún no tienes cuenta?{' '}
          </Text>

          <Pressable onPress={() => router.push('/auth/register')}>
            <Text style={styles.registerLink}> Crear cuenta </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
    justifyContent: 'center',
    padding: 20,
  },

  card: {
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E8D7C9',
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 24,
  },

  backText: {
    color: '#73533D',
    fontSize: 14,
  },

  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E8D7C9',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 18,
  },

  icon: {
    fontSize: 32,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#73533D',
    textAlign: 'center',
    marginBottom: 8,
  },

  subtitle: {
    color: '#6B625B',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 28,
  },

  field: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#49392D',
    marginBottom: 7,
  },

  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D9C8B8',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15,
    color: '#332820',
    backgroundColor: '#FFFEFC',
  },

  error: {
    color: '#B42318',
    backgroundColor: '#FDECEA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 14,
    fontSize: 14,
  },

  success: {
    color: '#216E39',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 14,
    fontSize: 14,
  },

  button: {
    backgroundColor: '#C9A66B',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 22,
  },

  registerText: {
    color: '#6B625B',
    fontSize: 14,
  },

  registerLink: {
    color: '#73533D',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
