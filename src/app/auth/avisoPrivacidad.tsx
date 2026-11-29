import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function avisoPrivacidad() {
    return(
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                <View style={styles.content}>
                    <Text style={styles.title}>AVISO DE PRIVACIDAD</Text>

                    <Text style={styles.description}>Marcela Guadalupe De la Rosa, es responsable del tratamiento
                        de los datos personales que nos proporcione
                    </Text>
                    <Text style={styles.description}>Los datos personales recabados serán utilizados para las siguientes finalidades:</Text>
                    <Text style={styles.description}>
                        -Nombre completo
                        -Correo electrónico
                        -Número de teléfono
                        -Contraseña
                    </Text>
                    <Text style={styles.description}>Esta información será utilizada para proveer los servicios que ha solicitado
                        en esta aplicación, los cuales se necesitan para poder personalizar la experiencia del 
                        usuario, crearle un acceso a la aplicación y mantener la seguridad de la cuenta
                    </Text>
                    <Text style={styles.description}>En caso de que no desee que sus datos personales sean tratados para dichas finalidades,
                        ustes puede manifestarlo mediante el siguiente correo "230113@utags.edu.mx"
                        Es importante considerar que debe de ser previo al tratamiento de los datos personales
                    </Text>

                    <Text style={styles.description}>Se podrá consultar el aviso de privacidad en la página inicial de la aplicación</Text>
                    <Text style={styles.description}>En caso de modificaciones, se le será notificado para aceptar los cambios</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex:1,
        backgroundColor: '#FAF7F2'
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 28,
    },
    scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20,
  },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#73533D',
        textAlign: 'center',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#73533D',
        textAlign: 'center',
        marginBottom: 16,
    },
    description: {
        fontSize: 15,
        color: '#6B625B',
        textAlign: 'center',
        lineHeight: 23,
        marginBottom: 36,
    }
})