import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import api from '../../api/axios';

interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
}

export default function ServicesScreen({ navigation }: any) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = () => api.get('/services?active=true').then(r => setServices(r.data));

  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Nossos Serviços</Text>
        <Text style={styles.headerSub}>{services.length} serviço(s) disponíveis</Text>
      </View>

      <View style={styles.list}>
        {loading ? (
          <Text style={styles.loadingText}>Carregando...</Text>
        ) : (
          services.map(s => (
            <View key={s.id} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.serviceName}>{s.name}</Text>
                <Text style={styles.servicePrice}>R$ {s.price.toFixed(2)}</Text>
              </View>
              {s.description ? <Text style={styles.serviceDesc}>{s.description}</Text> : null}
              <View style={styles.cardBottom}>
                <Text style={styles.serviceDuration}>⏱ {s.duration} minutos</Text>
                <TouchableOpacity
                  style={styles.bookBtn}
                  onPress={() => navigation.navigate('BookAppointment', { serviceId: s.id })}
                >
                  <Text style={styles.bookBtnText}>Agendar</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { backgroundColor: '#111827', padding: 20, paddingTop: 16, paddingBottom: 24 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#ffffff' },
  headerSub: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  list: { padding: 16 },
  loadingText: { textAlign: 'center', color: '#9ca3af', marginTop: 40 },
  card: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  serviceName: { fontSize: 16, fontWeight: '700', color: '#111827', flex: 1 },
  servicePrice: { fontSize: 18, fontWeight: '700', color: '#b5710b' },
  serviceDesc: { fontSize: 13, color: '#6b7280', marginBottom: 12 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  serviceDuration: { fontSize: 13, color: '#9ca3af' },
  bookBtn: { backgroundColor: '#b5710b', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  bookBtnText: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
});
