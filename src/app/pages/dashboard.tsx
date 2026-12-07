import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';

import { obtenerUsuario, eliminarToken } from '../../services/auth';

export default function Dashboard() {

    // Guardamos los datos del usuario.
    const [usuario, setUsuario] = useState<any>(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        console.log('Se abrió el dashboard');

        // Recuperamos los datos del usuario.
        async function cargarUsuario() {
            try {
                const datos = await obtenerUsuario();

                if (!datos) {
                    router.replace('/auth/login');
                    return;
                }

                setUsuario(datos);

            } catch (error) {
                console.error('Error al recuperar usuario:', error);
                router.replace('/auth/login');
            } finally {
                setCargando(false);
            }
        }

        cargarUsuario();

    }, []);

    // Cerrar sesión.
    async function cerrarSesion() {
        await eliminarToken();
        router.replace('/auth/login');
    }

    if (cargando) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.subtitle}>Cargando...</Text>
            </SafeAreaView>
        );
    }

    if (!usuario) return null;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={true}
        >
                <Text style={styles.title}>
                    ¡Bienvenida, {usuario.nombre}!
                </Text>

                <Text style={styles.subtitle}>
                    {usuario.rol === 'encargada'
                        ? 'Panel de administración'
                        : 'Consulta tu progreso mensual'}
                </Text>

                {usuario.rol === 'encargada' ? (
                    <>
                        <Text style={styles.sectionTitle}>
                            Administración
                        </Text>

                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/metas')}
                        >
                            <Text style={styles.cardTitle}>Establecer metas</Text>
                            <Text style={styles.cardDescription}>
                                Asigna y modifica las metas de las vendedoras.
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/desempeno')}
                        >
                            <Text style={styles.cardTitle}>Registrar desempeño</Text>
                            <Text style={styles.cardDescription}>
                                Registra las ventas, entregas, medidas y prospectos.
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/periodos')}
                        >
                            <Text style={styles.cardTitle}>Administrar periodos</Text>
                            <Text style={styles.cardDescription}>
                                Crea, inicia y consulta los periodos mensuales.
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/reportes')}
                        >
                            <Text style={styles.cardTitle}>Reportes</Text>
                            <Text style={styles.cardDescription}>
                                Consulta los resultados y bonos de las vendedoras.
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/administrar-vendedoras')}
                        >
                            <Text style={styles.cardTitle}>
                                Administrar vendedoras
                            </Text>
                            <Text style={styles.cardDescription}>
                                Activar o desactivar cuentas de vendedoras.
                            </Text>
                        </Pressable>
                    </>
                ) : (
                    <>
                        <Text style={styles.sectionTitle}>
                            Mi desempeño
                        </Text>

                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/mi-desempeno')}
                        >
                            <Text style={styles.cardTitle}>Mi semáforo</Text>
                            <Text style={styles.cardValue}>Consultar</Text>
                            <Text style={styles.cardDescription}>
                                Consulta tu cumplimiento, semáforo y bono mensual.
                            </Text>
                        </Pressable>
                        {/* Apartado de privacidad y datos personales */}
                        <Pressable
                            style={styles.card}
                            onPress={() => router.push('/pages/privacidad')}
                        >
                            <Text style={styles.cardTitle}>
                                Privacidad y datos personales
                            </Text>

                            <Text style={styles.cardDescription}>
                                Consulta tus derechos ARCO y administra tu consentimiento
                                para el tratamiento de tus datos personales.
                            </Text>
                        </Pressable>
                    </>
                )}

                <Pressable style={styles.button} onPress={cerrarSesion}>
                    <Text style={styles.buttonText}>Cerrar sesión</Text>
                </Pressable>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    content: {
        padding: 25,
        alignItems: 'center',
        paddingBottom: 35,
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#4A403A',
        textAlign: 'center',
        marginTop: 30,
    },
    subtitle: {
        fontSize: 15,
        color: '#887D74',
        textAlign: 'center',
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#4A403A',
        alignSelf: 'flex-start',
        marginTop: 35,
        marginBottom: 15,
    },
    card: {
        backgroundColor: '#FFFFFF',
        width: '100%',
        padding: 20,
        borderRadius: 15,
        marginBottom: 15,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#73533D',
    },
    cardValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#4A403A',
        marginTop: 8,
    },
    cardDescription: {
        fontSize: 13,
        color: '#887D74',
        marginTop: 5,
    },
    button: {
        backgroundColor: '#73533D',
        width: '100%',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 15,
    },
});
