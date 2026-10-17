import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        {/* Título y descripción */}
        <Text style={styles.title}>Semaforización</Text>
        <Text style={styles.subtitle}> Ventas y desempeño de vendedoras </Text>
        <Text style={styles.description}> Consulta tus metas, conoce tu progreso y sigue tus resultados. </Text>

        {/* Botón para iniciar sesión */}
        <Pressable style={styles.primaryButton} onPress={() => router.push('/auth/login')}>
          <Text style={styles.primaryButtonText}> Iniciar sesión </Text>
        </Pressable>

        {/* Botón para registrarse */}
        <Pressable style={styles.secondaryButton} onPress={() => router.push('/auth/register')}>
          <Text style={styles.secondaryButtonText}> Crear una cuenta </Text>
        </Pressable>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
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
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#C9A66B',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 14,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#C9A66B',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#73533D',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
