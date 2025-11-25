import React, { useState, useRef } from 'react';
import { Card, Button, Input, Badge } from '../components/Common';
import { Budget, BudgetItem, Client, UserRole } from '../types';
import { Calculator, Plus, Edit2, Trash2, Search, FileText, CheckCircle, X, Package, User as UserIcon, Camera, Minus, Loader2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';

const Budgets: React.FC = () => {
  const { budgets, addBudget, updateBudget, deleteBudget, approveBudget, clients, technicians, products, addClient, currentUser, loadingBudgets } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<Budget>>({});
  const navigate = useNavigate();
  
  // States para seleção de produto no modal
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [customItemName, setCustomItemName] = useState('');
  const [customItemPrice, setCustomItemPrice] = useState(0);
  const [isCustomItem, setIsCustomItem] = useState(false);

  // States para Cliente Novo
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isTechnician = currentUser.role === UserRole.TECHNICIAN;

  const handleOpenModal = (budget?: Budget) => {
    if (budget) {
      setFormData(budget);
      setSelectedClientId(budget.client.id);
    } else {
      setFormData({
        client: undefined,
        technicianId: isTechnician ? currentUser.id : null, // Se for técnico, já inicia com ele
        date: new Date().toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        status: 'draft',
        description: '',
        items: [],
        totalValue: 0,
        attachments: [],
        notes: ''
      });
      setSelectedClientId('');
    }
    setNewClientName('');
    setNewClientPhone('');
    setIsModalOpen(true);
  };

  const handleAddItem = () => {
      let newItem: BudgetItem;
      let price = 0;

      if (isCustomItem) {
          if (!customItemName || customItemPrice <= 0) return;
          newItem = {
              customName: customItemName,
              quantity: itemQty,
              unitPrice: customItemPrice
          };
          price = customItemPrice;
      } else {
          if (!selectedProductId) return;
          const product = products.find(p => p.id === selectedProductId);
          if (!product) return;
          newItem = {
              productId: selectedProductId,
              quantity: itemQty,
              unitPrice: product.price
          };
          price = product.price;
      }

      const currentItems = formData.items || [];
      const updatedItems = [...currentItems, newItem];
      
      // Recalcular Total
      const newTotal = updatedItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

      setFormData({ ...formData, items: updatedItems, totalValue: newTotal });
      
      // Reset Inputs
      setItemQty(1);
      setCustomItemName('');
      setCustomItemPrice(0);
      setSelectedProductId('');
  };

  const handleRemoveItem = (index: number) => {
      const currentItems = formData.items || [];
      const updatedItems = currentItems.filter((_, i) => i !== index);
      const newTotal = updatedItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);
      setFormData({ ...formData, items: updatedItems, totalValue: newTotal });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let clientToUse: Client | undefined;
    if (selectedClientId === 'new') {
        if(!newClientName || !newClientPhone) {
            alert('Preencha nome e telefone para o novo cliente.');
            return;
        }
        const newClientData: Partial<Client> = {
            name: newClientName,
            phone: newClientPhone,
            address: 'Endereço Pendente',
            lat: 0, 
            lng: 0
        };
        const newClient = await addClient(newClientData);
        if (!newClient) {
            alert('Falha ao criar novo cliente. Orçamento não salvo.');
            return;
        }
        clientToUse = newClient;
    } else {
        clientToUse = clients.find(c => c.id === selectedClientId);
    }

    if (!clientToUse) {
        alert('Selecione um cliente válido.');
        return;
    }

    const budgetToSave = { 
        ...formData, 
        client: clientToUse,
        description: formData.description || '',
        attachments: formData.attachments || []
    };

    if (budgetToSave.id) {
      await updateBudget(budgetToSave as Budget);
    } else {
      const { id, ...newBudgetData } = budgetToSave;
      await addBudget(newBudgetData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
      if (confirm('Excluir orçamento?')) await deleteBudget(id);
  };

  const handleApprove = async (id: string) => {
      if (confirm('Aprovar orçamento? Isso criará automaticamente uma Ordem de Serviço.')) {
          const newOrder = await approveBudget(id);
          if (newOrder) {
            alert('Orçamento aprovado e OS gerada com sucesso! A OS será aberta para edição.');
            navigate(`/orders?open=${newOrder.id}`);
          } else {
            alert('Ocorreu um erro ao gerar a Ordem de Serviço.');
          }
      }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setFormData(prev => ({
                  ...prev,
                  attachments: [...(prev.attachments || []), reader.result as string]
              }));
          };
          reader.readAsDataURL(file);
      }
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'draft': return 'bg-gray-100 text-gray-700';
          case 'sent': return 'bg-blue-100 text-blue-700';
          case 'approved': return 'bg-emerald-100 text-emerald-700';
          case 'rejected': return 'bg-red-100 text-red-700';
          default: return 'bg-gray-100';
      }
  };

  // Filtro de Orçamentos: Técnico só vê os seus
  const filteredBudgets = budgets
      .filter(b => !isTechnician || b.technicianId === currentUser.id)
      .filter(b => 
          b.client.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          (b.description && b.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );

  if (loadingBudgets) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="ml-4 text-gray-500">Carregando orçamentos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orçamentos</h1>
          <p className="text-gray-500">Crie propostas comerciais e gere ordens de serviço.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Orçamento
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar orçamento por cliente..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4">
          {filteredBudgets.length === 0 ? (
              <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-dashed">
                  Nenhum orçamento encontrado.
              </div>
          ) : filteredBudgets.map(budget => (
              <Card key={budget.id} className="hover:border-emerald-500 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-bold text-gray-900">{budget.client.name}</h3>
                              <Badge className={getStatusColor(budget.status)}>
                                  {budget.status === 'draft' ? 'Rascunho' : 
                                   budget.status === 'sent' ? 'Enviado' : 
                                   budget.status === 'approved' ? 'Aprovado' : 'Rejeitado'}
                              </Badge>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2 mb-2">{budget.description}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1"><FileText className="w-3 h-3"/> {new Date(budget.date).toLocaleDateString()}</span>
                              <span>Válido até: {new Date(budget.validUntil).toLocaleDateString()}</span>
                              {budget.technicianId && (
                                  <span className="flex items-center gap-1">
                                      <UserIcon className="w-3 h-3"/> 
                                      {technicians.find(t => t.id === budget.technicianId)?.name}
                                  </span>
                              )}
                          </div>
                      </div>
                      
                      <div className="flex flex-col items-end justify-between gap-3 min-w-[150px]">
                          <div className="text-right">
                              <p className="text-xs text-gray-500">Valor Total</p>
                              <p className="text-xl font-bold text-emerald-600">
                                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(budget.totalValue)}
                              </p>
                          </div>
                          <div className="flex gap-2">
                              {budget.status !== 'approved' && (
                                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleApprove(budget.id)}>
                                      <CheckCircle className="w-4 h-4 mr-1" /> Aprovar
                                  </Button>
                              )}
                              <Button variant="secondary" size="sm" onClick={() => handleOpenModal(budget)}>
                                  <Edit2 className="w-4 h-4" />
                              </Button>
                              
                              {/* Botão de Excluir apenas para Admin */}
                              {!isTechnician && (
                                  <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => handleDelete(budget.id)}>
                                      <Trash2 className="w-4 h-4" />
                                  </Button>
                              )}
                          </div>
                      </div>
                  </div>
              </Card>
          ))}
      </div>

      {/* Modal Cadastro */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                      <h2 className="text-xl font-bold text-gray-900">
                          {formData.id ? 'Editar Orçamento' : 'Novo Orçamento'}
                      </h2>
                      <button onClick={() => setIsModalOpen(false)}><X className="w-6 h-6 text-gray-400 hover:text-gray-600" /></button>
                  </div>
                  
                  <form onSubmit={handleSave} className="p-6 space-y-6 flex-1 overflow-y-auto">
                      
                      {/* Cliente e Técnico */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
                              <select 
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500"
                                  value={selectedClientId}
                                  onChange={e => setSelectedClientId(e.target.value)}
                                  required
                              >
                                  <option value="">Selecione...</option>
                                  <option value="new">+ Cadastrar Novo Cliente</option>
                                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                              </select>
                              
                              {selectedClientId === 'new' && (
                                  <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in space-y-3">
                                      <Input 
                                          label="Nome do Novo Cliente" 
                                          value={newClientName} 
                                          onChange={e => setNewClientName(e.target.value)}
                                          placeholder="Nome Completo"
                                      />
                                      <Input 
                                          label="Telefone / Contato" 
                                          value={newClientPhone} 
                                          onChange={e => setNewClientPhone(e.target.value)}
                                          placeholder="(00) 00000-0000"
                                      />
                                  </div>
                              )}
                          </div>

                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Técnico Responsável</label>
                              <select 
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500 disabled:bg-gray-100 disabled:text-gray-500"
                                  value={formData.technicianId || ''}
                                  onChange={e => setFormData({...formData, technicianId: e.target.value})}
                                  disabled={isTechnician} // Técnico não pode mudar o responsável (é ele mesmo)
                              >
                                  <option value="">Selecione...</option>
                                  {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                              </select>
                          </div>
                      </div>

                      {/* Descrição e Datas */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                           <div className="md:col-span-2">
                               <label className="block text-sm font-medium text-gray-700 mb-1">Descrição do Orçamento</label>
                               <textarea
                                   className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500"
                                   rows={3}
                                   value={formData.description}
                                   onChange={e => setFormData({...formData, description: e.target.value})}
                                   placeholder="Descreva o problema do cliente e a solução proposta neste orçamento..."
                               />
                           </div>
                           <Input 
                              label="Validade"
                              type="date"
                              value={formData.validUntil}
                              onChange={e => setFormData({...formData, validUntil: e.target.value})}
                           />
                      </div>

                      {/* Fotos do Local/Orçamento */}
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Fotos / Anexos</label>
                          <div className="flex flex-wrap gap-3">
                              {formData.attachments?.map((url, index) => (
                                  <div key={index} className="w-20 h-20 relative group border border-gray-200 rounded-lg overflow-hidden">
                                      <img src={url} className="w-full h-full object-cover" />
                                      <button 
                                          type="button"
                                          onClick={() => setFormData(prev => ({...prev, attachments: prev.attachments?.filter((_, i) => i !== index)}))}
                                          className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                      >
                                          <X className="w-3 h-3" />
                                      </button>
                                  </div>
                              ))}
                              <div 
                                  onClick={() => fileInputRef.current?.click()}
                                  className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:text-emerald-600 transition-colors"
                              >
                                  <Camera className="w-6 h-6 text-gray-400" />
                                  <span className="text-[10px] text-gray-500">Adicionar</span>
                              </div>
                              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                          </div>
                      </div>

                      {/* Itens do Orçamento */}
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                              <Package className="w-5 h-5 text-emerald-600" /> Itens e Serviços
                          </h3>
                          
                          {/* Adicionar Item */}
                          <div className="flex flex-col md:flex-row gap-2 items-end mb-4 bg-white p-3 rounded-lg border border-gray-200">
                              <div className="flex items-center gap-4 mb-2 md:mb-0">
                                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                                      <input type="radio" name="itemType" checked={!isCustomItem} onChange={() => setIsCustomItem(false)} />
                                      Produto do Estoque
                                  </label>
                                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                                      <input type="radio" name="itemType" checked={isCustomItem} onChange={() => setIsCustomItem(true)} />
                                      Item Personalizado / Serviço
                                  </label>
                              </div>

                              <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-4 gap-2">
                                  {isCustomItem ? (
                                      <>
                                          <input 
                                              className="md:col-span-2 text-sm border-gray-300 rounded-md p-2"
                                              placeholder="Nome do Serviço/Item"
                                              value={customItemName}
                                              onChange={e => setCustomItemName(e.target.value)}
                                          />
                                          <input 
                                              type="number" 
                                              className="text-sm border-gray-300 rounded-md p-2"
                                              placeholder="Preço Un."
                                              value={customItemPrice}
                                              onChange={e => setCustomItemPrice(parseFloat(e.target.value))}
                                          />
                                      </>
                                  ) : (
                                      <select 
                                          className="md:col-span-3 text-sm border-gray-300 rounded-md p-2"
                                          value={selectedProductId}
                                          onChange={e => setSelectedProductId(e.target.value)}
                                      >
                                          <option value="">Selecione um produto...</option>
                                          {products.map(p => (
                                              <option key={p.id} value={p.id}>{p.name} - R$ {p.price}</option>
                                          ))}
                                      </select>
                                  )}
                                  <div className="flex gap-2">
                                      <input 
                                          type="number" 
                                          className="w-20 text-sm border-gray-300 rounded-md p-2"
                                          placeholder="Qtd"
                                          value={itemQty}
                                          onChange={e => setItemQty(parseInt(e.target.value))}
                                          min="1"
                                      />
                                      <Button type="button" size="sm" onClick={handleAddItem}>Add</Button>
                                  </div>
                              </div>
                          </div>

                          {/* Lista de Itens */}
                          <div className="space-y-2">
                              {formData.items?.map((item, idx) => {
                                  const prod = products.find(p => p.id === item.productId);
                                  const name = item.customName || prod?.name || 'Item desconhecido';
                                  const subtotal = item.quantity * item.unitPrice;

                                  return (
                                      <div key={idx} className="flex justify-between items-center bg-white p-3 rounded border border-gray-200">
                                          <div>
                                              <p className="font-medium text-sm text-gray-900">{name}</p>
                                              <p className="text-xs text-gray-500">{item.quantity} x R$ {item.unitPrice.toFixed(2)}</p>
                                          </div>
                                          <div className="flex items-center gap-4">
                                              <span className="font-bold text-gray-700">R$ {subtotal.toFixed(2)}</span>
                                              <button type="button" onClick={() => handleRemoveItem(idx)} className="text-red-400 hover:text-red-600">
                                                  <Minus className="w-4 h-4" />
                                              </button>
                                          </div>
                                      </div>
                                  );
                              })}
                              {(!formData.items || formData.items.length === 0) && (
                                  <p className="text-center text-sm text-gray-400 py-2">Nenhum item adicionado.</p>
                              )}
                          </div>
                          
                          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                              <span className="font-bold text-gray-700">Total do Orçamento</span>
                              <span className="text-xl font-bold text-emerald-600">
                                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(formData.totalValue || 0)}
                              </span>
                          </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                          <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                          <Button type="submit">Salvar Orçamento</Button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Budgets;