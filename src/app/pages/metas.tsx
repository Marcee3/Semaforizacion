import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { solicitudAPI } from '../../services/api';

export default function Metas() {

  const [periodos, setPeriodos] = useState<any[]>([]);
  const [vendedoras, setVendedoras] = useState<any[]>([]);
  const [metas, setMetas] = useState<any[]>([]);

  const [periodoSeleccionado, setPeriodoSeleccionado] = useState<any>(null);

  // Valores que se escriben en los campos
  const [valores, setValores] = useState<any>({});

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Consultar los periodos y las vendedoras activas
  async function cargarDatosIniciales() {
    try {
      setCargando(true);

      const respuestaPeriodos = await solicitudAPI('/api/periodos');
      const respuestaVendedoras = await solicitudAPI('/api/usuarios/vendedoras');

      const listaPeriodos = Array.isArray(respuestaPeriodos)
        ? respuestaPeriodos
        : respuestaPeriodos.periodos || respuestaPeriodos.data || [];

      const listaVendedoras = respuestaVendedoras.vendedoras || [];

      setPeriodos(listaPeriodos);
      setVendedoras(listaVendedoras);

      // Seleccionar automáticamente un periodo en configuración
      const periodoConfiguracion = listaPeriodos.find(
        (periodo: any) => periodo.estado === 'configuracion'
      );

      if (periodoConfiguracion) {
        setPeriodoSeleccionado(periodoConfiguracion);
      }

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setCargando(false);
    }
  }

  // Consultar las metas del periodo seleccionado
  async function cargarMetas(idPeriodo: number) {
    try {
      const respuesta = await solicitudAPI(
        `/api/metas-individuales/periodo/${idPeriodo}`
      );

      const listaMetas = Array.isArray(respuesta) ? respuesta : [];

      setMetas(listaMetas);

      // Preparar los campos de cada vendedora
      const nuevosValores: any = {};

      vendedoras.forEach((vendedora) => {
        const meta = listaMetas.find(
          (item: any) => item.id_usuario === vendedora.id_usuario
        );

        nuevosValores[vendedora.id_usuario] = {
          meta_ventas: meta ? String(meta.meta_ventas) : '',
          meta_prospectos: meta ? String(meta.meta_prospectos) : ''
        };
      });

      setValores(nuevosValores);

    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  }

  // Cargar información al abrir la pantalla
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  // Actualizar metas cuando se selecciona un periodo
  useEffect(() => {
    if (periodoSeleccionado && vendedoras.length > 0) {
      cargarMetas(periodoSeleccionado.id_periodo);
    }
  }, [periodoSeleccionado, vendedoras]);

  // Cambiar el valor de un campo
  function cambiarValor(
    idUsuario: number,
    campo: string,
    valor: string
  ) {
    setValores((anterior: any) => ({
      ...anterior,
      [idUsuario]: {
        ...anterior[idUsuario],
        [campo]: valor
      }
    }));
  }

  // Registrar o modificar una meta
  async function guardarMeta(vendedora: any) {
    if (!periodoSeleccionado) {
      Alert.alert('Atención', 'Selecciona un periodo.');
      return;
    }

    const datos = valores[vendedora.id_usuario];

    const metaVentas = Number(datos?.meta_ventas);
    const metaProspectos = Number(datos?.meta_prospectos);

    // Validar que los campos sean números enteros
    if (
      !datos?.meta_ventas.trim() ||
      !datos?.meta_prospectos.trim() ||
      !Number.isInteger(metaVentas) ||
      !Number.isInteger(metaProspectos) ||
      metaVentas <= 0 ||
      metaProspectos < 0
    ) {
      Alert.alert(
        'Datos incorrectos',
        'La meta de vestidos debe ser mayor a cero y la meta de prospectos no puede ser negativa.'
      );
      return;
    }

    // Buscar si la vendedora ya tiene una meta
    const metaExistente = metas.find(
      (meta) => meta.id_usuario === vendedora.id_usuario
    );

    try {
      setGuardando(true);

      if (metaExistente) {
        // Actualizar meta existente
        await solicitudAPI(
          `/api/metas-individuales/${metaExistente.id_meta_individual}`,
          {
            method: 'PUT',
            body: JSON.stringify({
              meta_ventas: metaVentas,
              meta_prospectos: metaProspectos
            })
          }
        );

        Alert.alert('Éxito', 'La meta se actualizó correctamente.');

      } else {
        // Registrar una meta nueva
        await solicitudAPI('/api/metas-individuales', {
          method: 'POST',
          body: JSON.stringify({
            id_periodo: periodoSeleccionado.id_periodo,
            id_usuario: vendedora.id_usuario,
            meta_ventas: metaVentas,
            meta_prospectos: metaProspectos
          })
        });

        Alert.alert('Éxito', 'La meta se asignó correctamente.');
      }

      // Consultar nuevamente las metas
      await cargarMetas(periodoSeleccionado.id_periodo);

    } catch (error: any) {
      Alert.alert('No se pudo guardar', error.message);
    } finally {
      setGuardando(false);
    }
  }

  // Obtener el nombre del periodo
  function nombreMes(numero: number) {
    const meses = [
      'Enero', 'Febrero', 'Marzo', 'Abril',
      'Mayo', 'Junio', 'Julio', 'Agosto',
      'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    return meses[numero - 1] || 'Mes desconocido';
  }

  // Mostrar mientras se cargan los datos
  if (cargando) {
    return (
      <View style={styles.cargando}>
        <Text style={styles.mensaje}>Cargando información...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.contenedor}>
      <View style={styles.contenido}>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.regresar}>‹ Regresar</Text>
        </Pressable>

        <Text style={styles.titulo}>Establecer metas</Text>

        <Text style={styles.descripcion}>
          Asigna las metas mensuales de vestidos y prospectos a cada vendedora.
        </Text>

        {/* Selección de periodo */}
        <Text style={styles.subtitulo}>Seleccionar periodo</Text>

        {periodos.length === 0 ? (
          <Text style={styles.mensaje}>
            No hay periodos registrados. Primero crea uno.
          </Text>
        ) : (
          <View style={styles.listaPeriodos}>
            {periodos.map((periodo) => (
              <Pressable
                key={periodo.id_periodo}
                style={[
                  styles.botonPeriodo,
                  periodoSeleccionado?.id_periodo === periodo.id_periodo &&
                    styles.periodoSeleccionado
                ]}
                onPress={() => setPeriodoSeleccionado(periodo)}
              >
                <Text
                  style={[
                    styles.textoPeriodo,
                    periodoSeleccionado?.id_periodo === periodo.id_periodo &&
                      styles.textoPeriodoSeleccionado
                  ]}
                >
                  {nombreMes(periodo.mes)} {periodo.anio}
                </Text>

                <Text style={styles.estadoPeriodo}>
                  {periodo.estado}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Información del periodo seleccionado */}
        {periodoSeleccionado && (
          <>
            <View style={styles.informacionPeriodo}>
              <Text style={styles.nombrePeriodo}>
                {nombreMes(periodoSeleccionado.mes)} {periodoSeleccionado.anio}
              </Text>

              <Text style={styles.estadoTexto}>
                Estado: {periodoSeleccionado.estado}
              </Text>
            </View>

            {periodoSeleccionado.estado !== 'configuracion' && (
              <Text style={styles.aviso}>
                Este periodo ya inició o está cerrado. No es posible modificar sus metas.
              </Text>
            )}

            {/* Lista de vendedoras */}
            <Text style={styles.subtitulo}>Metas por vendedora</Text>

            {vendedoras.length === 0 ? (
              <Text style={styles.mensaje}>
                No hay vendedoras activas registradas.
              </Text>
            ) : (
              vendedoras.map((vendedora) => {
                const metaExistente = metas.find(
                  (meta) => meta.id_usuario === vendedora.id_usuario
                );

                const datos = valores[vendedora.id_usuario] || {
                  meta_ventas: '',
                  meta_prospectos: ''
                };

                return (
                  <View
                    key={vendedora.id_usuario}
                    style={styles.tarjeta}
                  >
                    <Text style={styles.nombreVendedora}>
                      {vendedora.nombre} {vendedora.apellidop} {vendedora.apellidom}
                    </Text>

                    <View
                      style={[
                        styles.estadoMeta,
                        metaExistente
                          ? styles.metaAsignada
                          : styles.metaPendiente
                      ]}
                    >
                      <Text style={styles.textoEstadoMeta}>
                        {metaExistente ? 'Meta asignada' : 'Pendiente'}
                      </Text>
                    </View>

                    <Text style={styles.etiqueta}>
                      Meta total de vestidos
                    </Text>

                    <TextInput
                      style={styles.input}
                      value={datos.meta_ventas}
                      onChangeText={(valor) =>
                        cambiarValor(
                          vendedora.id_usuario,
                          'meta_ventas',
                          valor
                        )
                      }
                      placeholder="Ej. 25"
                      keyboardType="numeric"
                      editable={periodoSeleccionado.estado === 'configuracion'}
                    />

                    <Text style={styles.etiqueta}>
                      Meta de prospectos
                    </Text>

                    <TextInput
                      style={styles.input}
                      value={datos.meta_prospectos}
                      onChangeText={(valor) =>
                        cambiarValor(
                          vendedora.id_usuario,
                          'meta_prospectos',
                          valor
                        )
                      }
                      placeholder="Ej. 15"
                      keyboardType="numeric"
                      editable={periodoSeleccionado.estado === 'configuracion'}
                    />

                    {periodoSeleccionado.estado === 'configuracion' && (
                      <Pressable
                        style={[
                          styles.botonGuardar,
                          guardando && styles.deshabilitado
                        ]}
                        onPress={() => guardarMeta(vendedora)}
                        disabled={guardando}
                      >
                        <Text style={styles.textoBoton}>
                          {guardando
                            ? 'Guardando...'
                            : metaExistente
                              ? 'Actualizar meta'
                              : 'Asignar meta'}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                );
              })
            )}
          </>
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
    marginBottom: 25
  },
  subtitulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#73533D',
    marginTop: 15,
    marginBottom: 12
  },
  listaPeriodos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  botonPeriodo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8D7C9',
    borderRadius: 10,
    padding: 12,
    minWidth: '45%',
    marginBottom: 5
  },
  periodoSeleccionado: {
    backgroundColor: '#73533D',
    borderColor: '#73533D'
  },
  textoPeriodo: {
    color: '#73533D',
    fontWeight: 'bold'
  },
  textoPeriodoSeleccionado: {
    color: '#FFFFFF'
  },
  estadoPeriodo: {
    fontSize: 12,
    color: '#999',
    marginTop: 5
  },
  informacionPeriodo: {
    backgroundColor: '#E8D7C9',
    padding: 15,
    borderRadius: 10,
    marginTop: 20
  },
  nombrePeriodo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#73533D'
  },
  estadoTexto: {
    color: '#73533D',
    marginTop: 5
  },
  aviso: {
    color: '#9B5B37',
    backgroundColor: '#F7EEDB',
    padding: 12,
    borderRadius: 8,
    marginTop: 12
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
    marginBottom: 10
  },
  estadoMeta: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 15
  },
  metaAsignada: {
    backgroundColor: '#DCEBDD'
  },
  metaPendiente: {
    backgroundColor: '#F7EEDB'
  },
  textoEstadoMeta: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#73533D'
  },
  etiqueta: {
    color: '#73533D',
    fontSize: 14,
    marginBottom: 6
  },
  input: {
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8D7C9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15
  },
  botonGuardar: {
    backgroundColor: '#C9A66B',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 3
  },
  textoBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },
  deshabilitado: {
    opacity: 0.5
  },
  mensaje: {
    color: '#777',
    textAlign: 'center',
    marginTop: 15
  }
});
