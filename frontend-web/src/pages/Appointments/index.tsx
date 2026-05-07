import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import NewAppointmentModal from './NewAppointmentModal';

interface Appointment {
  id: string;
  date: string;
  time: string;
  status: string;
  notes: string;
  client: { name: string; phone: string; email: string } | null;
  barber: { name: string } | null;
  service: { name: string; price: number; duration: number } | null;
}

const statusOptions = ['pending', 'confirmed', 'completed', 'cancelled'] as const;
const statusLabels: Record<string, string> = {
  pending: 'Pendente', confirmed: 'Confirmado', completed: 'Concluído', cancelled: 'Cancelado',
};

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const { user, isAdmin, isBarber } = useAuth();

  const load = (date?: string) => {
    setLoading(true);
    const params = date ? `?date=${date}` : '';
    api.get(`/appointments${params}`)
      .then(r => setAppointments(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDateFilter = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDateFilter(e.target.value);
    load(e.target.value || undefined);
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast.success('Status atualizado');
      load(dateFilter || undefined);
    } catch {
      toast.error('Erro ao atualizar status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Confirmar exclusão?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Agendamento removido');
      load(dateFilter || undefined);
    } catch {
      toast.error('Erro ao remover');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agendamentos</h1>
          <p className="text-gray-500">{appointments.length} resultado(s)</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            className="input w-auto"
            value={dateFilter}
            onChange={handleDateFilter}
          />
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            + Novo Agendamento
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Carregando...</div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-5xl mb-3">📅</p>
          <p>Nenhum agendamento encontrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map(a => (
            <div key={a.id} className="card flex items-start justify-between gap-4">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Data/Hora</p>
                  <p className="font-semibold">{a.date} às {a.time}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Serviço</p>
                  <p className="font-medium">{a.service?.name || '-'}</p>
                  {a.service && <p className="text-xs text-gray-500">R$ {a.service.price.toFixed(2)} · {a.service.duration}min</p>}
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">{isAdmin || isBarber ? 'Cliente' : 'Barbeiro'}</p>
                  <p className="font-medium">{isAdmin || isBarber ? a.client?.name : a.barber?.name || '-'}</p>
                  {(isAdmin || isBarber) && a.client && <p className="text-xs text-gray-500">{a.client.phone}</p>}
                  {isAdmin && <p className="text-xs text-gray-400">Barbeiro: {a.barber?.name}</p>}
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Status</p>
                  <StatusBadge status={a.status} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                {(isAdmin || isBarber) && a.status !== 'cancelled' && a.status !== 'completed' && (
                  <select
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1"
                    value={a.status}
                    onChange={e => handleStatusChange(a.id, e.target.value)}
                  >
                    {statusOptions.map(s => (
                      <option key={s} value={s}>{statusLabels[s]}</option>
                    ))}
                  </select>
                )}
                {!isAdmin && a.status === 'pending' && (
                  <button
                    className="text-sm text-red-600 hover:underline"
                    onClick={() => handleStatusChange(a.id, 'cancelled')}
                  >
                    Cancelar
                  </button>
                )}
                {isAdmin && (
                  <button className="text-red-500 hover:text-red-700" onClick={() => handleDelete(a.id)}>
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <NewAppointmentModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); load(dateFilter || undefined); }}
        />
      )}
    </div>
  );
}
