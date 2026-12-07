
import { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ScrollView,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export default function Revocacion() {

    const [confirmado, setConfirmado] = useState(false);

    // Confirmar que desea presentar la solicitud.
    function solicitarRevocacion() {
        Alert.alert(
            'Solicitud de revocación',
            '¿Estás segura de que deseas continuar?',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Continuar',
                    onPress: () => setConfirmado(true),
                },
            ]
        );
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
                    Revocar mi consentimiento
                </Text>

                <Text style={styles.subtitle}>
                    Puedes solicitar retirar tu consentimiento
                    para el tratamiento de tus datos personales.
                </Text>

                <View style={styles.warningCard}>
                    <Text style={styles.warningTitle}>
                        Antes de continuar
                    </Text>

                    <Text style={styles.description}>
                        La revocación del consentimiento puede afectar
                        el acceso y funcionamiento de tu cuenta,
                        dependiendo de los datos y finalidades
                        involucrados.
                    </Text>

                    <Text style={styles.description}>
                        La solicitud no implica la eliminación
                        automática de todos tus datos. Algunos podrían
                        conservarse cuando exista una obligación legal
                        que lo justifique.
                    </Text>

                    <Text style={styles.description}>
                        La revocación no tiene efectos retroactivos
                        sobre los tratamientos realizados antes de
                        que sea efectiva.
                    </Text>
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.cardTitle}>
                        ¿Qué sucederá con mi solicitud?
                    </Text>

                    <Text style={styles.description}>
                        1. Se registrará tu solicitud.
                    </Text>

                    <Text style={styles.description}>
                        2. Se revisará el tratamiento de tus datos.
                    </Text>

                    <Text style={styles.description}>
                        3. Se determinarán las acciones que correspondan
                        conforme a la legislación aplicable.
                    </Text>
                </View>

                {!confirmado ? (
                    <Pressable
                        style={styles.button}
                        onPress={solicitarRevocacion}
                    >
                        <Text style={styles.buttonText}>
                            Solicitar revocación
                        </Text>
                    </Pressable>
                ) : (
                    <View style={styles.successCard}>
                        <Text style={styles.successTitle}>
                            Confirmación realizada
                        </Text>

                        <Text style={styles.description}>
                            Has confirmado que deseas presentar
                            una solicitud de revocación.
                        </Text>

                        <Text style={styles.description}>
                            La solicitud todavía no ha sido enviada.
                            En el siguiente paso conectaremos esta
                            pantalla con el servidor.
                        </Text>
                    </View>
                )}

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
        marginBottom: 25,
    },
    warningCard: {
        backgroundColor: '#F8E9E5',
        padding: 18,
        borderRadius: 15,
        marginBottom: 18,
    },
    warningTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#A33D32',
        marginBottom: 12,
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        padding: 18,
        borderRadius: 15,
        marginBottom: 20,
        elevation: 2,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#73533D',
        marginBottom: 12,
    },
    description: {
        fontSize: 14,
        color: '#6B625B',
        lineHeight: 22,
        marginBottom: 10,
    },
    button: {
        backgroundColor: '#A33D32',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 'bold',
    },
    successCard: {
        backgroundColor: '#E8F5E9',
        padding: 18,
        borderRadius: 15,
    },
    successTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#216E39',
        marginBottom: 10,
    },
});
