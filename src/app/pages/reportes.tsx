import { useEffect, useState } from 'react';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as Calendar from 'expo-calendar/legacy';
import * as FileSystem from 'expo-file-system/legacy';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator} from 'react-native';
import { router } from 'expo-router';

import { solicitudAPI } from '../../services/api';

// Información de los periodos.
type Periodo = {
    id_periodo: number;
    mes: number;
    anio: number;
    estado: string;
};

// Información de cada vendedora.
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


// Generar el reporte mensual en PDF.
async function generarPDF(
    periodo: Periodo,
    desempenos: Desempeno[],
    modo: 'compartir' | 'guardar' = 'compartir'
) {
    try {
        // Calcular totales generales.
        const totalVestidos = desempenos.reduce(
            (total, vendedora) =>
                total + Number(vendedora.total_vestidos || 0),
            0
        );

        const totalBonos = desempenos.reduce(
            (total, vendedora) =>
                total + Number(vendedora.monto_bono || 0),
            0
        );

        // Crear el contenido HTML del documento.
        const html = `
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #4A403A;
                }

                h1 {
                    color: #73533D;
                    text-align: center;
                }

                h2 {
                    color: #73533D;
                    border-bottom: 1px solid #C9A66B;
                    padding-bottom: 5px;
                }

                .resumen {
                    background: #F7EEDB;
                    padding: 15px;
                    margin-bottom: 20px;
                }

                .vendedora {
                    border: 1px solid #E8D7C9;
                    padding: 12px;
                    margin-bottom: 15px;
                }

                .dato {
                    margin: 6px 0;
                }

                .semaforo {
                    font-weight: bold;
                    text-transform: uppercase;
                }
            </style>
        </head>
        <body>
            <h1>Reporte de Semaforización</h1>

            <p style="text-align:center;">
                Periodo: ${meses[periodo.mes - 1]} ${periodo.anio}
            </p>

            <h2>Resumen general</h2>

            <div class="resumen">
                <p>Vendedoras registradas: ${desempenos.length}</p>
                <p>Total de vestidos vendidos: ${totalVestidos}</p>
                <p>Total de bonos: $${totalBonos.toFixed(2)}</p>
            </div>

            <h2>Desempeño por vendedora</h2>

            ${desempenos.map(vendedora => `
                <div class="vendedora">
                    <h3>
                        ${vendedora.nombre}
                        ${vendedora.apellidop}
                        ${vendedora.apellidom}
                    </h3>

                    <p class="dato">
                        Meta de vestidos: ${vendedora.meta_ventas}
                    </p>

                    <p class="dato">
                        Vestidos vendidos: ${vendedora.total_vestidos}
                    </p>

                    <p class="dato">
                        Cumplimiento:
                        ${Number(vendedora.porcentaje_cumplimiento).toFixed(2)}%
                    </p>

                    <p class="dato semaforo">
                        Semáforo: ${vendedora.semaforo}
                    </p>

                    <p class="dato">
                        Bono correspondiente:
                        $${Number(vendedora.monto_bono).toFixed(2)}
                    </p>
                </div>
            `).join('')}
        </body>
        </html>
        `;

        // Generar el archivo PDF.
        const archivo = await Print.printToFileAsync({ html });

        // Si el usuario eligió guardar el documento.
        if (modo === 'guardar') {

            // Solicitar permiso para seleccionar una carpeta.
            const permiso =
                await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

            // Verificar si el usuario autorizó el acceso.
            if (!permiso.granted) {
                alert('No se concedió permiso para guardar el archivo.');
                return;
            }

            // Crear un nombre para el reporte.
            const nombreArchivo =
                `Reporte_Semaforizacion_${meses[periodo.mes - 1]}_${periodo.anio}`;

            // Crear el archivo PDF en la carpeta seleccionada.
            const archivoDestino =
                await FileSystem.StorageAccessFramework.createFileAsync(
                    permiso.directoryUri,
                    nombreArchivo,
                    'application/pdf'
                );

            // Leer el PDF generado en formato Base64.
            const contenidoPDF = await FileSystem.readAsStringAsync(
                archivo.uri,
                {
                    encoding: FileSystem.EncodingType.Base64
                }
            );

            // Escribir el contenido en el archivo seleccionado.
            await FileSystem.writeAsStringAsync(
                archivoDestino,
                contenidoPDF,
                {
                    encoding: FileSystem.EncodingType.Base64
                }
            );

            alert('¡Reporte PDF guardado correctamente!');
            return;
        }

// Si el usuario eligió compartir, conservar el funcionamiento actual.
const disponible = await Sharing.isAvailableAsync();

if (disponible) {
    await Sharing.shareAsync(archivo.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Reporte de Semaforización'
    });
}

    } catch (error) {
        console.error('Error al generar el PDF:', error);
        throw error;
    }
}


 // Registrar la fecha de cierre del periodo en el calendario.
async function agregarRecordatorio(periodo: Periodo) {
    try {
        // Consultar los permisos del calendario.
        const { status } = await Calendar.requestCalendarPermissionsAsync();

        // Verificar si el usuario concedió el permiso.
        if (status !== 'granted') {
            alert('Necesitas permitir el acceso al calendario para continuar.');
            return;
        }

        // Obtener los calendarios disponibles en el dispositivo.
        const calendarios = await Calendar.getCalendarsAsync(
            Calendar.EntityTypes.EVENT
        );

        console.log(
            'Calendarios disponibles:',
            JSON.stringify(calendarios, null, 2)
        );
        
        // Buscar el calendario principal de Google.
        const calendario = calendarios.find(
            c =>
                c.source?.type === 'com.google' &&
                c.isPrimary &&
                c.allowsModifications
        );

        if (!calendario) {
            alert('No se encontró un calendario principal de Google disponible.');
            return;
        }

        // Obtener el último día del periodo seleccionado.
        const fechaCierre = new Date(
            periodo.anio,
            periodo.mes,
            0,
            9,
            0
        );

        // Crear el evento en el calendario.
        const eventoId = await Calendar.createEventAsync(calendario.id, {
            title: 'Cierre de periodo - Semaforización',
            startDate: fechaCierre,
            endDate: new Date(
                fechaCierre.getTime() + 60 * 60 * 1000
            ),
            notes: `Recordatorio de cierre del periodo ${meses[periodo.mes - 1]} ${periodo.anio}.`,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        });

        console.log('Calendario seleccionado:', calendario.title);
        console.log('ID del calendario:', calendario.id);
        console.log('Evento creado:', eventoId);
        // Consultar el evento recién creado.
        const eventoGuardado = await Calendar.getEventAsync(eventoId);

        console.log(
            'Verificación del evento:',
            JSON.stringify(eventoGuardado, null, 2)
        );
        console.log('Fecha del evento:', fechaCierre.toString());
        alert('¡Recordatorio agregado correctamente al calendario!');

    } catch (error) {
        console.error('Error al agregar recordatorio:', error);
        alert('No se pudo agregar el recordatorio al calendario.');
    }
}

export default function Reportes() {
    const [periodos, setPeriodos] = useState<Periodo[]>([]);
    const [periodoSeleccionado, setPeriodoSeleccionado] =
        useState<number | null>(null);

    const [desempenos, setDesempenos] = useState<Desempeno[]>([]);

    const [cargando, setCargando] = useState(true);
    const [cargandoReporte, setCargandoReporte] = useState(false);
    const [mensaje, setMensaje] = useState('');

    // Cargar los periodos disponibles.
    async function cargarPeriodos() {
        try {
            const resultado = await solicitudAPI('/api/periodos');

            // No mostrar periodos que todavía están en configuración.
            const disponibles = resultado.filter(
                (periodo: Periodo) => periodo.estado !== 'configuracion'
            );

            // Ordenar los periodos del más reciente al más antiguo.
            const ordenados = [...disponibles].sort(
                (a, b) =>
                    (b.anio * 100 + b.mes) -
                    (a.anio * 100 + a.mes)
            );

            setPeriodos(ordenados);

            // Seleccionar primero el periodo activo.
            const activo = ordenados.find(
                (periodo: Periodo) => periodo.estado === 'activo'
            );

            if (activo) {
                setPeriodoSeleccionado(activo.id_periodo);
            } else if (ordenados.length > 0) {
                setPeriodoSeleccionado(ordenados[0].id_periodo);
            } else {
                setMensaje('Todavía no hay periodos disponibles.');
            }

        } catch (error: any) {
            setMensaje(
                error.message || 'No se pudieron cargar los periodos.'
            );
        } finally {
            setCargando(false);
        }
    }

    // Consultar el reporte de todas las vendedoras.
    async function cargarReporte(idPeriodo: number) {
        try {
            setCargandoReporte(true);
            setMensaje('');
            setDesempenos([]);

            const resultado = await solicitudAPI(
                `/api/desempeno/periodo/${idPeriodo}`
            );

            setDesempenos(resultado);

        } catch (error: any) {
            setMensaje(
                error.message || 'No se pudo cargar el reporte.'
            );
        } finally {
            setCargandoReporte(false);
        }
    }

    // Obtener el color del semáforo.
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

    // Consultar el reporte cuando cambia el periodo.
    useEffect(() => {
        if (periodoSeleccionado !== null) {
            cargarReporte(periodoSeleccionado);
        }
    }, [periodoSeleccionado]);

    // Calcular los totales generales del periodo.
    const totalVestidos = desempenos.reduce(
        (total, vendedora) =>
            total + Number(vendedora.total_vestidos || 0),
        0
    );

    const totalBonos = desempenos.reduce(
        (total, vendedora) =>
            total + Number(vendedora.monto_bono || 0),
        0
    );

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
            <Text style={estilos.titulo}>Reportes</Text>

            <Text style={estilos.descripcion}>
                Consulta el desempeño general de las vendedoras.
            </Text>

            {/* Selección del periodo */}
            <Text style={estilos.subtitulo}>
                Selecciona un periodo
            </Text>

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
                        <View>
                        <Text style={estilos.textoPeriodo}>
                            {meses[periodo.mes - 1]} {periodo.anio}
                        </Text>

                        <Text style={estilos.estadoPeriodo}>
                            {periodo.estado === 'activo' ? 'Activo' : 'Cerrado'}
                        </Text>
                    </View>
                    </Pressable>
                ))}
            </View>

            {/* Cargando reporte */}
            {cargandoReporte && (
                <View style={estilos.centrado}>
                    <ActivityIndicator size="large" color="#C9A66B" />
                    <Text>Consultando reporte...</Text>
                </View>
            )}

            {/* Mensajes */}
            {!cargandoReporte && mensaje !== '' && (
                <View style={estilos.mensaje}>
                    <Text style={estilos.textoMensaje}>
                        {mensaje}
                    </Text>
                </View>
            )}

            {/* Información general */}
            {!cargandoReporte && desempenos.length > 0 && (
                <>
                    <View style={estilos.resumen}>
                        <Text style={estilos.subtitulo}>
                            Resumen del periodo
                        </Text>

                        <View style={estilos.filaResumen}>
                            <Text style={estilos.etiqueta}>
                                Vendedoras registradas
                            </Text>
                            <Text style={estilos.valorResumen}>
                                {desempenos.length}
                            </Text>
                        </View>

                        <View style={estilos.filaResumen}>
                            <Text style={estilos.etiqueta}>
                                Total de vestidos vendidos
                            </Text>
                            <Text style={estilos.valorResumen}>
                                {totalVestidos}
                            </Text>
                        </View>

                        <View style={estilos.filaResumen}>
                            <Text style={estilos.etiqueta}>
                                Total de bonos
                            </Text>
                            <Text style={estilos.bonoTotal}>
                                ${totalBonos.toFixed(2)}
                            </Text>
                        </View>
                    </View>

                    {/* Resultados individuales */}
                    <Text style={estilos.subtitulo}>
                        Desempeño por vendedora
                    </Text>
                    <Pressable
                        style={estilos.botonPDF}
                        onPress={() => {
                            const periodo = periodos.find(
                                p => p.id_periodo === periodoSeleccionado
                            );

                            if (periodo) {
                                generarPDF(periodo, desempenos);
                            }
                        }}
                    >
                        <Text style={estilos.textoBotonPDF}>
                            Exportar reporte a PDF
                        </Text>
                    </Pressable>
                    
                    <Pressable
                        style={estilos.botonPDF}
                        onPress={() => {
                            const periodo = periodos.find(
                                p => p.id_periodo === periodoSeleccionado
                            );

                            if (periodo) {
                                generarPDF(periodo, desempenos, 'guardar');
                            }
                        }}
                    >
                        <Text style={estilos.textoBotonPDF}>
                            Guardar reporte PDF
                        </Text>
                    </Pressable>

                    <Pressable
                        style={estilos.botonPDF}
                        onPress={() => {
                            const periodo = periodos.find(
                                p => p.id_periodo === periodoSeleccionado
                            );

                            if (periodo) {
                                agregarRecordatorio(periodo);
                            }
                        }}
                    >
                        <Text style={estilos.textoBotonPDF}>
                            Agregar cierre al calendario
                        </Text>
                    </Pressable>

                    {desempenos.map(vendedora => (
                        <View
                            key={vendedora.id_usuario}
                            style={estilos.tarjeta}
                        >
                            <Text style={estilos.nombreVendedora}>
                                {vendedora.nombre} {vendedora.apellidop}{' '}
                                {vendedora.apellidom}
                            </Text>

                            <View style={estilos.fila}>
                                <Text style={estilos.etiqueta}>
                                    Meta de vestidos
                                </Text>
                                <Text style={estilos.valor}>
                                    {vendedora.meta_ventas}
                                </Text>
                            </View>

                            <View style={estilos.fila}>
                                <Text style={estilos.etiqueta}>
                                    Vestidos vendidos
                                </Text>
                                <Text style={estilos.valor}>
                                    {vendedora.total_vestidos}
                                </Text>
                            </View>

                            <View style={estilos.fila}>
                                <Text style={estilos.etiqueta}>
                                    Cumplimiento
                                </Text>
                                <Text style={estilos.porcentaje}>
                                    {Number(
                                        vendedora.porcentaje_cumplimiento
                                    ).toFixed(2)}%
                                </Text>
                            </View>

                            <Text style={estilos.etiqueta}>
                                Semáforo
                            </Text>

                            <View
                                style={[
                                    estilos.indicadorSemaforo,
                                    {
                                        backgroundColor:
                                            obtenerColorSemaforo(
                                                vendedora.semaforo
                                            )
                                    }
                                ]}
                            >
                                <Text style={estilos.textoSemaforo}>
                                    {vendedora.semaforo.toUpperCase()}
                                </Text>
                            </View>

                            <View style={estilos.fila}>
                                <Text style={estilos.etiqueta}>
                                    Bono correspondiente
                                </Text>
                                <Text style={estilos.bonoIndividual}>
                                    ${Number(
                                        vendedora.monto_bono
                                    ).toFixed(2)}
                                </Text>
                            </View>
                        </View>
                    ))}
                </>
            )}

            {/* Periodo sin registros */}
            {!cargandoReporte &&
                periodoSeleccionado !== null &&
                desempenos.length === 0 &&
                mensaje === '' && (
                    <View style={estilos.mensaje}>
                        <Text style={estilos.textoMensaje}>
                            No hay resultados registrados para este periodo.
                        </Text>
                    </View>
                )}
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: '#FAF7F2'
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
        marginBottom: 15,
        marginTop: 10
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
    resumen: {
        backgroundColor: '#F7EEDB',
        padding: 16,
        borderRadius: 12,
        marginVertical: 15
    },
    filaResumen: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#E8D7C9'
    },
    etiqueta: {
        color: '#73533D',
        fontWeight: '600',
        flexShrink: 1
    },
    valorResumen: {
        color: '#4A403A',
        fontSize: 18,
        fontWeight: 'bold'
    },
    bonoTotal: {
        color: '#73533D',
        fontSize: 20,
        fontWeight: 'bold'
    },
    tarjeta: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 15,
        elevation: 2
    },
    nombreVendedora: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#73533D',
        marginBottom: 12
    },
    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8
    },
    valor: {
        color: '#4A403A',
        fontSize: 16,
        fontWeight: 'bold'
    },
    porcentaje: {
        color: '#73533D',
        fontSize: 18,
        fontWeight: 'bold'
    },
    indicadorSemaforo: {
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginVertical: 10
    },
    textoSemaforo: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15
    },
    bonoIndividual: {
        color: '#73533D',
        fontSize: 17,
        fontWeight: 'bold'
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
    estadoPeriodo: {
    fontSize: 11,
    color: '#887D74',
    marginTop: 4,
    textTransform: 'capitalize'
    },
    botonPDF: {
        backgroundColor: '#C9A66B',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 15
    },

    textoBotonPDF: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15
    },
});
