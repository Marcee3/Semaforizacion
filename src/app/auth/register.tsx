import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegistroScreen() {
  // Datos del formulario
  const [nombre, setNombre] = useState('');
  const [apellidop, setApellidop] = useState('');
  const [apellidom, setApellidom] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');

  const [avisoLeido, setAvisoLeido] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Mensajes del formulario
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  
async function handleSubmit() {
  setError('');
  setMensaje('');

  // Comprobar que se haya aceptado el aviso de privacidad.
  if (!avisoLeido) {
    setError(
      'Debes leer y confirmar el aviso de privacidad antes de crear tu cuenta.'
    );
    return;
  }

  // Validar que todos los campos estén completos.
  if (
    !nombre.trim() ||
    !apellidop.trim() ||
    !apellidom.trim() ||
    !telefono.trim() ||
    !correo.trim() ||
    !contrasena ||
    !confirmarContrasena
  ) {
    setError('Completa todos los campos.');
    return;
  }

  // Validar el formato del correo.
  const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formatoCorreo.test(correo.trim())) {
    setError('Escribe un correo electrónico válido.');
    return;
  }

  // Validar la longitud de la contraseña.
  if (contrasena.length < 8) {
    setError('La contraseña debe tener al menos 8 caracteres.');
    return;
  }

  // Comprobar que ambas contraseñas coincidan.
  if (contrasena !== confirmarContrasena) {
    setError('Las contraseñas no coinciden.');
    return;
  }

  // Evitar envíos repetidos.
  if (cargando) return;

  setCargando(true);

  try {
    // Dirección del backend configurada en el .env de Expo.
    const API_URL = process.env.EXPO_PUBLIC_API_URL;

    if (!API_URL) {
      throw new Error('No se ha configurado la dirección de la API.');
    }

    // Enviar los datos del formulario a Express.
    const respuesta = await fetch(
      `${API_URL}/api/usuarios/registro`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          apellidop: apellidop.trim(),
          apellidom: apellidom.trim(),
          telefono: telefono.trim(),
          correo: correo.trim().toLowerCase(),
          contrasena,
        }),
      }
    );

    // Leer la respuesta del backend.
    const resultado = await respuesta.json();

    // Mostrar los errores enviados por Express.
    if (!respuesta.ok) {
      throw new Error(
        resultado.mensaje || 'No se pudo crear la cuenta.'
      );
    }

    // El usuario ya se guardó en PostgreSQL.
    setMensaje(
      '¡Cuenta creada correctamente! Ya puedes iniciar sesión.'
    );

    // Limpiar los campos después del registro exitoso.
    setNombre('');
    setApellidop('');
    setApellidom('');
    setTelefono('');
    setCorreo('');
    setContrasena('');
    setConfirmarContrasena('');
    setAvisoLeido(false);

  } catch (error) {
    // Mostrar errores de validación del servidor o de conexión.
    if (error instanceof Error) {
      setError(error.message);
    } else {
      setError('Ocurrió un error al crear la cuenta.');
    }
  } finally {
    // Permitir un nuevo intento.
    setCargando(false);
  }
}


  // Campo reutilizable para evitar repetir tanto código visual
  function campo(
    etiqueta: string,
    valor: string,
    actualizar: (texto: string) => void,
    opciones: {
      placeholder: string;
      secure?: boolean;
      keyboard?: 'default' | 'email-address' | 'phone-pad';
      autoCapitalize?: 'none' | 'sentences' | 'words';
    }
  ) {
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{etiqueta}</Text>

        <TextInput style={styles.input} value={valor} onChangeText={actualizar} placeholder={opciones.placeholder}
          placeholderTextColor="#93877B" secureTextEntry={opciones.secure ?? false} keyboardType={opciones.keyboard ?? 'default'}
          autoCapitalize={opciones.autoCapitalize ?? 'words'} autoCorrect={false}/>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Pressable onPress={() => router.replace('/')} style={styles.backButton}>
            <Text style={styles.backText}>← Volver al inicio</Text>
          </Pressable>

          <Text style={styles.title}>Crear cuenta</Text>

          <Text style={styles.subtitle}>
            Completa tus datos para registrarte como vendedora.
          </Text>

          {campo(
            'Nombre',
            nombre,
            setNombre,
            { placeholder: 'Escribe tu nombre' }
          )}

          {campo(
            'Apellido paterno',
            apellidop,
            setApellidop,
            { placeholder: 'Escribe tu apellido paterno' }
          )}

          {campo(
            'Apellido materno',
            apellidom,
            setApellidom,
            { placeholder: 'Escribe tu apellido materno' }
          )}

          {campo(
            'Teléfono',
            telefono,
            setTelefono,
            {
              placeholder: 'Escribe tu teléfono',
              keyboard: 'phone-pad',
              autoCapitalize: 'none',
            }
          )}

          {campo(
            'Correo electrónico',
            correo,
            setCorreo,
            {
              placeholder: 'ejemplo@correo.com',
              keyboard: 'email-address',
              autoCapitalize: 'none',
            }
          )}

          {campo(
            'Contraseña',
            contrasena,
            setContrasena,
            {
              placeholder: 'Mínimo 8 caracteres',
              secure: true,
              autoCapitalize: 'none',
            }
          )}

          {campo(
            'Confirmar contraseña',
            confirmarContrasena,
            setConfirmarContrasena,
            {
              placeholder: 'Escribe nuevamente tu contraseña',
              secure: true,
              autoCapitalize: 'none',
            }
          )}

          {error ? (
            <Text style={styles.error}>
              {error}
            </Text>
          ) : null}

          {mensaje ? (
            <Text style={styles.success}>
              {mensaje}
            </Text>
          ) : null}

          {/* Aviso de privacidad*/}
          <Pressable onPress={() => router.push('/auth/avisoPrivacidad')} style={styles.avisoLink}>
            <Text style={styles.avisoLinkText}>Aviso de privacidad</Text>
          </Pressable>
          <Pressable style={styles.checkboxContainer} onPress={() =>{
            setAvisoLeido(!avisoLeido);
            setError('');
            setMensaje('');
          }}
          accessibilityRole='checkbox'
          accessibilityState={{checked: avisoLeido}}
          >
            <View style={[
    styles.checkbox,
    avisoLeido && styles.checkboxChecked
  ]}>
    {avisoLeido && (
      <Text style={styles.checkmark}>✓</Text>
    )}
  </View>

  <Text style={styles.checkboxText}>
    He leído el aviso de privacidad.
  </Text>
          </Pressable>

          <Pressable
            style={[styles.button, cargando && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={cargando}
          >
            <Text style={styles.buttonText}>
              {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
            </Text>
          </Pressable>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>

            <Pressable onPress={() => router.push('/auth/login')}>
              <Text style={styles.loginLink}>Inicia sesión</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    marginVertical: 12,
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#73533D',
    marginBottom: 8,
  },
  subtitle: {
    color: '#6B625B',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 24,
  },
  field: {
    marginBottom: 16,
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
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 22,
  },
  loginText: {
    color: '#6B625B',
    fontSize: 14,
  },
  loginLink: {
    color: '#73533D',
    fontWeight: 'bold',
    fontSize: 14,
  },
  
avisoLink: {
  marginTop: 8,
  marginBottom: 14,
  alignSelf: 'flex-start',
},

avisoLinkText: {
  color: '#73533D',
  fontSize: 14,
  fontWeight: 'bold',
  textDecorationLine: 'underline',
},

checkboxContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 18,
  gap: 10,
},

checkbox: {
  width: 22,
  height: 22,
  borderWidth: 1.5,
  borderColor: '#C9A66B',
  borderRadius: 5,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#FFFFFF',
},

checkboxChecked: {
  backgroundColor: '#C9A66B',
},

checkmark: {
  color: '#FFFFFF',
  fontSize: 16,
  fontWeight: 'bold',
},

checkboxText: {
  flex: 1,
  color: '#49392D',
  fontSize: 14,
},

});
