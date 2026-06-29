import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, BtnVoltar as Voltar, FormFeedback, InputGroup, Navbar } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const { colors } = useTheme();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleLogin() {
    setErro('');

    if (!email.trim() || !senha) {
      setErro('Informe email e senha.');
      return;
    }

    setEnviando(true);

    try {
      await login({ email, senha });
      router.push('/');
    } catch (error: any) {
      if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        setErro('A API não respondeu a tempo. Verifique se o backend está rodando e acessível.');
      } else if (!error?.response) {
        setErro('Não foi possível conectar à API. Verifique sua conexão e a URL configurada no .env.');
      } else {
        setErro('Credenciais inválidas!');
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bege }]}>
      <Navbar />

      <View style={styles.content}>
        <Voltar />

        <View style={[styles.loginContainer, { backgroundColor: colors.branco }]}>
          <Text style={[styles.title, { color: colors.marrom }]}>Login</Text>

          <Text style={[styles.subtitle, { color: colors.subtexto }]}>
            Faça login para acessar sua conta! (Esse login é exclusivo para os funcionários){' '}
            <FontAwesome5 name="paw" size={16} color={colors.subtexto} />
          </Text>

          <View style={styles.form}>
            <InputGroup
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <InputGroup
              label="Senha"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
            />

            <FormFeedback type="erro" message={erro} />

            <AppButton variant="cardapio" onPress={handleLogin} disabled={enviando}>
              {enviando ? 'Entrando...' : 'Entrar'}
            </AppButton>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  loginContainer: {
    marginTop: 30,
    padding: 20,
    borderRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  form: {
    gap: 15,
  },
});
