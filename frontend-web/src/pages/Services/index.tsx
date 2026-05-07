import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../contexts/AuthContext';

interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  active: boolean;
}

const empty = { name: '', description: '', duration: 30, price: 0 };

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(empty);
  const [showForm, setShowForm] = useState(false);
  const { isAdmin } = useAuth();

  const load = () => {
    api.get('/services').then(r => setServices(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openEdit = (s: Service) => {
    setEditing(s);
    setForm({ name: s.name, description: s.description, duration: s.duration, price: s.price });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/services/${editing.id}`, form);
        toast.success('Serviço atualizado');
      } else {
        await api.post('/services', form);
        toast.success('Serviço criado');
      }
      setShowForm(false);
      setEditing(null);
      setForm(empty);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro');
    }
  };

  const handleToggle = async (s: Service) => {
    await api.put(`/services/${s.id}`, { active: !s.active });
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir serviço?')) return;
    await api.delete(`/services/${id}`);
    toast.success('Serviço removido');
    load();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Serviços</h1>
          <p className="text-gray-500">{services.filter(s => s.active).length} ativos</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => { setShowForm(true); setEditing(null); setForm(empty); }}>
            + Novo Serviço
          </button>
        )}
      </div>

      {showForm && isAdmin && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">{editing ? 'Editar Serviço' : 'Novo Serviço'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
              <input type="text" className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <input type="text" className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duração (minutos)</label>
              <input type="number" className="input" value={form.duration} onChange={e => setForm({ ...form, duration: +e.target.value })} required min={1} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$)</label>
              <input type="number" className="input" value={form.price} onChange={e => setForm({ ...form, price: +e.target.value })} required min={0} step={0.01} />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancelar</button>
              <button type="submit" className="btn-primary">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(s => (
            <div key={s.id} className={`card ${!s.active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{s.name}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{s.description}</p>
                </div>
                {!s.active && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">Inativo</span>}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-4 text-sm">
                  <span className="font-bold text-primary-600">R$ {s.price.toFixed(2)}</span>
                  <span className="text-gray-500">⏱ {s.duration}min</span>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)} className="text-sm text-blue-600 hover:underline">Editar</button>
                    <button onClick={() => handleToggle(s)} className="text-sm text-gray-500 hover:underline">
                      {s.active ? 'Desativar' : 'Ativar'}
                    </button>
                    <button onClick={() => handleDelete(s.id)} className="text-sm text-red-500 hover:underline">Excluir</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
