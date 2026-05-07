import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  active: boolean;
  createdAt: string;
}

const roleLabels: Record<string, string> = { admin: 'Admin', barber: 'Barbeiro', client: 'Cliente' };
const roleColors: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-800',
  barber: 'bg-blue-100 text-blue-800',
  client: 'bg-green-100 text-green-800',
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');

  const load = (role?: string) => {
    const params = role ? `?role=${role}` : '';
    api.get(`/users${params}`).then(r => setUsers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleRoleFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoleFilter(e.target.value);
    load(e.target.value || undefined);
  };

  const handleToggle = async (user: User) => {
    await api.put(`/users/${user.id}`, { active: !user.active });
    toast.success(user.active ? 'Usuário desativado' : 'Usuário ativado');
    load(roleFilter || undefined);
  };

  const handleRoleChange = async (id: string, role: string) => {
    await api.put(`/users/${id}`, { role });
    toast.success('Role atualizado');
    load(roleFilter || undefined);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuários</h1>
          <p className="text-gray-500">{users.length} usuário(s)</p>
        </div>
        <select className="input w-auto" value={roleFilter} onChange={handleRoleFilter}>
          <option value="">Todos</option>
          <option value="admin">Admin</option>
          <option value="barber">Barbeiros</option>
          <option value="client">Clientes</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Carregando...</div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Usuário</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Role</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Telefone</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Status</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className={!u.active ? 'opacity-50' : ''}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      className={`text-xs px-2 py-1 rounded-full font-medium ${roleColors[u.role]} border-0 cursor-pointer`}
                      value={u.role}
                      onChange={e => handleRoleChange(u.id, e.target.value)}
                    >
                      <option value="admin">Admin</option>
                      <option value="barber">Barbeiro</option>
                      <option value="client">Cliente</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.phone || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                      {u.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggle(u)}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      {u.active ? 'Desativar' : 'Ativar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
