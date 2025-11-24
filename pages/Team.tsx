import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Badge, Input } from '../components/Common';
import { User, UserRole, Product } from '../types';
import { supabase } from '../src/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { ShieldCheck, ShieldAlert, UserCheck, UserX, Edit, Trash2, Phone, Mail, Plus, X, Package, ArrowRight, ArrowLeft, Camera, User as UserIcon } from 'lucide-react';
import { formatUserRole } from '../src/utils/helpers';

const Team: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { products, transferStockToTechnician, returnStockFromTechnicianToWarehouse } = useData();
  
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [formData, setFormData] = useState<any>({});

  // Inventory Modal State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [transferQty, setTransferQty] = useState(1);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    fetchUsers();
  }, []);

  const handleOpenUserModal = (user?: any) => {
    if (user) {
      setFormData(user);
    } else {
      setFormData({
        role: UserRole.TECHNICIAN,
        is_approved: true,
        commissionConfig: { serviceCommissionRate: 0, productCommissionRate: 0 }
      });
    }
    setIsUserModalOpen(true);
  };

  const handleOpenInventoryModal = (user: any) => {
    setSelectedUser(user);
    setIsInventoryModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar_url: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.id) { // Update
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: formData.first_name,
          last_name: formData.last_name,
          phone: formData.phone,
          role: formData.role,
          commissionConfig: formData.commissionConfig,
          avatar_url: formData.avatar_url
        })
        .eq('id', formData.id);
      if (error) alert('Erro ao atualizar usuário.');
    } else { // Create
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            first_name: formData.first_name,
            last_name: formData.last_name,
            role: formData.role,
            is_approved: true,
            avatar_url: formData.avatar_url
          }
        }
      });
      if (error) alert(`Erro ao criar usuário: ${error.message}`);
    }
    
    setIsUserModalOpen(false);
    fetchUsers(); // Refresh list
  };

  const handleUpdateApproval = async (userId: string, is_approved: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_approved }).eq('id', userId);
    if (error) alert('Erro ao atualizar status.');
    else fetchUsers();
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('A exclusão de um usuário é uma ação crítica e deve ser feita com cuidado. Por segurança, esta ação deve ser realizada por uma função de servidor. Este botão simula a remoção da lista.')) {
      setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  const handleTransfer = () => {
    if (!selectedUser || !selectedProductId || transferQty <= 0) return;
    transferStockToTechnician(selectedUser.id, selectedProductId, transferQty);
    // Simular atualização local para feedback imediato
    const updatedUser = { ...selectedUser };
    if (!updatedUser.vehicleInventory) updatedUser.vehicleInventory = [];
    const itemIndex = updatedUser.vehicleInventory.findIndex((i: any) => i.productId === selectedProductId);
    if (itemIndex > -1) {
      updatedUser.vehicleInventory[itemIndex].quantity += transferQty;
    } else {
      updatedUser.vehicleInventory.push({ productId: selectedProductId, quantity: transferQty });
    }
    setSelectedUser(updatedUser);
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleReturn = (productId: string, quantity: number) => {
    if (!selectedUser) return;
    returnStockFromTechnicianToWarehouse(selectedUser.id, productId, quantity);
    // Simular atualização local
    const updatedUser = { ...selectedUser };
    updatedUser.vehicleInventory = updatedUser.vehicleInventory.map((i: any) => 
      i.productId === productId ? { ...i, quantity: i.quantity - quantity } : i
    ).filter((i: any) => i.quantity > 0);
    setSelectedUser(updatedUser);
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  if (loading) return <p>Carregando equipe...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  const usersToDisplay = isAdmin ? users : users.filter(u => u.id === currentUser?.id);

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
        {isAdmin && (
          <Button onClick={() => handleOpenUserModal()}>
            <Plus className="w-4 h-4 mr-2" /> Novo Usuário
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {usersToDisplay.map(user => (
          <Card key={user.id} className="flex flex-col text-center p-0 overflow-hidden">
            <div className="p-6">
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

              <img src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}`} alt={user.name} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md mb-4 mx-auto" />
              <h3 className="font-bold text-gray-900 text-lg">{`${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email}</h3>
              
              <Badge className="mt-2 bg-blue-100 text-blue-800 border-blue-200">{formatUserRole(user.role)}</Badge>
              
              <div className="mt-4 w-full space-y-2 text-left border-t pt-4">
                <div className="flex items-center gap-2 text-sm text-gray-600"><Mail className="w-4 h-4 text-gray-400" />{user.email}</div>
                <div className="flex items-center gap-2 text-sm text-gray-600"><Phone className="w-4 h-4 text-gray-400" />{user.phone || 'Não informado'}</div>
              </div>
            </div>

            {isAdmin && (
              <div className="mt-auto bg-gray-50 p-3 border-t grid grid-cols-2 gap-2">
                {!user.is_approved ? (
                  <Button variant="primary" size="sm" className="w-full" onClick={() => handleUpdateApproval(user.id, true)}>
                    <UserCheck className="w-4 h-4 mr-2" /> Aprovar
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" className="w-full" onClick={() => handleUpdateApproval(user.id, false)}>
                    <UserX className="w-4 h-4 mr-2" /> Revogar
                  </Button>
                )}
                <Button variant="secondary" size="sm" className="w-full" onClick={() => handleOpenInventoryModal(user)}>
                  <Package className="w-4 h-4 mr-2" /> Estoque
                </Button>
                <Button variant="secondary" size="sm" onClick={() => handleOpenUserModal(user)}><Edit className="w-4 h-4 mr-2" /> Editar</Button>
                <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => handleDeleteUser(user.id)}><Trash2 className="w-4 h-4 mr-2" /> Excluir</Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* User Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <Card className="w-full max-w-lg" title={formData.id ? 'Editar Usuário' : 'Novo Usuário'} action={<button onClick={() => setIsUserModalOpen(false)}><X /></button>}>
            <form onSubmit={handleSaveUser} className="space-y-4">
              <div className="flex flex-col items-center justify-center">
                <div 
                    className="relative w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer group overflow-hidden hover:border-emerald-500 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                >
                    {formData.avatar_url ? (
                        <img src={formData.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        <UserIcon className="w-8 h-8 text-gray-400" />
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-6 h-6 text-white" />
                    </div>
                </div>
                <span className="text-xs text-gray-500 mt-2">Foto de Perfil (Opcional)</span>
                <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handlePhotoUpload}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input label="Nome" value={formData.first_name || ''} onChange={e => setFormData({...formData, first_name: e.target.value})} required />
                <Input label="Sobrenome" value={formData.last_name || ''} onChange={e => setFormData({...formData, last_name: e.target.value})} required />
              </div>
              <Input label="Email" type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} required disabled={!!formData.id} />
              {!formData.id && <Input label="Senha" type="password" value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} required />}
              <Input label="Telefone" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Função</label>
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full rounded-lg border border-gray-300 p-2">
                  <option value={UserRole.TECHNICIAN}>Técnico</option>
                  <option value={UserRole.ADMIN}>Administrador</option>
                  <option value={UserRole.CLIENT}>Cliente</option>
                </select>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Comissões</h4>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="% Mão de Obra" type="number" value={formData.commissionConfig?.serviceCommissionRate || 0} onChange={e => setFormData({...formData, commissionConfig: {...formData.commissionConfig, serviceCommissionRate: parseFloat(e.target.value)}})} />
                  <Input label="% Produtos" type="number" value={formData.commissionConfig?.productCommissionRate || 0} onChange={e => setFormData({...formData, commissionConfig: {...formData.commissionConfig, productCommissionRate: parseFloat(e.target.value)}})} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setIsUserModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Inventory Modal */}
      {isInventoryModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <Card className="w-full max-w-2xl" title={`Estoque de ${selectedUser.first_name}`} action={<button onClick={() => setIsInventoryModalOpen(false)}><X /></button>}>
            <div className="grid grid-cols-2 gap-6">
              {/* Transferir para o técnico */}
              <div className="space-y-4 p-4 border rounded-lg">
                <h4 className="font-bold flex items-center gap-2"><ArrowRight className="text-emerald-500"/> Transferir para o Veículo</h4>
                <select className="w-full rounded-lg border border-gray-300 p-2" value={selectedProductId} onChange={e => setSelectedProductId(e.target.value)}>
                  <option value="">Selecione um produto...</option>
                  {products.map((p: Product) => <option key={p.id} value={p.id}>{p.name} (Estoque: {p.totalQuantity})</option>)}
                </select>
                <Input type="number" label="Quantidade" value={transferQty} onChange={e => setTransferQty(parseInt(e.target.value))} min="1" />
                <Button onClick={handleTransfer} className="w-full">Transferir</Button>
              </div>
              {/* Estoque do técnico */}
              <div className="space-y-2 p-4 border rounded-lg bg-gray-50">
                <h4 className="font-bold flex items-center gap-2"><Package /> Itens no Veículo</h4>
                {(!selectedUser.vehicleInventory || selectedUser.vehicleInventory.length === 0) ? <p className="text-sm text-gray-500">Nenhum item.</p> : (
                  <ul className="divide-y">
                    {selectedUser.vehicleInventory.map((item: any) => {
                      const product = products.find((p: Product) => p.id === item.productId);
                      return (
                        <li key={item.productId} className="py-2 flex justify-between items-center">
                          <div>
                            <p className="font-medium text-sm">{product?.name}</p>
                            <p className="text-xs text-gray-500">Qtd: {item.quantity}</p>
                          </div>
                          <Button size="sm" variant="ghost" onClick={() => handleReturn(item.productId, item.quantity)} title="Devolver ao estoque central">
                            <ArrowLeft className="w-4 h-4 text-blue-500"/>
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Team;