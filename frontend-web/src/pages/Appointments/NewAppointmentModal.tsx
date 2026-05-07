import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function NewAppointmentModal({ onClose, onCreated }: Props) {
  const [form, setForm] = useState({ barberId: '', serviceId: '', date: '', time: '', notes: '' });
  const [barbers, setBarbers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/users/barbers').then(r => setBarbers(r.data));
    api.get('/services?active=true').then(r => setServices(r.data));
  }, []);

  useEffect(() => {
    if (form.barberId && form.date) {
      api.get(`/appointments/available-slots?date=${form.date}&barberId=${form.barberId}`)
        .then(r => setSlots(r.data.slots || []));
    } else {
      setSlots([]);
    }
  }, [form.barberId, form.date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/appointments', form);
      toast.success('Agendamento criado com sucesso!');
      onCreated();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro ao criar agendamento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold">Novo Agendamento</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Barbeiro</label>
            <select
              className="input"
              value={form.barberId}
              onChange={e => setForm({ ...form, barberId: e.target.value, time: '' })}
              required
            >
              <option value="">Selecionar barbeiro...</option>
              {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Serviço</label>
            <select
              className="input"
              value={form.serviceId}
              onChange={e => setForm({ ...form, serviceId: e.target.value })}
              required
            >
              <option value="">Selecionar serviço...</option>
              {services.map(s => (
                <option key={s.id} value={s.id}>{s.name} — R$ {s.price.toFixed(2)} ({s.duration}min)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
            <input
              type="date"
              className="input"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value, time: '' })}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          {slots.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Horário disponível</label>
              <div className="grid grid-cols-4 gap-2">
                {slots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setForm({ ...form, time: slot })}
                    className={`py-2 text-sm rounded-lg border transition-colors ${
                      form.time === slot
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-primary-400'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          )}
          {form.barberId && form.date && slots.length === 0 && (
            <p className="text-sm text-red-500">Nenhum horário disponível para esta data</p>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observações (opcional)</label>
            <textarea
              className="input resize-none"
              rows={2}
              placeholder="Alguma preferência especial..."
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading || !form.time}>
              {loading ? 'Agendando...' : 'Confirmar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
