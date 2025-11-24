import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../components/Common';
import { User, UserRole } from '../types';
import { supabase } from '../src/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, ShieldAlert, UserCheck, UserX, Edit, Trash2, Phone, Mail } from 'lucide-react';

const Team: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = currentUser?.role === UserRole.ADMIN;

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {
      setError('Erro ao carregar usuários.');
      console.error(error);
    } else {
      setUsers(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    } else if (currentUser) {
      // Se não for admin, mostra apenas o próprio perfil
      setUsers([currentUser]);
      setLoading(false);
    }
  }, [isAdmin, currentUser]);

  const handleUpdateUser = async (userId: string, updates: { role?: UserRole; is_approved?: boolean }) => {
    const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
    if (error) {
      alert('Erro ao atualizar usuário.');
    } else {
      // Atualiza a lista local para refletir a mudança instantaneamente
      setUsers(prevUsers => prevUsers.map(u => u.id === userId ? { ...u, ...updates } : u));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário? Esta ação é irreversível.')) {
      // No Supabase, a exclusão de usuários deve ser feita no lado do servidor por segurança.
      // Por enquanto, vamos apenas simular a remoção da lista.
      alert('A exclusão de usuários deve ser configurada com uma Edge Function por segurança. Removendo da lista localmente.');
      setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));
    }
  };

  if (loading) return <p>Carregando equipe...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin ? 'Gerenciamento de Usuários' : 'Meu Perfil'}
          </h1>
          <p className="text-gray-500">
            {isAdmin ? 'Aprove, remova e altere as funções dos usuários do sistema.' : 'Visualize seus dados.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => (
          <Card key={user.id} className="flex flex-col text-center p-6 relative group">
            <div className="absolute top-4 right-4">
              {user.is_approved ? (
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Aprovado
                </Badge>
              ) : (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> Pendente
                </Badge>
              )}
            </div>

            <img src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}`} alt={user.name} className="w-20 h-20 rounded-full object-cover border-4 border-gray-50 mb-4 mx-auto" />
            <h3 className="font-bold text-gray-900 text-lg">{`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email}</h3>
            
            {isAdmin ? (
              <select
                value={user.role}
                onChange={(e) => handleUpdateUser(user.id, { role: e.target.value as UserRole })}
                className="mt-2 bg-gray-100 text-gray-800 border-gray-200 rounded-full text-xs font-bold px-3 py-1 mx-auto appearance-none text-center"
              >
                <option value={UserRole.ADMIN}>Administrador</option>
                <option value={UserRole.TECHNICIAN}>Técnico</option>
                <option value={UserRole.CLIENT}>Cliente</option>
              </select>
            ) : (
              <Badge className="mt-2 bg-blue-100 text-blue-800 border-blue-200">{user.role}</Badge>
            )}
            
            <div className="mt-4 w-full space-y-2 text-left border-t pt-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-gray-400" />
                {user.email}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" />
                {user.phone || 'Não informado'}
              </div>
            </div>

            {isAdmin && user.id !== currentUser?.id && (
              <div className="mt-6 flex gap-2 border-t pt-4">
                {user.is_approved ? (
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => handleUpdateUser(user.id, { is_approved: false })}>
                    <UserX className="w-4 h-4 mr-2" /> Revogar
                  </Button>
                ) : (
                  <Button variant="primary" size="sm" className="flex-1" onClick={() => handleUpdateUser(user.id, { is_approved: true })}>
                    <UserCheck className="w-4 h-4 mr-2" /> Aprovar
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => handleDeleteUser(user.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Team;