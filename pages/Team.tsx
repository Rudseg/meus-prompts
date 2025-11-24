import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Badge, Input } from '../components/Common';
import { User, UserRole, Product } from '../types';
import { supabase } from '../src/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { ShieldCheck, ShieldAlert, UserCheck, UserX, Edit, Trash2, Phone, Mail, Plus, X, Package, ArrowRight, ArrowLeft, Camera, User as UserIcon, Truck } from 'lucide-react';
import { formatUserRole } from '../src/utils/helpers';

const Team: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { products, transferStockToTechnician, returnStockFromTechnicianToWarehouse, technicians } = useData();
  
  // Modals State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<any>({});

  // Inventory Modal State
  const [inventoryTab, setInventoryTab] = useState<'supply' | 'return'>('supply');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [transferQty, setTransferQty] = useState(1);
  const [returnProductId, setReturnProductId] = useState('');
  const [returnQty, setReturnQty] = useState(1);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = currentUser?.role === UserRole.ADMIN;

  const handleOpenUserModal = (user?: any) => {
    if (user) {
      const [firstName, ...lastNameParts] = user.name ? user.name.split(' ') : ['', ''];
      const lastName = lastNameParts.join(' ');

      setFormData({
        ...user,
        first_name: user.first_name || firstName,
        last_name: user.last_name || lastName,
      });
    } else {
      setFormData({
        role: UserRole.TECHNICIAN,
        is_approved: true,
        commissionConfig: { serviceCommissionRate: 0, productCommissionRate: 0 }
      });
    }
    setIsUserModalOpen(true);
  };

  const handleOpenInventoryModal = (user: User) => {
    setSelectedUser(user);
    setInventoryTab('supply');
    setSelectedProductId('');
    setTransferQty(1);
    setReturnProductId('');
    setReturnQty(1);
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
  };

  const handleUpdateApproval = async (userId: string, is_approved: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_approved }).eq('id', userId);
    if (error) alert('Erro ao atualizar status.');
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('A exclusão de um usuário é uma ação crítica e deve ser feita com cuidado. Por segurança, esta ação deve ser realizada por uma função de servidor. Este botão simula a remoção da lista.')) {
      // UI-only removal for simulation
    }
  };

  const handleTransfer = async () => {
    if (!selectedUser || !selectedProductId || transferQty <= 0) return;
    await transferStockToTechnician(selectedUser.id, selectedProductId, transferQty);
    setSelectedProductId('');
    setTransferQty(1);
  };

  const handleReturn = async () => {
    if (!selectedUser || !returnProductId || returnQty <= 0) return;
    const itemInVehicle = selectedUser.vehicleInventory?.find(item => item.productId === returnProductId);
    if (!itemInVehicle || returnQty > itemInVehicle.quantity) {
        alert('Quantidade de devolução excede o estoque do veículo.');
        return;
    }
    await returnStockFromTechnicianToWarehouse(selectedUser.id, returnProductId, returnQty);
    setReturnProductId('');
    setReturnQty(1);
  };

  const usersToDisplay = isAdmin ? technicians : technicians.filter(u => u.id === currentUser?.id);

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

              <img src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name}`} alt={user.name} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md mb-4 mx-auto" />
              <h3 className="font-bold text-gray-900 text-lg">{user.name || user.email}</h3>
              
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

      {isInventoryModalOpen && selectedUser && (() => {
        const freshSelectedUser = technicians.find(t => t.id === selectedUser.id);
        if (!freshSelectedUser) return null;
        const totalItems = freshSelectedUser.vehicleInventory?.reduce((acc, item) => acc + item.quantity, 0) || 0;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Truck className="w-6 h-6 text-emerald-600" />
                  Gestão de Estoque - {freshSelectedUser.name}
                </h2>
                <button onClick={() => setIsInventoryModalOpen(false)}><X className="w-6 h-6 text-gray-400 hover:text-gray-600" /></button>
              </div>

              <div className="px-6 pt-4 border-b border-gray-200">
                <div className="flex gap-6">
                  <button onClick={() => setInventoryTab('supply')} className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium ${inventoryTab === 'supply' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    <ArrowRight className="w-4 h-4" /> Abastecer Veículo
                  </button>
                  <button onClick={() => setInventoryTab('return')} className={`flex items-center gap-2 pb-3 border-b-2 text-sm font-medium ${inventoryTab === 'return' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    <ArrowLeft className="w-4 h-4" /> Devolver ao Estoque
                  </button>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 bg-gray-50/50">
                {inventoryTab === 'supply' ? (
                  <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200 space-y-4">
                    <h3 className="font-bold text-emerald-800">Saída do Galpão → Carro</h3>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Produto Disponível no Galpão</label>
                      <select className="w-full rounded-lg border border-gray-300 p-2" value={selectedProductId} onChange={e => setSelectedProductId(e.target.value)}>
                        <option value="">Selecione um produto...</option>
                        {products.filter(p => p.totalQuantity > 0).map((p: Product) => <option key={p.id} value={p.id}>{p.name} (Estoque: {p.totalQuantity})</option>)}
                      </select>
                    </div>
                    <Input type="number" label="Quantidade" value={transferQty} onChange={e => setTransferQty(parseInt(e.target.value))} min="1" />
                    <Button onClick={handleTransfer} className="w-full">Confirmar Abastecimento</Button>
                  </div>
                ) : (
                  <div className="bg-red-50 p-6 rounded-xl border border-red-200 space-y-4">
                    <h3 className="font-bold text-red-800">Carro → Retorno ao Galpão</h3>
                    <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Produto para Devolver (Do Carro)</label>
                        <select 
                            className="w-full rounded-lg border border-gray-300 p-2" 
                            value={returnProductId} 
                            onChange={e => setReturnProductId(e.target.value)}
                        >
                            <option value="">Selecione um produto...</option>
                            {freshSelectedUser.vehicleInventory?.map(item => {
                                const product = products.find(p => p.id === item.productId);
                                if (!product) return null;
                                return <option key={item.productId} value={item.productId}>{product.name} (No carro: {item.quantity})</option>
                            })}
                        </select>
                    </div>
                    <Input 
                        type="number" 
                        label="Quantidade" 
                        value={returnQty} 
                        onChange={e => setReturnQty(parseInt(e.target.value))} 
                        min="1" 
                        max={freshSelectedUser.vehicleInventory?.find(item => item.productId === returnProductId)?.quantity}
                    />
                    <Button onClick={handleReturn} className="w-full bg-red-600 hover:bg-red-700 text-white">
                        <ArrowLeft className="w-4 h-4 mr-2" /> Confirmar Devolução
                    </Button>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">Inventário Atual do Veículo</h3>
                    <Badge className="bg-gray-200 text-gray-700">Total Itens: {totalItems}</Badge>
                  </div>
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                    {(!freshSelectedUser.vehicleInventory || freshSelectedUser.vehicleInventory.length === 0) ? <p className="text-sm text-gray-500 text-center py-8">Nenhum item no veículo.</p> : (
                      freshSelectedUser.vehicleInventory.map(item => {
                        const product = products.find(p => p.id === item.productId);
                        if (!product) return null;
                        return (
                          <div key={item.productId} className="bg-white p-3 rounded-lg border flex justify-between items-center">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-gray-500 font-mono">{product.sku}</p>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800 text-sm">{item.quantity} {product.unit}</Badge>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default Team;