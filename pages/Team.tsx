



import React, { useState, useRef, useMemo } from 'react';
import { Card, Button, Input, Badge } from '../components/Common';
import { User, UserRole, Product, CommissionGoal } from '../types';
import { Plus, Edit2, Trash2, Phone, Mail, Shield, Camera, Lock, Truck, ArrowRight, X, ArrowLeft, PackageCheck, Percent, TrendingUp, Target } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const Team: React.FC = () => {
  const { technicians, addTechnician, updateTechnician, deleteTechnician, products, transferStockToTechnician, removeStockFromTechnician, returnStockFromTechnicianToWarehouse, currentUser } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [selectedTech, setSelectedTech] = useState<User | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State para Tabs do Modal Principal
  const [modalTab, setModalTab] = useState<'info' | 'commission'>('info');

  // Estados para gerenciamento de estoque
  const [stockTab, setStockTab] = useState<'supply' | 'return'>('supply');
  const [selectedProductTransfer, setSelectedProductTransfer] = useState<string>('');
  const [qtyTransfer, setQtyTransfer] = useState<number>(1);

  // Estados para gerenciar novas metas (dentro do modal)
  const [newGoalAmount, setNewGoalAmount] = useState<number>(0);
  const [newGoalBonus, setNewGoalBonus] = useState<number>(0);
  const [newGoalType, setNewGoalType] = useState<'percentage_plus' | 'fixed_bonus'>('percentage_plus');

  // Filtra técnicos: Admin vê todos, Técnico vê apenas a si mesmo
  const filteredTechnicians = useMemo(() => {
    if (currentUser.role === UserRole.TECHNICIAN) {
        return technicians.filter(t => t.id === currentUser.id);
    }
    return technicians;
  }, [technicians, currentUser]);

  const handleOpenModal = (user?: User) => {
    setModalTab('info');
    if (user) {
      setFormData(JSON.parse(JSON.stringify(user))); // Deep copy to avoid direct mutation
    } else {
      setFormData({
        id: '',
        name: '',
        email: '',
        phone: '',
        role: UserRole.TECHNICIAN,
        avatarUrl: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 100)}`,
        password: '',
        commissionConfig: {
            serviceCommissionRate: 0,
            productCommissionRate: 0,
            goals: []
        }
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenStockModal = (user: User) => {
    setSelectedTech(user);
    setIsStockModalOpen(true);
    setStockTab('supply');
    setSelectedProductTransfer('');
    setQtyTransfer(1);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      updateTechnician(formData as User);
    } else {
      addTechnician({ ...formData, id: Math.random().toString(36).substr(2, 9) } as User);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Remover este técnico da equipe?')) {
      deleteTechnician(id);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatarUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStockAction = (e: React.FormEvent) => {
    e.preventDefault();
    if(!selectedTech || !selectedProductTransfer || qtyTransfer <= 0) return;

    if (stockTab === 'supply') {
        // Galpão -> Técnico (Pode ser feito pelo admin ou pelo técnico para si mesmo)
        const product = products.find(p => p.id === selectedProductTransfer);
        if(product && product.totalQuantity < qtyTransfer) {
            alert('Estoque insuficiente no galpão!');
            return;
        }
        transferStockToTechnician(selectedTech.id, selectedProductTransfer, qtyTransfer);
        alert('Abastecimento realizado com sucesso!');
    } else {
        // Técnico -> Galpão (Devolução)
        const techItem = selectedTech.vehicleInventory?.find(i => i.productId === selectedProductTransfer);
        if(!techItem || techItem.quantity < qtyTransfer) {
            alert('O técnico não possui essa quantidade para devolver!');
            return;
        }
        returnStockFromTechnicianToWarehouse(selectedTech.id, selectedProductTransfer, qtyTransfer);
        alert('Devolução ao galpão realizada com sucesso!');
    }

    setQtyTransfer(1);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleAddGoal = () => {
      if (newGoalAmount <= 0 || newGoalBonus <= 0) return;
      
      const newGoal: CommissionGoal = {
          id: Math.random().toString(36).substr(2, 9),
          targetAmount: newGoalAmount,
          bonusType: newGoalType,
          bonusValue: newGoalBonus
      };

      const currentConfig = formData.commissionConfig || { serviceCommissionRate: 0, productCommissionRate: 0, goals: [] };
      
      setFormData({
          ...formData,
          commissionConfig: {
              ...currentConfig,
              goals: [...currentConfig.goals, newGoal]
          }
      });

      setNewGoalAmount(0);
      setNewGoalBonus(0);
  };

  const handleRemoveGoal = (id: string) => {
      if (!formData.commissionConfig) return;
      setFormData({
          ...formData,
          commissionConfig: {
              ...formData.commissionConfig,
              goals: formData.commissionConfig.goals.filter(g => g.id !== id)
          }
      });
  };

  // Helper para renderizar lista de estoque do tecnico
  const renderTechInventory = () => {
      if (!selectedTech) return null;
      return (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {selectedTech.vehicleInventory && selectedTech.vehicleInventory.length > 0 ? (
                selectedTech.vehicleInventory.map((item, idx) => {
                    const productInfo = products.find(p => p.id === item.productId);
                    return (
                        <div key={idx} className="flex justify-between items-center bg-white border border-gray-200 p-3 rounded-lg shadow-sm">
                            <div>
                                <p className="font-medium text-sm text-gray-900">{productInfo?.name || 'Item Desconhecido'}</p>
                                <p className="text-xs text-gray-500">{productInfo?.sku}</p>
                            </div>
                            <Badge className="bg-blue-100 text-blue-800">
                                {item.quantity} {productInfo?.unit}
                            </Badge>
                        </div>
                    );
                })
            ) : (
                <p className="text-sm text-gray-400 text-center py-8">Veículo vazio.</p>
            )}
        </div>
      );
  };

  const isAdmin = currentUser.role === UserRole.ADMIN;
  // Permissão de gestão de estoque: Admin OU O próprio técnico (para seu próprio estoque)
  const canManageStock = isAdmin || (currentUser.role === UserRole.TECHNICIAN && selectedTech?.id === currentUser.id);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
              {isAdmin ? 'Equipe Técnica' : 'Meu Perfil Profissional'}
          </h1>
          <p className="text-gray-500">
              {isAdmin ? 'Gerencie colaboradores, comissões e estoque.' : 'Visualize seus dados e gerencie seu estoque.'}
          </p>
        </div>
        {isAdmin && (
            <Button onClick={() => handleOpenModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Técnico
            </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTechnicians.map(tech => (
          <Card key={tech.id} className="flex flex-col items-center text-center p-6 relative group">
            {/* Botões de Ação: Admin vê para todos, Técnico vê apenas para si mesmo (Editar) */}
            {(isAdmin || (currentUser.role === UserRole.TECHNICIAN && tech.id === currentUser.id)) && (
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <button onClick={() => handleOpenModal(tech)} className="p-2 text-gray-400 hover:text-emerald-600"><Edit2 className="w-4 h-4" /></button>
                    {isAdmin && (
                        <button onClick={() => handleDelete(tech.id)} className="p-2 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    )}
                </div>
            )}

            <img src={tech.avatarUrl} alt={tech.name} className="w-20 h-20 rounded-full object-cover border-4 border-emerald-50 mb-4" />
            <h3 className="font-bold text-gray-900 text-lg">{tech.name}</h3>
            <Badge className="mt-2 bg-blue-100 text-blue-800 border-blue-200">{tech.role}</Badge>
            
            <div className="mt-4 w-full space-y-2">
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600 bg-gray-50 py-2 rounded-lg">
                <Phone className="w-4 h-4" />
                {tech.phone}
              </div>
              
              {tech.role === UserRole.TECHNICIAN && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                         <div className="bg-emerald-50 p-2 rounded text-xs text-emerald-800 flex flex-col items-center">
                             <span className="font-bold">{tech.commissionConfig?.serviceCommissionRate || 0}%</span>
                             <span>Serviço</span>
                         </div>
                         <div className="bg-blue-50 p-2 rounded text-xs text-blue-800 flex flex-col items-center">
                             <span className="font-bold">{tech.commissionConfig?.productCommissionRate || 0}%</span>
                             <span>Peças</span>
                         </div>
                    </div>
                    
                    {/* Botão de Estoque */}
                    <Button 
                        variant="secondary" 
                        className="w-full text-xs mt-2 flex items-center justify-center gap-2"
                        onClick={() => handleOpenStockModal(tech)}
                    >
                        <Truck className="w-4 h-4" />
                        Estoque ({tech.vehicleInventory?.reduce((acc, i) => acc + i.quantity, 0) || 0})
                    </Button>
                  </>
              )}
            </div>
          </Card>
        ))}
      </div>

       {/* Modal Cadastro/Edição */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {formData.id ? 'Editar Dados' : 'Novo Colaborador'}
              </h2>
              {/* Tabs */}
              {formData.role === UserRole.TECHNICIAN && isAdmin && (
                  <div className="flex gap-6 mt-4">
                      <button 
                        onClick={() => setModalTab('info')}
                        className={`text-sm font-medium pb-2 border-b-2 transition-colors ${modalTab === 'info' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                      >
                          Dados Pessoais
                      </button>
                      <button 
                        onClick={() => setModalTab('commission')}
                        className={`text-sm font-medium pb-2 border-b-2 transition-colors ${modalTab === 'commission' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                      >
                          Comissões & Metas
                      </button>
                  </div>
              )}
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6 flex-1 overflow-y-auto">
              
              {(modalTab === 'info' || !isAdmin) && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="flex flex-col items-center justify-center">
                        <div 
                        className="relative w-24 h-24 group cursor-pointer"
                        onClick={triggerFileInput}
                        >
                        <img 
                            src={formData.avatarUrl} 
                            alt="Preview"
                            className="w-full h-full rounded-full object-cover border-2 border-gray-200 group-hover:border-emerald-500 transition-colors" 
                        />
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                        </div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleImageUpload}
                        />
                        </div>
                        <span className="text-xs text-gray-500 mt-2">Clique para alterar a foto</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            label="Nome Completo" 
                            value={formData.name} 
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            required 
                        />
                        <Input 
                            label="Telefone" 
                            value={formData.phone} 
                            onChange={e => setFormData({...formData, phone: e.target.value})}
                            required
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Input 
                            label="E-mail" 
                            type="email"
                            value={formData.email} 
                            onChange={e => setFormData({...formData, email: e.target.value})}
                            required
                        />
                        <div className="relative">
                            <Input 
                                label="Senha de Acesso" 
                                type="password"
                                placeholder={formData.id ? "Deixe em branco para manter" : "Crie uma senha"}
                                value={formData.password || ''} 
                                onChange={e => setFormData({...formData, password: e.target.value})}
                                required={!formData.id} 
                            />
                            <Lock className="w-4 h-4 text-gray-400 absolute top-[34px] right-3" />
                        </div>
                    </div>

                    <div className="w-full">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Função</label>
                        <select 
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                        value={formData.role}
                        onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                        disabled={!isAdmin} // Só admin muda role
                        >
                        <option value={UserRole.TECHNICIAN}>Técnico</option>
                        <option value={UserRole.ADMIN}>Administrador</option>
                        </select>
                    </div>
                  </div>
              )}

              {modalTab === 'commission' && isAdmin && (
                  <div className="space-y-6 animate-fade-in">
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex items-start gap-3">
                          <Percent className="w-5 h-5 text-blue-600 mt-0.5" />
                          <div className="text-sm text-blue-800">
                              Defina porcentagens diferentes para mão de obra e venda de peças. As metas podem aumentar a % base.
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                          <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                  <Edit2 className="w-4 h-4 text-emerald-600" /> Serviços / Mão de Obra
                              </h4>
                              <div className="relative">
                                  <Input 
                                    type="number"
                                    label="Comissão Base (%)"
                                    value={formData.commissionConfig?.serviceCommissionRate || 0}
                                    onChange={e => setFormData({
                                        ...formData, 
                                        commissionConfig: {
                                            ...formData.commissionConfig!,
                                            serviceCommissionRate: parseFloat(e.target.value)
                                        }
                                    })}
                                    disabled={!isAdmin}
                                  />
                                  <span className="absolute right-3 top-9 text-gray-500">%</span>
                              </div>
                          </div>

                          <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                  <PackageCheck className="w-4 h-4 text-blue-600" /> Produtos / Peças
                              </h4>
                              <div className="relative">
                                  <Input 
                                    type="number"
                                    label="Comissão Base (%)"
                                    value={formData.commissionConfig?.productCommissionRate || 0}
                                    onChange={e => setFormData({
                                        ...formData, 
                                        commissionConfig: {
                                            ...formData.commissionConfig!,
                                            productCommissionRate: parseFloat(e.target.value)
                                        }
                                    })}
                                    disabled={!isAdmin}
                                  />
                                  <span className="absolute right-3 top-9 text-gray-500">%</span>
                              </div>
                          </div>
                      </div>

                      {/* Metas */}
                      <div className="border-t border-gray-100 pt-6">
                          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                              <Target className="w-5 h-5 text-red-500" /> Metas e Bonificações
                          </h3>
                          
                          {isAdmin && (
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end mb-4 bg-gray-50 p-3 rounded-lg">
                                <div className="md:col-span-1">
                                    <label className="text-xs font-medium text-gray-600">Se vender acima de (R$)</label>
                                    <input 
                                        type="number"
                                        className="w-full text-sm border-gray-300 rounded-md p-2"
                                        placeholder="Ex: 5000"
                                        value={newGoalAmount || ''}
                                        onChange={e => setNewGoalAmount(parseFloat(e.target.value))}
                                    />
                                </div>
                                <div className="md:col-span-1">
                                    <label className="text-xs font-medium text-gray-600">Tipo de Bônus</label>
                                    <select 
                                        className="w-full text-sm border-gray-300 rounded-md p-2"
                                        value={newGoalType}
                                        onChange={e => setNewGoalType(e.target.value as any)}
                                    >
                                        <option value="percentage_plus">+ % na Comissão</option>
                                        <option value="fixed_bonus">+ Valor Fixo (R$)</option>
                                    </select>
                                </div>
                                <div className="md:col-span-1">
                                    <label className="text-xs font-medium text-gray-600">Valor do Bônus</label>
                                    <input 
                                        type="number"
                                        className="w-full text-sm border-gray-300 rounded-md p-2"
                                        placeholder={newGoalType === 'percentage_plus' ? 'Ex: 2 (%)' : 'Ex: 500 (R$)'}
                                        value={newGoalBonus || ''}
                                        onChange={e => setNewGoalBonus(parseFloat(e.target.value))}
                                    />
                                </div>
                                <Button type="button" onClick={handleAddGoal} size="sm">
                                    Adicionar Meta
                                </Button>
                            </div>
                          )}

                          <div className="space-y-2">
                              {formData.commissionConfig?.goals.map((goal, idx) => (
                                  <div key={goal.id} className="flex items-center justify-between bg-white border border-gray-200 p-3 rounded-lg">
                                      <div className="flex items-center gap-2">
                                          <TrendingUp className="w-4 h-4 text-emerald-500" />
                                          <span className="text-sm text-gray-700">
                                              Meta: <b>R$ {goal.targetAmount.toFixed(2)}</b>
                                          </span>
                                      </div>
                                      <div className="flex items-center gap-4">
                                          <Badge className="bg-purple-100 text-purple-800">
                                              {goal.bonusType === 'percentage_plus' ? `+${goal.bonusValue}% Comissão` : `+R$ ${goal.bonusValue} Bônus`}
                                          </Badge>
                                          {isAdmin && (
                                            <button 
                                                type="button"
                                                onClick={() => handleRemoveGoal(goal.id)}
                                                className="text-gray-400 hover:text-red-500"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                          )}
                                      </div>
                                  </div>
                              ))}
                              {(!formData.commissionConfig?.goals || formData.commissionConfig.goals.length === 0) && (
                                  <p className="text-center text-sm text-gray-400 py-4">Nenhuma meta cadastrada.</p>
                              )}
                          </div>
                      </div>
                  </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-auto">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar Dados</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Gerenciamento de Estoque do Veículo */}
      {isStockModalOpen && selectedTech && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Truck className="w-6 h-6 text-emerald-600" />
                            Gestão de Estoque - {selectedTech.name}
                        </h2>
                    </div>
                    <button onClick={() => setIsStockModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {canManageStock ? (
                    <>
                    {/* Tabs Admin/Técnico Dono (Abastecer/Devolver) */}
                    <div className="flex border-b border-gray-200 px-6">
                        <button 
                            onClick={() => { setStockTab('supply'); setSelectedProductTransfer(''); setQtyTransfer(1); }}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${stockTab === 'supply' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            <ArrowRight className="w-4 h-4" /> Abastecer Veículo
                        </button>
                        <button 
                            onClick={() => { setStockTab('return'); setSelectedProductTransfer(''); setQtyTransfer(1); }}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${stockTab === 'return' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            <ArrowLeft className="w-4 h-4" /> Devolver ao Estoque
                        </button>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Lado Esquerdo: Formulário de Ação */}
                        <div className={`p-4 rounded-xl border ${stockTab === 'supply' ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                            <h3 className={`font-bold mb-4 border-b pb-2 flex items-center gap-2 ${stockTab === 'supply' ? 'text-emerald-800 border-emerald-200' : 'text-red-800 border-red-200'}`}>
                                {stockTab === 'supply' ? 'Saída do Galpão → Carro' : 'Carro → Retorno ao Galpão'}
                            </h3>
                            
                            <form onSubmit={handleStockAction} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {stockTab === 'supply' ? 'Produto Disponível no Galpão' : 'Produto para Devolver (Do Carro)'}
                                    </label>
                                    <select 
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500"
                                        value={selectedProductTransfer}
                                        onChange={e => setSelectedProductTransfer(e.target.value)}
                                        required
                                    >
                                        <option value="">Selecione um produto...</option>
                                        {stockTab === 'supply' ? (
                                            // Lista produtos do Galpão com saldo
                                            products.map(p => (
                                                <option key={p.id} value={p.id} disabled={p.totalQuantity <= 0}>
                                                    {p.name} (Disp: {p.totalQuantity} {p.unit})
                                                </option>
                                            ))
                                        ) : (
                                            // Lista produtos do Carro do Técnico
                                            selectedTech.vehicleInventory?.map(item => {
                                                const p = products.find(prod => prod.id === item.productId);
                                                return (
                                                    <option key={item.productId} value={item.productId}>
                                                        {p?.name} (No Carro: {item.quantity})
                                                    </option>
                                                );
                                            })
                                        )}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                                    <input 
                                        type="number" 
                                        min="1"
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500"
                                        value={qtyTransfer}
                                        onChange={e => setQtyTransfer(parseInt(e.target.value))}
                                    />
                                </div>
                                <Button 
                                    type="submit" 
                                    className={`w-full ${stockTab === 'return' ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : ''}`}
                                >
                                    {stockTab === 'supply' ? (
                                        <span className="flex items-center justify-center"><PackageCheck className="w-4 h-4 mr-2" /> Confirmar Abastecimento</span>
                                    ) : (
                                        <span className="flex items-center justify-center"><ArrowLeft className="w-4 h-4 mr-2" /> Confirmar Devolução</span>
                                    )}
                                </Button>
                            </form>
                        </div>

                        {/* Lado Direito: Estoque Atual no Carro (Visualização) */}
                        <div>
                            <h3 className="font-bold text-gray-800 mb-4 border-b pb-2 flex items-center justify-between">
                                <span>Inventário Atual do Veículo</span>
                                <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    Total Itens: {selectedTech.vehicleInventory?.reduce((acc, i) => acc + i.quantity, 0) || 0}
                                </span>
                            </h3>
                            {renderTechInventory()}
                        </div>
                    </div>
                    </>
                ) : (
                    // View Apenas Leitura (Caso algum outro perfil acesse, o que não deve ocorrer pela lógica, mas segurança extra)
                    <div className="p-6">
                        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
                            <p className="text-sm text-blue-800">
                                Você não tem permissão para alterar este estoque.
                            </p>
                        </div>
                        <h3 className="font-bold text-gray-800 mb-4 border-b pb-2 flex items-center justify-between">
                            <span>Inventário Atual do Veículo</span>
                            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                Total Itens: {selectedTech.vehicleInventory?.reduce((acc, i) => acc + i.quantity, 0) || 0}
                            </span>
                        </h3>
                        {renderTechInventory()}
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default Team;