
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export default function DerechosArco() {
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>

                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.backText}>← Regresar</Text>
                </Pressable>

                <Text style={styles.title}>Mis derechos ARCO</Text>

                <Text style={styles.subtitle}>
                    Como titular de tus datos personales, tienes derecho
                    a solicitar lo siguiente:
                </Text>

                {/* Acceso */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>A - Acceso</Text>
                    <Text style={styles.description}>
                        Puedes solicitar información sobre tus datos
                        personales que son tratados por la tienda,
                        así como conocer las finalidades de su uso.
                    </Text>
                </View>

                {/* Rectificación */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>R - Rectificación</Text>
                    <Text style={styles.description}>
                        Puedes solicitar que se corrijan tus datos
                        personales cuando sean incorrectos,
                        incompletos o estén desactualizados.
                    </Text>
                </View>

                {/* Cancelación */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>C - Cancelación</Text>
                    <Text style={styles.description}>
                        Puedes solicitar que tus datos personales
                        dejen de ser utilizados y que se eliminen
                        cuando legalmente corresponda.
                    </Text>
                </View>

                {/* Oposición */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>O - Oposición</Text>
                    <Text style={styles.description}>
                        Puedes oponerte al tratamiento de tus datos
                        personales para determinadas finalidades,
                        conforme a las disposiciones aplicables.
                    </Text>
                </View>

                {/* Cómo ejercerlos */}
                <View style={styles.infoCard}>
                    <Text style={styles.cardTitle}>
                        ¿Cómo puedo ejercer mis derechos?
                    </Text>

                    <Text style={styles.description}>
                        Puedes presentar tu solicitud mediante el
                        correo electrónico:
                    </Text>

                    <Text style={styles.email}>
                        230113@utags.edu.mx
                    </Text>

                    <Text style={styles.description}>
                        En tu solicitud indica tu nombre, el derecho
                        que deseas ejercer y una descripción clara
                        de lo que solicitas. Se podrán requerir datos
                        adicionales para verificar tu identidad.
                    </Text>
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
        fontSize: 26,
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
    card: {
        backgroundColor: '#FFFFFF',
        padding: 18,
        borderRadius: 15,
        marginBottom: 15,
        elevation: 2,
    },
    infoCard: {
        backgroundColor: '#EFE5D9',
        padding: 18,
        borderRadius: 15,
        marginTop: 10,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#73533D',
        marginBottom: 10,
    },
    description: {
        fontSize: 14,
        color: '#6B625B',
        lineHeight: 22,
        marginBottom: 8,
    },
    email: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#73533D',
        marginVertical: 10,
    },
});
