import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../api/axios';

interface Appointment {
  id: string;
  date: string;
  time: string;
  status: string;
  notes: string;
  service: { name: string; price: number; duration: number } | null;
  barber: { name: string } | null;
}

const statusColors: Record<string, string> = {
  pending: '#f59e0b', confirmed: '#3b82f6', completed: '#10b981', cancelled: '#ef4444',
};
const statusLabels: Record<string, string> = {
  pending: 'Pendente', confirmed: 'Confirmado', completed: 'Concluído', cancelled: 'Cancelado',
};

export default function MyAppointmentsScreen({ navigation }: any) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const { data } = await api.get('/appointments');
    setAppointments(data.sort((a: Appointment, b: Appointment) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)));
  };

  useFocusEffect(useCallback(() => {
    load().finally(() => setLoading(false));
  }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleCancel = (id: string) => {
    Alert.alert('Cancelar agendamento', 'Tem certeza que deseja cancelar?', [
      { text: 'Não', style: 'cancel' },
      {
        text: 'Sim, cancelar', style: 'destructive',
        onPress: async () => {
          await api.put(`/appointments/${id}/status`, { status: 'cancelled' });
          load();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Meus Agendamentos</Text>
        <Text style={styles.headerSub}>{appointments.length} agendamento(s)</Text>
      </View>

      <View style={styles.list}>
        {loading ? (
          <Text style={styles.loadingText}>Carregando...</Text>
        ) : appointments.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyTitle}>Nenhum agendamento</Text>
            <Text style={styles.emptyText}>Agende seu horário agora!</Text>
            <TouchableOpacity
              style={styles.bookBtn}
              onPress={() => navigation.navigate('BookAppointment')}
            >
              <Text style={styles.bookBtnText}>Agendar Horário</Text>
            </TouchableOpacity>
          </View>
        ) : (
          appointments.map(a => (
            <View key={a.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardDate}>{formatDate(a.date)} às {a.time}</Text>
                  <Text style={styles.cardService}>{a.service?.name}</Text>
                </View>
                <Text style={[styles.statusBadge, { color: statusColors[a.status] }]}>
                  {statusLabels[a.status]}
                </Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardBarber}>✂️ {a.barber?.name}</Text>
                {a.service && (
                  <>
                    <Text style={styles.cardPrice}>R$ {a.service.price.toFixed(2)}</Text>
                    <Text style={styles.cardDuration}>⏱ {a.service.duration}min</Text>
                  </>
                )}
              </View>
              {a.notes ? <Text style={styles.cardNotes}>💬 {a.notes}</Text> : null}
              {a.status === 'pending' && (
                <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(a.id)}>
                  <Text style={styles.cancelBtnText}>Cancelar agendamento</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { backgroundColor: '#111827', padding: 20, paddingTop: 16, paddingBottom: 24 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#ffffff' },
  headerSub: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  list: { padding: 16 },
  loadingText: { textAlign: 'center', color: '#9ca3af', marginTop: 40 },
  empty: { alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#374151', marginBottom: 6 },
  emptyText: { fontSize: 14, color: '#9ca3af', marginBottom: 20 },
  bookBtn: { backgroundColor: '#b5710b', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  bookBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  card: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardDate: { fontSize: 15, fontWeight: '700', color: '#111827' },
  cardService: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  statusBadge: { fontSize: 12, fontWeight: '700' },
  cardBody: { flexDirection: 'row', gap: 16, marginBottom: 4 },
  cardBarber: { fontSize: 13, color: '#374151', flex: 1 },
  cardPrice: { fontSize: 14, fontWeight: '700', color: '#b5710b' },
  cardDuration: { fontSize: 12, color: '#9ca3af' },
  cardNotes: { fontSize: 12, color: '#6b7280', marginTop: 6, fontStyle: 'italic' },
  cancelBtn: {
    marginTop: 12, borderWidth: 1, borderColor: '#ef4444',
    borderRadius: 8, paddingVertical: 8, alignItems: 'center',
  },
  cancelBtnText: { color: '#ef4444', fontSize: 13, fontWeight: '600' },
});
