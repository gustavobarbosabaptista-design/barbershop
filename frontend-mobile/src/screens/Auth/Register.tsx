import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';

export default function RegisterScreen({ navigation }: any) {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) {
      Alert.alert('Atenção', 'Preencha nome, e-mail e senha');
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Atenção', 'Senha deve ter pelo menos 6 caracteres');
      return;
    }
    setLoading(true);
    try {
      await register(form);
    } catch (err: any) {
      Alert.alert('Erro', err.response?.data?.message || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>✂️</Text>
          <Text style={styles.title}>Criar Conta</Text>
          <Text style={styles.subtitle}>Cadastre-se para agendar</Text>
        </View>

        <View style={styles.form}>
          {[
            { label: 'Nome completo', key: 'name', placeholder: 'Seu nome', type: 'default' },
            { label: 'E-mail', key: 'email', placeholder: 'seu@email.com', type: 'email-address' },
            { label: 'Telefone', key: 'phone', placeholder: '(11) 99999-9999', type: 'phone-pad' },
          ].map(field => (
            <View key={field.key}>
              <Text style={styles.label}>{field.label}</Text>
              <TextInput
                style={styles.input}
                placeholder={field.placeholder}
                placeholderTextColor="#9ca3af"
                value={(form as any)[field.key]}
                onChangeText={v => setForm({ ...form, [field.key]: v })}
                keyboardType={field.type as any}
                autoCapitalize={field.key === 'name' ? 'words' : 'none'}
              />
            </View>
          ))}

          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 6 caracteres"
            placeholderTextColor="#9ca3af"
            value={form.password}
            onChangeText={v => setForm({ ...form, password: v })}
            secureTextEntry
          />

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            <Text style={styles.btnText}>{loading ? 'Cadastrando...' : 'Criar Conta'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.link}>Já tem conta? <Text style={styles.linkBold}>Faça login</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 50, marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#ffffff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#9ca3af' },
  form: { backgroundColor: '#ffffff', borderRadius: 16, padding: 24 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
    color: '#111827', marginBottom: 16,
  },
  btn: {
    backgroundColor: '#b5710b', borderRadius: 10,
    paddingVertical: 14, alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  btnText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  link: { textAlign: 'center', fontSize: 14, color: '#6b7280' },
  linkBold: { color: '#b5710b', fontWeight: '600' },
});
