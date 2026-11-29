import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { solicitudAPI } from '../../services/api';

// Información de los periodos.
type Periodo = {
    id_periodo: number;
    mes: number;
    anio: number;
    estado: string;
};

// Resultados de la vendedora.
type Desempeno = {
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

export default function MiDesempeno() {
    const [periodos, setPeriodos] = useState<Periodo[]>([]);
    const [periodoSeleccionado, setPeriodoSeleccionado] =
        useState<number | null>(null);

    const [desempeno, setDesempeno] = useState<Desempeno | null>(null);

    const [cargando, setCargando] = useState(true);
    const [cargandoResultados, setCargandoResultados] = useState(false);
    const [mensaje, setMensaje] = useState('');

    // Cargar los periodos disponibles.
    async function cargarPeriodos() {
        try {
            const resultado = await solicitudAPI('/api/periodos');

            // Las vendedoras no necesitan consultar periodos
            // que todavía están en configuración.
            const disponibles = resultado.filter(
                (periodo: Periodo) => periodo.estado !== 'configuracion'
            );

            setPeriodos(disponibles);

            // Seleccionar primero un periodo activo.
            const activo = disponibles.find(
                (periodo: Periodo) => periodo.estado === 'activo'
            );

            // Si no hay uno activo, seleccionar el más reciente.
            const ordenados = [...disponibles].sort(
                (a, b) => (b.anio * 100 + b.mes) - (a.anio * 100 + a.mes)
            );

            const seleccionado = activo || ordenados[0];

            if (seleccionado) {
                setPeriodoSeleccionado(seleccionado.id_periodo);
            } else {
                setMensaje('Todavía no hay periodos disponibles.');
            }

        } catch (error: any) {
            setMensaje(error.message || 'No se pudieron cargar los periodos.');
        } finally {
            setCargando(false);
        }
    }

    // Consultar únicamente el desempeño de la sesión actual.
    async function cargarDesempeno(idPeriodo: number) {
        try {
            setCargandoResultados(true);
            setMensaje('');
            setDesempeno(null);

            const resultado = await solicitudAPI(
                `/api/desempeno/mi-desempeno/${idPeriodo}`
            );

            setDesempeno(resultado);

        } catch (error: any) {
            setDesempeno(null);
            setMensaje(
                error.message || 'No se pudieron consultar tus resultados.'
            );
        } finally {
            setCargandoResultados(false);
        }
    }

    // Obtener el color correspondiente al semáforo.
    function obtenerColorSemaforo(semaforo: string) {
        switch (semaforo?.toLowerCase()) {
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

    // Cargar periodos al abrir la pantalla.
    useEffect(() => {
        cargarPeriodos();
    }, []);

    // Consultar resultados cuando cambia el periodo.
    useEffect(() => {
        if (periodoSeleccionado !== null) {
            cargarDesempeno(periodoSeleccionado);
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

    return (
        <ScrollView style={estilos.contenedor} contentContainerStyle={estilos.contenido} showsVerticalScrollIndicator={true}>
            <Pressable onPress={() => router.back()}>
                <Text style={estilos.regresar}>‹ Regresar</Text>
            </Pressable>
            <Text style={estilos.titulo}>Mi desempeño</Text>

            <Text style={estilos.descripcion}>
                Consulta tus resultados y avance mensual.
            </Text>

            <Text style={estilos.subtitulo}>Selecciona un periodo</Text>

            <View style={estilos.listaPeriodos}>
                {periodos.map(periodo => (
                    <Pressable
                        key={periodo.id_periodo}
                        style={[
                            estilos.botonPeriodo,
                            periodoSeleccionado === periodo.id_periodo &&
                                estilos.periodoSeleccionado
                        ]}
                        onPress={() =>
                            setPeriodoSeleccionado(periodo.id_periodo)
                        }
                    >
                        <Text style={estilos.textoPeriodo}>
                            {meses[periodo.mes - 1]} {periodo.anio}
                        </Text>
                    </Pressable>
                ))}
            </View>

            {cargandoResultados && (
                <View style={estilos.centrado}>
                    <ActivityIndicator size="large" color="#C9A66B" />
                    <Text>Consultando tus resultados...</Text>
                </View>
            )}

            {!cargandoResultados && mensaje !== '' && (
                <View style={estilos.mensaje}>
                    <Text style={estilos.textoMensaje}>{mensaje}</Text>
                </View>
            )}

            {!cargandoResultados && desempeno && (
                <>
                    {/* Resumen principal */}
                    <View style={estilos.tarjeta}>
                        <Text style={estilos.subtitulo}>
                            Mi cumplimiento
                        </Text>

                        <Text style={estilos.etiqueta}>
                            Meta mensual de vestidos
                        </Text>
                        <Text style={estilos.valor}>
                            {desempeno.meta_ventas}
                        </Text>

                        <Text style={estilos.etiqueta}>
                            Total de vestidos vendidos
                        </Text>
                        <Text style={estilos.valor}>
                            {desempeno.total_vestidos}
                        </Text>

                        <Text style={estilos.etiqueta}>
                            Porcentaje de cumplimiento
                        </Text>
                        <Text style={estilos.porcentaje}>
                            {Number(
                                desempeno.porcentaje_cumplimiento
                            ).toFixed(2)}%
                        </Text>

                        <Text style={estilos.etiqueta}>Mi semáforo</Text>

                        <View
                            style={[
                                estilos.indicadorSemaforo,
                                {
                                    backgroundColor: obtenerColorSemaforo(
                                        desempeno.semaforo
                                    )
                                }
                            ]}
                        >
                            <Text style={estilos.textoSemaforo}>
                                {desempeno.semaforo.toUpperCase()}
                            </Text>
                        </View>

                        <Text style={estilos.etiqueta}>
                            Bono correspondiente
                        </Text>
                        <Text style={estilos.bono}>
                            ${Number(desempeno.monto_bono).toFixed(2)}
                        </Text>
                    </View>

                    {/* Desglose de ventas */}
                    <View style={estilos.tarjeta}>
                        <Text style={estilos.subtitulo}>
                            Mis ventas
                        </Text>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Novia</Text>
                            <Text style={estilos.valor}>
                                {desempeno.novia}
                            </Text>
                        </View>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Quince años</Text>
                            <Text style={estilos.valor}>
                                {desempeno.quince}
                            </Text>
                        </View>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Fiesta</Text>
                            <Text style={estilos.valor}>
                                {desempeno.fiesta}
                            </Text>
                        </View>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Civil</Text>
                            <Text style={estilos.valor}>
                                {desempeno.civil}
                            </Text>
                        </View>

                        <Text style={estilos.nota}>
                            Las ventas por WhatsApp están incluidas en el
                            total de vestidos, no se suman nuevamente.
                        </Text>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>
                                Ventas por WhatsApp
                            </Text>
                            <Text style={estilos.valor}>
                                {desempeno.ventas_whatsapp}
                            </Text>
                        </View>
                    </View>

                    {/* Otros indicadores */}
                    <View style={estilos.tarjeta}>
                        <Text style={estilos.subtitulo}>
                            Otros resultados
                        </Text>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Entregas</Text>
                            <Text style={estilos.valor}>
                                {desempeno.entregas}
                            </Text>
                        </View>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Medidas</Text>
                            <Text style={estilos.valor}>
                                {desempeno.medidas}
                            </Text>
                        </View>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>Prospectos</Text>
                            <Text style={estilos.valor}>
                                {desempeno.prospectos}
                            </Text>
                        </View>

                        <View style={estilos.fila}>
                            <Text style={estilos.etiqueta}>
                                Meta de prospectos
                            </Text>
                            <Text style={estilos.valor}>
                                {desempeno.meta_prospectos}
                            </Text>
                        </View>
                    </View>
                </>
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
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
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
        color: '#4A403A',
        marginBottom: 8
    },
    descripcion: {
        color: '#887D74',
        marginBottom: 15
    },
    subtitulo: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#73533D',
        marginBottom: 15
    },
    listaPeriodos: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 15
    },
    botonPeriodo: {
        backgroundColor: '#F7EEDB',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E8D7C9'
    },
    periodoSeleccionado: {
        backgroundColor: '#C9A66B',
        borderColor: '#A9824C'
    },
    textoPeriodo: {
        color: '#73533D',
        fontWeight: '600'
    },
    tarjeta: {
        backgroundColor: '#FFFFFF',
        padding: 18,
        borderRadius: 12,
        marginBottom: 15,
        elevation: 2
    },
    etiqueta: {
        color: '#73533D',
        fontWeight: '600'
    },
    valor: {
        color: '#4A403A',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 12
    },
    porcentaje: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#73533D',
        marginBottom: 15
    },
    indicadorSemaforo: {
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 15
    },
    textoSemaforo: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    },
    bono: {
        color: '#73533D',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 5
    },
    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#F0E8DF',
        paddingVertical: 8
    },
    nota: {
        color: '#887D74',
        fontSize: 12,
        marginVertical: 10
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
    }
});
