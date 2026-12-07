import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export default function Privacidad() {

    // Abrir el aviso de privacidad existente.
    function consultarAviso() {
        router.push('/auth/avisoPrivacidad');
    }

    // Abrir la información de los derechos ARCO.
    function consultarDerechos() {
        router.push('/pages/derechos-arco');
    }

    // Abrir la solicitud de revocación.
    function revocarConsentimiento() {
        router.push('/pages/revocacion');
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>

                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.backText}>← Regresar</Text>
                </Pressable>

                <Text style={styles.title}>
                    Privacidad y datos personales
                </Text>

                <Text style={styles.subtitle}>
                    Administra tus preferencias y conoce tus derechos
                    sobre el tratamiento de tus datos personales.
                </Text>

                {/* Consultar aviso de privacidad */}
                <Pressable
                    style={styles.card}
                    onPress={consultarAviso}
                >
                    <Text style={styles.cardTitle}>
                        Aviso de privacidad
                    </Text>

                    <Text style={styles.cardDescription}>
                        Consulta cómo se utilizan y protegen tus datos
                        personales.
                    </Text>

                    <Text style={styles.link}>
                        Consultar aviso →
                    </Text>
                </Pressable>

                {/* Derechos ARCO */}
                <Pressable
                    style={styles.card}
                    onPress={consultarDerechos}
                >
                    <Text style={styles.cardTitle}>
                        Mis derechos ARCO
                    </Text>

                    <Text style={styles.cardDescription}>
                        Conoce tus derechos de acceso, rectificación,
                        cancelación y oposición.
                    </Text>

                    <Text style={styles.link}>
                        Conocer mis derechos →
                    </Text>
                </Pressable>

                {/* Revocación del consentimiento */}
                <Pressable
                    style={styles.card}
                    onPress={revocarConsentimiento}
                >
                    <Text style={styles.cardTitle}>
                        Revocar mi consentimiento
                    </Text>

                    <Text style={styles.cardDescription}>
                        Solicita retirar tu consentimiento para el
                        tratamiento de tus datos personales.
                    </Text>

                    <Text style={styles.dangerLink}>
                        Solicitar revocación →
                    </Text>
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
        paddingBottom: 40,
    },
    backButton: {
        alignSelf: 'flex-start',
        marginBottom: 25,
    },
    backText: {
        color: '#73533D',
        fontSize: 15,
    },
    title: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#4A403A',
        textAlign: 'center',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 14,
        color: '#887D74',
        textAlign: 'center',
        lineHeight: 21,
        marginBottom: 30,
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 15,
        marginBottom: 18,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#73533D',
        marginBottom: 8,
    },
    cardDescription: {
        fontSize: 14,
        color: '#887D74',
        lineHeight: 21,
        marginBottom: 12,
    },
    link: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#73533D',
    },
    dangerLink: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#B42318',
    },
});
