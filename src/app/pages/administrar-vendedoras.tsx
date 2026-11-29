import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet} from 'react-native';
import { router } from 'expo-router';
import { solicitudAPI } from '../../services/api';

export default function AdministrarVendedoras() {

  const [vendedoras, setVendedoras] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState<number | null>(null);

  const [confirmacion, setConfirmacion] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  // Consultar todas las vendedoras
  async function cargarVendedoras() {
    try {
      setCargando(true);
      setError('');

      const respuesta = await solicitudAPI(
        '/api/usuarios/vendedoras/todas'
      );

      setVendedoras(respuesta.vendedoras || []);

    } catch (error: any) {
      setError(error.message || 'No se pudieron cargar las vendedoras.');
    } finally {
      setCargando(false);
    }
  }

  // Cargar información al abrir la pantalla
  useEffect(() => {
    cargarVendedoras();
  }, []);

  // Solicitar confirmación antes de desactivar
  function solicitarCambio(vendedora: any) {
    setMensaje('');
    setError('');

    if (vendedora.estado) {
      setConfirmacion(vendedora.id_usuario);
    } else {
      // Si está inactiva, se puede activar directamente
      cambiarEstado(vendedora.id_usuario, true);
    }
  }

  // Activar o desactivar una vendedora
  async function cambiarEstado(idUsuario: number, nuevoEstado: boolean) {
    try {
      setActualizando(idUsuario);
      setConfirmacion(null);
      setMensaje('');
      setError('');

      const respuesta = await solicitudAPI(
        `/api/usuarios/vendedoras/${idUsuario}/estado`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            estado: nuevoEstado
          })
        }
      );

      // Actualizar la vendedora modificada en la lista
      setVendedoras((anterior) =>
        anterior.map((vendedora) =>
          vendedora.id_usuario === idUsuario
            ? respuesta.vendedora
            : vendedora
        )
      );

      setMensaje(respuesta.mensaje);

    } catch (error: any) {
      setError(error.message || 'No se pudo modificar el estado.');
    } finally {
      setActualizando(null);
    }
  }

  // Mostrar mientras se cargan los datos
  if (cargando) {
    return (
      <View style={styles.cargando}>
        <Text style={styles.mensaje}>
          Cargando vendedoras...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.contenedor}>
      <View style={styles.contenido}>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.regresar}>‹ Regresar</Text>
        </Pressable>

        <Text style={styles.titulo}>
          Administrar vendedoras
        </Text>

        <Text style={styles.descripcion}>
          Consulta y modifica el estado de las cuentas de las vendedoras.
        </Text>

        {/* Mensajes de resultado */}
        {mensaje !== '' && (
          <Text style={styles.mensajeExito}>
            {mensaje}
          </Text>
        )}

        {error !== '' && (
          <Text style={styles.mensajeError}>
            {error}
          </Text>
        )}

        {/* Botón para volver a consultar */}
        <Pressable
          style={styles.botonActualizar}
          onPress={cargarVendedoras}
          disabled={actualizando !== null}
        >
          <Text style={styles.textoBotonActualizar}>
            Actualizar lista
          </Text>
        </Pressable>

        <Text style={styles.subtitulo}>
          Lista de vendedoras
        </Text>

        {vendedoras.length === 0 ? (
          <Text style={styles.mensaje}>
            No hay vendedoras registradas.
          </Text>
        ) : (
          vendedoras.map((vendedora) => (
            <View
              key={vendedora.id_usuario}
              style={styles.tarjeta}
            >

              <Text style={styles.nombreVendedora}>
                {vendedora.nombre} {vendedora.apellidop} {vendedora.apellidom}
              </Text>

              {/* Estado actual */}
              <View
                style={[
                  styles.estado,
                  vendedora.estado
                    ? styles.estadoActivo
                    : styles.estadoInactivo
                ]}
              >
                <Text style={styles.textoEstado}>
                  {vendedora.estado ? 'Activa' : 'Inactiva'}
                </Text>
              </View>

              {/* Confirmación para desactivar */}
              {confirmacion === vendedora.id_usuario ? (
                <View style={styles.confirmacion}>
                  <Text style={styles.textoConfirmacion}>
                    ¿Deseas desactivar esta cuenta?
                  </Text>

                  <Text style={styles.textoAyuda}>
                    La vendedora ya no podrá iniciar sesión, pero sus
                    registros anteriores se conservarán.
                  </Text>

                  <View style={styles.botonesConfirmacion}>

                    <Pressable
                      style={styles.botonCancelar}
                      onPress={() => setConfirmacion(null)}
                    >
                      <Text style={styles.textoBotonCancelar}>
                        Cancelar
                      </Text>
                    </Pressable>

                    <Pressable
                      style={styles.botonDesactivar}
                      onPress={() =>
                        cambiarEstado(vendedora.id_usuario, false)
                      }
                    >
                      <Text style={styles.textoBoton}>
                        Confirmar
                      </Text>
                    </Pressable>

                  </View>
                </View>
              ) : (
                <Pressable
                  style={[
                    styles.botonEstado,
                    vendedora.estado
                      ? styles.botonDesactivar
                      : styles.botonActivar,
                    actualizando === vendedora.id_usuario &&
                      styles.deshabilitado
                  ]}
                  onPress={() => solicitarCambio(vendedora)}
                  disabled={actualizando !== null}
                >
                  <Text style={styles.textoBoton}>
                    {actualizando === vendedora.id_usuario
                      ? 'Actualizando...'
                      : vendedora.estado
                        ? 'Desactivar cuenta'
                        : 'Activar cuenta'}
                  </Text>
                </Pressable>
              )}

            </View>
          ))
        )}

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#FAF7F2'
  },
  contenido: {
    padding: 20,
    paddingBottom: 40
  },
  cargando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAF7F2'
  },
  regresar: {
    color: '#73533D',
    fontSize: 16,
    marginBottom: 20
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#73533D',
    marginBottom: 8
  },
  descripcion: {
    color: '#777',
    fontSize: 15,
    marginBottom: 20
  },
  subtitulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#73533D',
    marginTop: 15,
    marginBottom: 12
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8D7C9',
    borderRadius: 13,
    padding: 17,
    marginBottom: 15
  },
  nombreVendedora: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#73533D',
    marginBottom: 12
  },
  estado: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 15
  },
  estadoActivo: {
    backgroundColor: '#DCEBDD'
  },
  estadoInactivo: {
    backgroundColor: '#F7EEDB'
  },
  textoEstado: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#73533D'
  },
  botonEstado: {
    padding: 13,
    borderRadius: 9,
    alignItems: 'center'
  },
  botonDesactivar: {
    backgroundColor: '#9B5B52'
  },
  botonActivar: {
    backgroundColor: '#73533D'
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  botonActualizar: {
    backgroundColor: '#E8D7C9',
    padding: 12,
    borderRadius: 9,
    alignItems: 'center'
  },
  textoBotonActualizar: {
    color: '#73533D',
    fontWeight: 'bold'
  },
  confirmacion: {
    backgroundColor: '#F7EEDB',
    padding: 12,
    borderRadius: 9,
    marginTop: 5
  },
  textoConfirmacion: {
    color: '#73533D',
    fontWeight: 'bold',
    marginBottom: 6
  },
  textoAyuda: {
    color: '#777',
    fontSize: 13,
    marginBottom: 12
  },
  botonesConfirmacion: {
    flexDirection: 'row',
    gap: 10
  },
  botonCancelar: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8D7C9',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center'
  },
  textoBotonCancelar: {
    color: '#73533D',
    fontWeight: 'bold'
  },
  deshabilitado: {
    opacity: 0.5
  },
  mensaje: {
    color: '#777',
    textAlign: 'center',
    marginTop: 15
  },
  mensajeExito: {
    color: '#397347',
    backgroundColor: '#DCEBDD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12
  },
  mensajeError: {
    color: '#9B3939',
    backgroundColor: '#F8DEDE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12
  }
});
