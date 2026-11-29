import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { solicitudAPI } from '../../services/api';

// Nombres de los meses
const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril',
  'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function Periodos() {
  const [periodos, setPeriodos] = useState<any[]>([]);
  const [mes, setMes] = useState(String(new Date().getMonth() + 1));
  const [anio, setAnio] = useState(String(new Date().getFullYear()));

  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Consultar los periodos registrados
  async function cargarPeriodos() {
    try {
      setCargando(true);

      const respuesta = await solicitudAPI('/api/periodos');

      // Admitir las estructuras habituales de respuesta
      const lista = Array.isArray(respuesta)
        ? respuesta
        : respuesta.periodos || respuesta.data || [];

      setPeriodos(lista);

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarPeriodos();
  }, []);

  // Crear un nuevo periodo
  async function crearPeriodo() {
    const numeroMes = Number(mes);
    const numeroAnio = Number(anio);

    if (
      !Number.isInteger(numeroMes) ||
      numeroMes < 1 ||
      numeroMes > 12 ||
      !Number.isInteger(numeroAnio) ||
      numeroAnio < 2026
    ) {
      Alert.alert('Datos incorrectos', 'Ingresa un mes entre 1 y 12 y un año válido.');
      return;
    }

    try {
      setProcesando(true);

      await solicitudAPI('/api/periodos', {
        method: 'POST',
        body: JSON.stringify({
          mes: numeroMes,
          anio: numeroAnio
        })
      });

      Alert.alert('Éxito', 'El periodo se creó correctamente.');
      await cargarPeriodos();

    } catch (error: any) {
      Alert.alert('No se pudo crear', error.message);
    } finally {
      setProcesando(false);
    }
  }

  // Iniciar un periodo
    async function iniciarPeriodo(id: number) {
      try {
        setProcesando(true);
        setMensaje('');

        console.log('Intentando iniciar periodo:', id);

        const respuesta = await solicitudAPI(
          `/api/periodos/${id}/iniciar`,
          {
            method: 'PATCH'
          }
        );

        console.log('Respuesta al iniciar periodo:', respuesta);

        setMensaje('¡El periodo se inició correctamente!');

        await cargarPeriodos();

      } catch (error: any) {
        console.error('Error al iniciar periodo:', error);

        setMensaje(
          error.message || 'No se pudo iniciar el periodo.'
        );

      } finally {
        setProcesando(false);
      }
    }


  // Cerrar un periodo

async function cerrarPeriodo(id: number) {
  try {
    setProcesando(true);
    setMensaje('');

    console.log('Intentando cerrar periodo:', id);

    const respuesta = await solicitudAPI(
      `/api/periodos/${id}/cerrar`,
      {
        method: 'PATCH'
      }
    );

    console.log('Respuesta al cerrar periodo:', respuesta);

    setMensaje('¡El periodo se cerró correctamente!');

    await cargarPeriodos();

  } catch (error: any) {
    console.error('Error al cerrar periodo:', error);

    setMensaje(
      error.message || 'No se pudo cerrar el periodo.'
    );

  } finally {
    setProcesando(false);
  }
}


  // Mostrar el nombre del mes
  function obtenerNombreMes(numero: number) {
    return meses[numero - 1] || 'Mes desconocido';
  }

  // Color según el estado
  function obtenerColor(estado: string) {
    if (estado === 'activo') return '#DCEBDD';
    if (estado === 'cerrado') return '#E8D7C9';
    return '#F7EEDB';
  }

  return (
    <ScrollView style={styles.contenedor}>
      <View style={styles.contenido}>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.regresar}>‹ Regresar</Text>
        </Pressable>

        <Text style={styles.titulo}>Administración de periodos</Text>

        <Text style={styles.descripcion}>
          Crea y administra los periodos mensuales de desempeño.
        </Text>

        {mensaje !== '' && (
        <View style={styles.mensajeResultado}>
          <Text style={styles.textoMensaje}>
            {mensaje}
          </Text>
        </View>
      )}

        {/* Formulario para crear un periodo */}
        <View style={styles.tarjeta}>
          <Text style={styles.subtitulo}>Crear nuevo periodo</Text>

          <Text style={styles.etiqueta}>Mes (1 al 12)</Text>
          <TextInput
            style={styles.input}
            value={mes}
            onChangeText={setMes}
            keyboardType="numeric"
            placeholder="Ej. 12"
            maxLength={2}
          />

          <Text style={styles.etiqueta}>Año</Text>
          <TextInput
            style={styles.input}
            value={anio}
            onChangeText={setAnio}
            keyboardType="numeric"
            placeholder="Ej. 2026"
            maxLength={4}
          />

          <Pressable
            style={[styles.boton, procesando && styles.deshabilitado]}
            onPress={crearPeriodo}
            disabled={procesando}
          >
            <Text style={styles.textoBoton}>
              Crear periodo
            </Text>
          </Pressable>
        </View>

        {/* Lista de periodos */}
        <View style={styles.encabezadoLista}>
          <Text style={styles.subtitulo}>Periodos registrados</Text>

          <Pressable onPress={cargarPeriodos}>
            <Text style={styles.actualizar}>Actualizar</Text>
          </Pressable>
        </View>

        {cargando ? (
          <Text style={styles.mensaje}>Cargando periodos...</Text>
        ) : periodos.length === 0 ? (
          <Text style={styles.mensaje}>
            Todavía no hay periodos registrados.
          </Text>
        ) : (
          periodos.map((periodo) => (
            <View key={periodo.id_periodo} style={styles.tarjeta}>

              <View style={styles.fila}>
                <View>
                  <Text style={styles.nombrePeriodo}>
                    {obtenerNombreMes(periodo.mes)} {periodo.anio}
                  </Text>

                  <Text style={styles.detalle}>
                    Periodo #{periodo.id_periodo}
                  </Text>
                </View>

                <View
                  style={[
                    styles.estado,
                    { backgroundColor: obtenerColor(periodo.estado) }
                  ]}
                >
                  <Text style={styles.textoEstado}>
                    {periodo.estado}
                  </Text>
                </View>
              </View>

              {periodo.estado === 'configuracion' && (
                <Pressable
                  style={styles.boton}
                  onPress={() => iniciarPeriodo(periodo.id_periodo)}
                  disabled={procesando}
                >
                  <Text style={styles.textoBoton}>Iniciar periodo</Text>
                </Pressable>
              )}

              {periodo.estado === 'activo' && (
                <Pressable
                  style={styles.botonCerrar}
                  onPress={() => cerrarPeriodo(periodo.id_periodo)}
                  disabled={procesando}
                >
                  <Text style={styles.textoBoton}>Cerrar periodo</Text>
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
  regresar: {
    color: '#73533D',
    fontSize: 16,
    marginBottom: 20
  },
  titulo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#73533D',
    marginBottom: 8
  },
  descripcion: {
    fontSize: 15,
    color: '#777',
    marginBottom: 25
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8D7C9'
  },
  subtitulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#73533D',
    marginBottom: 15
  },
  etiqueta: {
    fontSize: 14,
    color: '#73533D',
    marginBottom: 6
  },
  input: {
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8D7C9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16
  },
  boton: {
    backgroundColor: '#C9A66B',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 10
  },
  botonCerrar: {
    backgroundColor: '#73533D',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 15
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15
  },
  deshabilitado: {
    opacity: 0.5
  },
  encabezadoLista: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15
  },
  actualizar: {
    color: '#A47C42',
    fontWeight: 'bold'
  },
  mensaje: {
    color: '#777',
    textAlign: 'center',
    marginTop: 20
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  nombrePeriodo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#73533D'
  },
  detalle: {
    fontSize: 13,
    color: '#888',
    marginTop: 5
  },
  estado: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20
  },
  textoEstado: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#73533D'
  },
  mensajeResultado: {
  backgroundColor: '#E8D7C9',
  padding: 12,
  borderRadius: 8,
  marginBottom: 15
},
textoMensaje: {
  color: '#73533D',
  fontSize: 14,
  fontWeight: 'bold'
}
});
