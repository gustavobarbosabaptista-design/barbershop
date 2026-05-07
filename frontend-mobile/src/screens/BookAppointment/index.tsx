import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, TextInput,
} from 'react-native';
import api from '../../api/axios';

type Step = 'service' | 'barber' | 'datetime' | 'confirm';

export default function BookAppointmentScreen({ navigation, route }: any) {
  const [step, setStep] = useState<Step>(route.params?.serviceId ? 'barber' : 'service');
  const [services, setServices] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [slots, setSlots] = useState<string[]>([]);

  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedBarber, setSelectedBarber] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/services?active=true').then(r => {
      setServices(r.data);
      if (route.params?.serviceId) {
        const svc = r.data.find((s: any) => s.id === route.params.serviceId);
        if (svc) setSelectedService(svc);
      }
    });
    api.get('/users/barbers').then(r => setBarbers(r.data));
  }, []);

  useEffect(() => {
    if (selectedBarber && selectedDate) {
      api.get(`/appointments/available-slots?date=${selectedDate}&barberId=${selectedBarber.id}`)
        .then(r => setSlots(r.data.slots || []));
    }
  }, [selectedBarber, selectedDate]);

  const getMinDate = () => new Date().toISOString().split('T')[0];

  const handleConfirm = async () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }
    setLoading(true);
    try {
      await api.post('/appointments', {
        serviceId: selectedService.id,
        barberId: selectedBarber.id,
        date: selectedDate,
        time: selectedTime,
        notes,
      });
      Alert.alert('Sucesso! 🎉', 'Agendamento realizado com sucesso!', [
        { text: 'OK', onPress: () => navigation.navigate('MyAppointments') },
      ]);
    } catch (err: any) {
      Alert.alert('Erro', err.response?.data?.message || 'Erro ao agendar');
    } finally {
      setLoading(false);
    }
  };

  const steps: Step[] = ['service', 'barber', 'datetime', 'confirm'];
  const stepLabels: Record<Step, string> = { service: 'Serviço', barber: 'Barbeiro', datetime: 'Data/Hora', confirm: 'Confirmar' };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {/* Progress */}
      <View style={styles.progress}>
        {steps.map((s, i) => (
          <React.Fragment key={s}>
            <View style={[styles.stepDot, step === s && styles.stepDotActive, steps.indexOf(step) > i && styles.stepDotDone]}>
              <Text style={[styles.stepNum, (step === s || steps.indexOf(step) > i) && styles.stepNumActive]}>
                {steps.indexOf(step) > i ? '✓' : i + 1}
              </Text>
            </View>
            {i < steps.length - 1 && (
              <View style={[styles.stepLine, steps.indexOf(step) > i && styles.stepLineDone]} />
            )}
          </React.Fragment>
        ))}
      </View>
      <Text style={styles.stepLabel}>{stepLabels[step]}</Text>

      {/* Step 1: Service */}
      {step === 'service' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escolha o serviço</Text>
          {services.map(s => (
            <TouchableOpacity
              key={s.id}
              style={[styles.optionCard, selectedService?.id === s.id && styles.optionCardActive]}
              onPress={() => { setSelectedService(s); setStep('barber'); }}
            >
              <View style={styles.optionRow}>
                <Text style={styles.optionName}>{s.name}</Text>
                <Text style={styles.optionPrice}>R$ {s.price.toFixed(2)}</Text>
              </View>
              <Text style={styles.optionSub}>{s.duration} minutos</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Step 2: Barber */}
      {step === 'barber' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escolha o barbeiro</Text>
          {barbers.map(b => (
            <TouchableOpacity
              key={b.id}
              style={[styles.optionCard, selectedBarber?.id === b.id && styles.optionCardActive]}
              onPress={() => { setSelectedBarber(b); setStep('datetime'); }}
            >
              <View style={styles.barberAvatar}>
                <Text style={styles.barberAvatarText}>{b.name.charAt(0)}</Text>
              </View>
              <Text style={styles.optionName}>{b.name}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep('service')}>
            <Text style={styles.backBtnText}>← Voltar</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Step 3: Date/Time */}
      {step === 'datetime' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escolha a data</Text>
          <Text style={styles.dateHint}>Formato: AAAA-MM-DD (ex: {getMinDate()})</Text>
          <TextInput
            style={styles.dateInput}
            value={selectedDate}
            onChangeText={v => { setSelectedDate(v); setSelectedTime(''); }}
            placeholder={getMinDate()}
            placeholderTextColor="#9ca3af"
            maxLength={10}
          />

          {slots.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Horários disponíveis</Text>
              <View style={styles.slotsGrid}>
                {slots.map(slot => (
                  <TouchableOpacity
                    key={slot}
                    style={[styles.slotBtn, selectedTime === slot && styles.slotBtnActive]}
                    onPress={() => setSelectedTime(slot)}
                  >
                    <Text style={[styles.slotText, selectedTime === slot && styles.slotTextActive]}>{slot}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {selectedDate && slots.length === 0 && (
            <Text style={styles.noSlots}>Nenhum horário disponível para esta data</Text>
          )}

          <View style={styles.navRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep('barber')}>
              <Text style={styles.backBtnText}>← Voltar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.nextBtn, !selectedTime && styles.nextBtnDisabled]}
              disabled={!selectedTime}
              onPress={() => setStep('confirm')}
            >
              <Text style={styles.nextBtnText}>Próximo →</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Step 4: Confirm */}
      {step === 'confirm' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Confirmar agendamento</Text>
          <View style={styles.summaryCard}>
            <SummaryRow label="Serviço" value={selectedService?.name} />
            <SummaryRow label="Preço" value={`R$ ${selectedService?.price?.toFixed(2)}`} />
            <SummaryRow label="Duração" value={`${selectedService?.duration} minutos`} />
            <SummaryRow label="Barbeiro" value={selectedBarber?.name} />
            <SummaryRow label="Data" value={formatDate(selectedDate)} />
            <SummaryRow label="Horário" value={selectedTime} />
          </View>

          <Text style={styles.label}>Observações (opcional)</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Alguma preferência especial..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity
            style={[styles.confirmBtn, loading && styles.confirmBtnDisabled]}
            onPress={handleConfirm}
            disabled={loading}
          >
            <Text style={styles.confirmBtnText}>{loading ? 'Agendando...' : '✅ Confirmar Agendamento'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backBtn} onPress={() => setStep('datetime')}>
            <Text style={styles.backBtnText}>← Voltar</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={summaryStyles.row}>
      <Text style={summaryStyles.label}>{label}</Text>
      <Text style={summaryStyles.value}>{value}</Text>
    </View>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr || dateStr.length < 10) return dateStr;
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

const summaryStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  label: { fontSize: 14, color: '#6b7280' },
  value: { fontSize: 14, fontWeight: '600', color: '#111827' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  progress: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, paddingHorizontal: 24 },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#e5e7eb', alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: '#b5710b' },
  stepDotDone: { backgroundColor: '#10b981' },
  stepNum: { fontSize: 14, fontWeight: '700', color: '#9ca3af' },
  stepNumActive: { color: '#ffffff' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#e5e7eb', marginHorizontal: 4 },
  stepLineDone: { backgroundColor: '#10b981' },
  stepLabel: { textAlign: 'center', fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 8 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 12 },
  optionCard: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 16, marginBottom: 10,
    borderWidth: 2, borderColor: '#f3f4f6',
  },
  optionCardActive: { borderColor: '#b5710b', backgroundColor: '#fdf8ee' },
  optionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  optionName: { fontSize: 15, fontWeight: '600', color: '#111827', flex: 1 },
  optionPrice: { fontSize: 16, fontWeight: '700', color: '#b5710b' },
  optionSub: { fontSize: 13, color: '#9ca3af', marginTop: 4 },
  barberAvatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#b5710b',
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  barberAvatarText: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  dateHint: { fontSize: 12, color: '#9ca3af', marginBottom: 8 },
  dateInput: {
    backgroundColor: '#ffffff', borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db',
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: '#111827',
  },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotBtn: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8,
    borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#ffffff',
  },
  slotBtnActive: { backgroundColor: '#b5710b', borderColor: '#b5710b' },
  slotText: { fontSize: 14, color: '#374151' },
  slotTextActive: { color: '#ffffff', fontWeight: '600' },
  noSlots: { color: '#ef4444', fontSize: 14, marginTop: 12 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  backBtn: { padding: 12 },
  backBtnText: { color: '#6b7280', fontSize: 14 },
  nextBtn: { backgroundColor: '#b5710b', borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  summaryCard: { backgroundColor: '#ffffff', borderRadius: 12, padding: 16, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 6, marginTop: 8 },
  notesInput: {
    backgroundColor: '#ffffff', borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db',
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#111827',
    minHeight: 80, textAlignVertical: 'top', marginBottom: 20,
  },
  confirmBtn: { backgroundColor: '#b5710b', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});
