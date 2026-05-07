import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';

interface Appointment {
  id: string;
  date: string;
  time: string;
  status: string;
  service: { name: string; price: number } | null;
  barber: { name: string } | null;
}

interface Barbershop {
  name: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
}

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  completed: '#10b981',
  cancelled: '#ef4444',
};
const statusLabels: Record<string, string> = {
  pending: 'Pendente', confirmed: 'Confirmado', completed: 'Concluído', cancelled: 'Cancelado',
};

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbershop, setBarbershop] = useState<Barbershop | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const today = new Date().toISOString().split('T')[0];
    const [apptRes, bsRes] = await Promise.all([
      api.get(`/appointments?date=${today}`),
      api.get('/barbershop'),
    ]);
    setAppointments(apptRes.data);
    setBarbershop(bsRes.data);
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const upcomingAppts = appointments.filter(a => a.status !== 'cancelled' && a.status !== 'completed');

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0]}! 👋</Text>
          <Text style={styles.subGreeting}>{barbershop?.name}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Info card */}
      {barbershop && (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📍 {barbershop.address}</Text>
          <Text style={styles.infoText}>⏰ {barbershop.openTime} às {barbershop.closeTime}</Text>
          <Text style={styles.infoText}>📞 {barbershop.phone}</Text>
        </View>
      )}

      {/* CTA Button */}
      <TouchableOpacity
        style={styles.bookBtn}
        onPress={() => navigation.navigate('BookAppointment')}
      >
        <Text style={styles.bookBtnText}>✂️ Agendar Horário</Text>
      </TouchableOpacity>

      {/* Today's Appointments */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Agendamentos de hoje</Text>
        {upcomingAppts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Nenhum agendamento hoje</Text>
          </View>
        ) : (
          upcomingAppts.map(a => (
            <View key={a.id} style={styles.apptCard}>
              <View style={styles.apptRow}>
                <View>
                  <Text style={styles.apptTime}>{a.time}</Text>
                  <Text style={styles.apptService}>{a.service?.name}</Text>
                  <Text style={styles.apptBarber}>Barbeiro: {a.barber?.name}</Text>
                </View>
                <View>
                  <Text style={[styles.apptStatus, { color: statusColors[a.status] }]}>
                    {statusLabels[a.status]}
                  </Text>
                  {a.service && (
                    <Text style={styles.apptPrice}>R$ {a.service.price.toFixed(2)}</Text>
                  )}
                </View>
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
  header: {
    backgroundColor: '#111827', padding: 20, paddingTop: 48,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  greeting: { fontSize: 20, fontWeight: 'bold', color: '#ffffff' },
  subGreeting: { fontSize: 14, color: '#9ca3af', marginTop: 2 },
  logoutBtn: { padding: 8 },
  logoutText: { color: '#b5710b', fontSize: 14, fontWeight: '600' },
  infoCard: {
    margin: 16, backgroundColor: '#ffffff', borderRadius: 12,
    padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  infoTitle: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  infoText: { fontSize: 13, color: '#6b7280', marginBottom: 3 },
  bookBtn: {
    margin: 16, marginTop: 4, backgroundColor: '#b5710b',
    borderRadius: 12, paddingVertical: 16, alignItems: 'center',
  },
  bookBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  section: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 12 },
  emptyCard: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 24,
    alignItems: 'center', borderWidth: 1, borderColor: '#f3f4f6',
  },
  emptyText: { color: '#9ca3af', fontSize: 14 },
  apptCard: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  apptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  apptTime: { fontSize: 20, fontWeight: '700', color: '#111827' },
  apptService: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 2 },
  apptBarber: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  apptStatus: { fontSize: 13, fontWeight: '600', textAlign: 'right' },
  apptPrice: { fontSize: 14, fontWeight: '700', color: '#b5710b', textAlign: 'right', marginTop: 4 },
});
