import React, { useState, useEffect } from 'react';
import api from '../../api/axios';

interface DashboardData {
  date: string;
  stats: {
    total: number;
    today: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  totalClients: number;
  totalBarbers: number;
  totalServices: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/barbershop/dashboard')
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="p-8 flex items-center justify-center">
      <div className="text-gray-500">Carregando...</div>
    </div>
  );

  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 capitalize">{today}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Agendamentos Hoje" value={data?.stats.today ?? 0} icon="📅" color="blue" />
        <StatCard label="Pendentes" value={data?.stats.pending ?? 0} icon="⏳" color="yellow" />
        <StatCard label="Confirmados" value={data?.stats.confirmed ?? 0} icon="✅" color="green" />
        <StatCard label="Concluídos" value={data?.stats.completed ?? 0} icon="🏆" color="purple" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <InfoCard label="Total de Clientes" value={data?.totalClients ?? 0} icon="👥" />
        <InfoCard label="Barbeiros Ativos" value={data?.totalBarbers ?? 0} icon="💈" />
        <InfoCard label="Serviços Ativos" value={data?.totalServices ?? 0} icon="✂️" />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: any) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    green: 'bg-green-50 text-green-700',
    purple: 'bg-purple-50 text-purple-700',
  };
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value, icon }: any) {
  return (
    <div className="card flex items-center gap-4">
      <div className="text-3xl">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
