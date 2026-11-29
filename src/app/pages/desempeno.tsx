import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { solicitudAPI } from '../../services/api';
import { router } from 'expo-router';

// Campos que se pueden modificar al registrar el desempeño.
type CampoDesempeno =
  | 'novia'
  | 'quince'
  | 'fiesta'
  | 'civil'
  | 'ventas_whatsapp'
  | 'entregas'
  | 'medidas'
  | 'prospectos';

// Datos de un periodo.
type Periodo = {
  id_periodo: number;
  mes: number;
  anio: number;
  estado: string;
};

// Datos de desempeño que devuelve el servidor.
type Desempeno = {
  id_desempeno: number;
  id_periodo: number;
  id_usuario: number;
  nombre: string;
  apellidop: string;
  apellidom: string;
  novia: number;
  quince: number;
  fiesta: number;
  civil: number;
  ventas_whatsapp: number;
  entregas: number;
  medidas: number;
  prospectos: number;
  meta_ventas: number;
  meta_prospectos: number;
  total_vestidos: number;
  porcentaje_cumplimiento: number;
  semaforo: string;
  monto_bono: number;
};

const meses = [
  'Enero', 'Febrero', 'Marzo', 'Abril',
  'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

// Valores iniciales del formulario.
const formularioInicial: Record<CampoDesempeno, string> = {
  novia: '0',
  quince: '0',
  fiesta: '0',
  civil: '0',
  ventas_whatsapp: '0',
  entregas: '0',
  medidas: '0',
  prospectos: '0'
};

export default function Desempeno() {
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const [periodoSeleccionado, setPeriodoSeleccionado] =
    useState<number | null>(null);

  const [desempenos, setDesempenos] = useState<Desempeno[]>([]);
  const [vendedoraSeleccionada, setVendedoraSeleccionada] =
    useState<Desempeno | null>(null);

  const [formulario, setFormulario] = useState(formularioInicial);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Cargar periodos y seleccionar uno activo.
  async function cargarPeriodos() {
    try {
      const resultado = await solicitudAPI('/api/periodos');

      setPeriodos(resultado);

      const activos = resultado.filter(
        (periodo: Periodo) => periodo.estado === 'activo'
      );

      if (activos.length > 0) {
        setPeriodoSeleccionado(activos[0].id_periodo);
      }
    } catch (error: any) {
      setMensaje(error.message || 'No se pudieron cargar los periodos.');
    } finally {
      setCargando(false);
    }
  }

  // Consultar el desempeño de todas las vendedoras del periodo.
  async function cargarDesempenos(idPeriodo: number) {
    try {
      setMensaje('');
      setVendedoraSeleccionada(null);
      setFormulario(formularioInicial);

      const resultado = await solicitudAPI(
        `/api/desempeno/periodo/${idPeriodo}`
      );

      setDesempenos(resultado);

      // Seleccionar automáticamente la primera vendedora.
      if (resultado.length > 0) {
        seleccionarVendedora(resultado[0]);
      }
    } catch (error: any) {
      setMensaje(error.message || 'No se pudo cargar el desempeño.');
      setDesempenos([]);
    }
  }

  // Copiar los resultados de una vendedora al formulario.
  function seleccionarVendedora(vendedora: Desempeno) {
    setVendedoraSeleccionada(vendedora);

    setFormulario({
      novia: String(vendedora.novia),
      quince: String(vendedora.quince),
      fiesta: String(vendedora.fiesta),
      civil: String(vendedora.civil),
      ventas_whatsapp: String(vendedora.ventas_whatsapp),
      entregas: String(vendedora.entregas),
      medidas: String(vendedora.medidas),
      prospectos: String(vendedora.prospectos)
    });

    setMensaje('');
  }

  // Actualizar un campo del formulario.
  function actualizarCampo(campo: CampoDesempeno, valor: string) {
    // Permitir únicamente números enteros.
    if (!/^\d*$/.test(valor)) return;

    setFormulario((actual) => ({
      ...actual,
      [campo]: valor
    }));
  }

  // Guardar los resultados de la vendedora.
  async function guardarDesempeno() {
    if (!periodoSeleccionado || !vendedoraSeleccionada) {
      setMensaje('Selecciona una vendedora.');
      return;
    }

    const datos = {
      novia: Number(formulario.novia),
      quince: Number(formulario.quince),
      fiesta: Number(formulario.fiesta),
      civil: Number(formulario.civil),
      ventas_whatsapp: Number(formulario.ventas_whatsapp),
      entregas: Number(formulario.entregas),
      medidas: Number(formulario.medidas),
      prospectos: Number(formulario.prospectos)
    };

    // Calcular el total de vestidos para validar WhatsApp.
    const totalVestidos =
      datos.novia + datos.quince + datos.fiesta + datos.civil;

    if (datos.ventas_whatsapp > totalVestidos) {
      setMensaje(
        'Las ventas por WhatsApp no pueden superar el total de vestidos vendidos.'
      );
      return;
    }

    try {
      setGuardando(true);
      setMensaje('');

      await solicitudAPI(
        `/api/desempeno/${periodoSeleccionado}/${vendedoraSeleccionada.id_usuario}`,
        {
          method: 'PUT',
          body: JSON.stringify(datos)
        }
      );

      setMensaje('Desempeño actualizado correctamente. ¡Listo!');

      // Consultar nuevamente los resultados y el semáforo.
      await cargarDesempenos(periodoSeleccionado);
    } catch (error: any) {
      setMensaje(error.message || 'No se pudo guardar el desempeño.');
    } finally {
      setGuardando(false);
    }
  }

  // Cargar los periodos al abrir la pantalla.
  useEffect(() => {
    cargarPeriodos();
  }, []);

  // Consultar los resultados cuando cambia el periodo.
  useEffect(() => {
    if (periodoSeleccionado !== null) {
      cargarDesempenos(periodoSeleccionado);
    }
  }, [periodoSeleccionado]);

  if (cargando) {
    return (
      <View style={estilos.centrado}>
        <ActivityIndicator size="large" color="#C9A66B" />
        <Text>Cargando periodos...</Text>
      </View>
    );
  }
    function obtenerColorSemaforo(semaforo: string) {
        switch (semaforo.toLowerCase()) {
            case 'verde':
                return '#4CAF50';

            case 'amarillo':
                return '#E6B422';

            case 'rojo':
                return '#D9534F';

            default:
                return '#887D74';
        }
    }
  return (
    <ScrollView style={estilos.contenedor} contentContainerStyle={estilos.contenido}
    showsVerticalScrollIndicator={true}>
      <Pressable onPress={() => router.back()}>
                <Text style={estilos.regresar}>‹ Regresar</Text>
              </Pressable>
      <Text style={estilos.titulo}>Registro de desempeño</Text>

      <Text style={estilos.descripcion}>
        Selecciona un periodo y una vendedora para registrar sus resultados.
      </Text>

      {/* Selección de periodo */}
      <Text style={estilos.subtitulo}>Periodo activo</Text>

      {periodos.filter(p => p.estado === 'activo').length === 0 ? (
        <Text style={estilos.aviso}>
          No hay periodos activos para registrar desempeño.
        </Text>
      ) : (
        <View style={estilos.lista}>
          {periodos
            .filter(p => p.estado === 'activo')
            .map(periodo => (
              <Pressable
                key={periodo.id_periodo}
                style={[
                  estilos.botonSeleccion,
                  periodoSeleccionado === periodo.id_periodo &&
                    estilos.botonSeleccionado
                ]}
                onPress={() => setPeriodoSeleccionado(periodo.id_periodo)}
              >
                <Text style={estilos.textoBotonSeleccion}>
                  {meses[periodo.mes - 1]} {periodo.anio}
                </Text>
              </Pressable>
            ))}
        </View>
      )}

      {/* Selección de vendedora */}
      {desempenos.length > 0 && (
        <>
          <Text style={estilos.subtitulo}>Vendedoras</Text>

          <View style={estilos.lista}>
            {desempenos.map(vendedora => (
              <Pressable
                key={vendedora.id_usuario}
                style={[
                  estilos.botonSeleccion,
                  vendedoraSeleccionada?.id_usuario === vendedora.id_usuario &&
                    estilos.botonSeleccionado
                ]}
                onPress={() => seleccionarVendedora(vendedora)}
              >
                <Text style={estilos.textoBotonSeleccion}>
                  {vendedora.nombre} {vendedora.apellidop}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      {/* Formulario de desempeño */}
      {vendedoraSeleccionada && (
        <View style={estilos.tarjeta}>
          <Text style={estilos.subtitulo}>
            Resultados de {vendedoraSeleccionada.nombre}
          </Text>

          <Text style={estilos.etiqueta}>Ventas de vestidos</Text>

          {([
            ['novia', 'Vestidos de novia'],
            ['quince', 'Vestidos de quince años'],
            ['fiesta', 'Vestidos de fiesta'],
            ['civil', 'Vestidos de civil']
          ] as [CampoDesempeno, string][]).map(([campo, etiqueta]) => (
            <View key={campo} style={estilos.campo}>
              <Text style={estilos.etiqueta}>{etiqueta}</Text>
              <TextInput
                style={estilos.input}
                keyboardType="numeric"
                value={formulario[campo]}
                onChangeText={valor => actualizarCampo(campo, valor)}
              />
            </View>
          ))}

          <Text style={estilos.etiqueta}>Otros resultados</Text>

          {([
            ['ventas_whatsapp', 'Ventas por WhatsApp'],
            ['entregas', 'Entregas'],
            ['medidas', 'Medidas'],
            ['prospectos', 'Prospectos']
          ] as [CampoDesempeno, string][]).map(([campo, etiqueta]) => (
            <View key={campo} style={estilos.campo}>
              <Text style={estilos.etiqueta}>{etiqueta}</Text>
              <TextInput
                style={estilos.input}
                keyboardType="numeric"
                value={formulario[campo]}
                onChangeText={valor => actualizarCampo(campo, valor)}
              />
            </View>
          ))}

          {/* Resumen actual de la vendedora */}
          <View style={estilos.resumen}>
            <Text style={estilos.etiqueta}>Meta de vestidos</Text>
            <Text style={estilos.valor}>
              {vendedoraSeleccionada.meta_ventas}
            </Text>

            <Text style={estilos.etiqueta}>Total vendido</Text>
            <Text style={estilos.valor}>
              {vendedoraSeleccionada.total_vestidos}
            </Text>

            <Text style={estilos.etiqueta}>Cumplimiento</Text>
            <Text style={estilos.valor}>
              {vendedoraSeleccionada.porcentaje_cumplimiento}%
            </Text>

            <Text style={estilos.etiqueta}>Semáforo</Text>
            <View
                style={[
                    estilos.indicadorSemaforo,
                    {
                        backgroundColor: obtenerColorSemaforo(
                            vendedoraSeleccionada.semaforo
                        )
                    }
                ]}
            >
                <Text style={estilos.textoSemaforo}>
                    {vendedoraSeleccionada.semaforo.toUpperCase()}
                </Text>
            </View>

            <Text style={estilos.etiqueta}>Bono actual</Text>
            <Text style={estilos.valor}>
              ${Number(vendedoraSeleccionada.monto_bono).toFixed(2)}
            </Text>
          </View>

          <Pressable
            style={estilos.botonGuardar}
            onPress={guardarDesempeno}
            disabled={guardando}
          >
            <Text style={estilos.textoGuardar}>
              {guardando ? 'Guardando...' : 'Guardar desempeño'}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Mensajes de validación y resultado */}
      {mensaje !== '' && (
        <View style={estilos.mensaje}>
          <Text style={estilos.textoMensaje}>{mensaje}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  contenido: {
    flexGrow: 1,
    padding: 20
},
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10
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
    color: '#73533D',
    marginBottom: 20
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#73533D',
    marginTop: 15,
    marginBottom: 10
  },
  lista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  botonSeleccion: {
    backgroundColor: '#F7EEDB',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8D7C9'
  },
  botonSeleccionado: {
    backgroundColor: '#C9A66B',
    borderColor: '#A9824C'
  },
  textoBotonSeleccion: {
    color: '#73533D',
    fontWeight: '600'
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20
  },
  etiqueta: {
    color: '#73533D',
    fontWeight: '600',
    marginBottom: 6
  },
  campo: {
    marginBottom: 12
  },
  input: {
    backgroundColor: '#FAF7F2',
    borderWidth: 1,
    borderColor: '#E8D7C9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333333'
  },
  resumen: {
    backgroundColor: '#F7EEDB',
    padding: 14,
    borderRadius: 8,
    marginTop: 15,
    gap: 5
  },
  valor: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#73533D',
    marginBottom: 8
  },
  botonGuardar: {
    backgroundColor: '#C9A66B',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18
  },
  textoGuardar: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16
  },
  aviso: {
    color: '#73533D',
    backgroundColor: '#F7EEDB',
    padding: 12,
    borderRadius: 8
  },
  mensaje: {
    backgroundColor: '#E8D7C9',
    padding: 12,
    borderRadius: 8,
    marginVertical: 15
  },
  textoMensaje: {
    color: '#73533D',
    fontWeight: '600'
  },
  indicadorSemaforo: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10
},

textoSemaforo: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
},
});
