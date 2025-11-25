import React, { useState } from 'react';
import { Card, Button, Input, Badge } from '../components/Common';
import { FinancialTransaction, TransactionType, PaymentMethod, TransactionStatus, EntityType } from '../types';
import { Plus, DollarSign, ArrowUpCircle, ArrowDownCircle, Filter, Edit2, Trash2, Calendar, FileText, CheckCircle, Search, BarChart3, Link as LinkIcon } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const Finance: React.FC = () => {
  const { transactions, clients, suppliers, technicians, addTransaction, updateTransaction, deleteTransaction, settings, updateSettings } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'income' | 'expense'>('all');
  const [formData, setFormData] = useState<Partial<FinancialTransaction>>({});
  const [searchTerm, setSearchTerm] = useState('');

  // Estados de Filtros
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'paid' | 'overdue'>('all');
  
  // States for category management
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  // Resumo Financeiro
  const summary = transactions.reduce((acc, t) => {
      if (t.status === 'paid') {
          if (t.type === 'income') acc.balance += t.amount;
          else acc.balance -= t.amount;
      }
      
      if (t.type === 'income') {
          if (t.status === 'pending') acc.pendingIncome += t.amount;
          if (t.status === 'overdue') acc.overdueIncome += t.amount;
      } else {
          if (t.status === 'pending') acc.pendingExpense += t.amount;
      }
      
      return acc;
  }, { balance: 0, pendingIncome: 0, overdueIncome: 0, pendingExpense: 0 });

  const handleOpenModal = (transaction?: FinancialTransaction) => {
    if (transaction) {
      setFormData(transaction);
    } else {
      setFormData({
        id: '',
        description: '',
        amount: 0,
        type: activeTab === 'all' ? 'expense' : activeTab,
        category: '',
        status: 'pending',
        dueDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'boleto',
        entityType: 'other',
        entityId: ''
      });
    }
    setIsManagingCategories(false);
    setNewCategory('');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSave = { ...formData };
    
    // Se mudou para 'paid' e não tinha data de pagamento, define hoje
    if (dataToSave.status === 'paid' && !dataToSave.paymentDate) {
        dataToSave.paymentDate = new Date().toISOString().split('T')[0];
    }

    if (dataToSave.id) {
      updateTransaction(dataToSave as FinancialTransaction);
    } else {
      addTransaction({ ...dataToSave, id: Math.random().toString(36).substr(2, 9) } as FinancialTransaction);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
      if (confirm('Tem certeza que deseja excluir esta transação?')) {
          deleteTransaction(id);
      }
  };

  const markAsPaid = (transaction: FinancialTransaction) => {
      updateTransaction({
          ...transaction,
          status: 'paid',
          paymentDate: new Date().toISOString().split('T')[0]
      });
  };

  const simulateBoleto = (transaction: FinancialTransaction) => {
      alert(`Simulando geração de boleto para: ${transaction.description}\nValor: R$ ${transaction.amount.toFixed(2)}\nVencimento: ${transaction.dueDate}`);
  };

  const handleAddNewCategory = () => {
    if (!newCategory.trim()) return;

    if (formData.type === 'income') {
        const newCategories = [...settings.incomeCategories, newCategory];
        updateSettings({ ...settings, incomeCategories: newCategories });
    } else {
        const newCategories = [...settings.expenseCategories, newCategory];
        updateSettings({ ...settings, expenseCategories: newCategories });
    }
    setNewCategory('');
  };

  const handleRemoveCategory = (categoryToRemove: string) => {
      if (!confirm(`Tem certeza que deseja remover a categoria "${categoryToRemove}"?`)) return;

      if (formData.type === 'income') {
          const newCategories = settings.incomeCategories.filter(c => c !== categoryToRemove);
          updateSettings({ ...settings, incomeCategories: newCategories });
      } else {
          const newCategories = settings.expenseCategories.filter(c => c !== categoryToRemove);
          updateSettings({ ...settings, expenseCategories: newCategories });
      }
  };

  const filteredTransactions = transactions
    .filter(t => activeTab === 'all' || t.type === activeTab)
    .filter(t => statusFilter === 'all' || t.status === statusFilter)
    .filter(t => t.description.toLowerCase().includes(searchTerm.toLowerCase()) || t.category.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());

  const getStatusColor = (status: TransactionStatus) => {
      switch(status) {
          case 'paid': return 'bg-emerald-100 text-emerald-800';
          case 'pending': return 'bg-yellow-100 text-yellow-800';
          case 'overdue': return 'bg-red-100 text-red-800';
      }
  };

  const getEntityName = (t: FinancialTransaction) => {
      if (t.entityType === 'client') return clients.find(c => c.id === t.entityId)?.name;
      if (t.entityType === 'supplier') return suppliers.find(s => s.id === t.entityId)?.tradeName || suppliers.find(s => s.id === t.entityId)?.name;
      if (t.entityType === 'technician') return technicians.find(tec => tec.id === t.entityId)?.name;
      return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestão Financeira</h1>
            <p className="text-gray-500">Contas a Pagar, Receber e Fluxo de Caixa.</p>
        </div>
        <div className="flex gap-2">
            <Button onClick={() => handleOpenModal()}>
                <Plus className="w-4 h-4 mr-2" />
                Nova Transação
            </Button>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white border-l-4 border-l-emerald-500">
              <div className="p-1">
                  <p className="text-sm text-gray-500">Saldo em Caixa</p>
                  <h3 className={`text-2xl font-bold mt-1 ${summary.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.balance)}
                  </h3>
              </div>
          </Card>
          <Card className="bg-white border-l-4 border-l-blue-500">
              <div className="p-1">
                  <p className="text-sm text-gray-500">A Receber (Pendente)</p>
                  <h3 className="text-2xl font-bold mt-1 text-blue-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.pendingIncome)}
                  </h3>
              </div>
          </Card>
          <Card className="bg-white border-l-4 border-l-orange-500">
              <div className="p-1">
                  <p className="text-sm text-gray-500">A Pagar (Pendente)</p>
                  <h3 className="text-2xl font-bold mt-1 text-orange-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.pendingExpense)}
                  </h3>
              </div>
          </Card>
          <Card className="bg-white border-l-4 border-l-red-500">
              <div className="p-1">
                  <p className="text-sm text-gray-500">Recebimentos Atrasados</p>
                  <h3 className="text-2xl font-bold mt-1 text-red-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.overdueIncome)}
                  </h3>
              </div>
          </Card>
      </div>

      {/* Filtros e Controles */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                  <button 
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                      Todas
                  </button>
                  <button 
                    onClick={() => setActiveTab('income')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'income' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                  >
                      <ArrowUpCircle className="w-4 h-4" /> Entradas (Receber)
                  </button>
                  <button 
                    onClick={() => setActiveTab('expense')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'expense' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-700 hover:bg-red-100'}`}
                  >
                      <ArrowDownCircle className="w-4 h-4" /> Saídas (Pagar)
                  </button>
              </div>

              <div className="flex gap-2">
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar..." 
                        className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 w-full md:w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                 </div>
                 <select 
                    className="border border-gray-300 rounded-lg text-sm px-3 py-2 bg-white"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                 >
                     <option value="all">Todos Status</option>
                     <option value="pending">Pendente</option>
                     <option value="paid">Pago/Recebido</option>
                     <option value="overdue">Atrasado</option>
                 </select>
              </div>
          </div>
      </div>

      {/* Tabela de Transações */}
      <Card className="overflow-hidden">
          <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descrição / Entidade</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vencimento</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                      </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                      {filteredTransactions.map((t) => (
                          <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                      <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mr-3 ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                          {t.type === 'income' ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                                      </div>
                                      <div>
                                          <div className="text-sm font-medium text-gray-900">{t.description}</div>
                                          <div className="text-xs text-gray-500 flex items-center gap-1">
                                              {getEntityName(t) || t.paymentMethod}
                                          </div>
                                      </div>
                                  </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {t.category}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <div className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {new Date(t.dueDate).toLocaleDateString()}
                                  </div>
                              </td>
                              <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                                  {t.type === 'expense' ? '-' : '+'} {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.amount)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge className={getStatusColor(t.status)}>
                                      {t.status === 'paid' ? (t.type === 'income' ? 'Recebido' : 'Pago') : 
                                       t.status === 'pending' ? 'Pendente' : 'Atrasado'}
                                  </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <div className="flex justify-end gap-2">
                                      {t.status !== 'paid' && (
                                          <button 
                                            onClick={() => markAsPaid(t)}
                                            className="text-emerald-600 hover:text-emerald-900 bg-emerald-50 p-1 rounded"
                                            title="Marcar como Pago/Recebido"
                                          >
                                              <CheckCircle className="w-4 h-4" />
                                          </button>
                                      )}
                                      {t.paymentMethod === 'boleto' && (
                                          <button 
                                            onClick={() => simulateBoleto(t)}
                                            className="text-blue-600 hover:text-blue-900 bg-blue-50 p-1 rounded"
                                            title="Ver Boleto"
                                          >
                                              <FileText className="w-4 h-4" />
                                          </button>
                                      )}
                                      <button onClick={() => handleOpenModal(t)} className="text-gray-400 hover:text-emerald-600 p-1">
                                          <Edit2 className="w-4 h-4" />
                                      </button>
                                      <button onClick={() => handleDelete(t.id)} className="text-gray-400 hover:text-red-600 p-1">
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              </td>
                          </tr>
                      ))}
                      {filteredTransactions.length === 0 && (
                          <tr>
                              <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                  Nenhuma transação encontrada.
                              </td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>
      </Card>

      {/* Modal Nova/Editar Transação */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b border-gray-100">
                      <h2 className="text-xl font-bold text-gray-900">
                          {formData.id ? 'Editar Transação' : 'Nova Transação'}
                      </h2>
                  </div>
                  <form onSubmit={handleSave} className="p-6 space-y-4">
                      
                      <div className="grid grid-cols-2 gap-4">
                          <div className="col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                              <div className="flex gap-2">
                                  <button
                                      type="button"
                                      className={`flex-1 py-2 rounded-lg border text-sm font-medium ${formData.type === 'income' ? 'bg-emerald-100 border-emerald-500 text-emerald-800' : 'border-gray-300 text-gray-600'}`}
                                      onClick={() => setFormData({...formData, type: 'income'})}
                                  >
                                      Entrada (Receita)
                                  </button>
                                  <button
                                      type="button"
                                      className={`flex-1 py-2 rounded-lg border text-sm font-medium ${formData.type === 'expense' ? 'bg-red-100 border-red-500 text-red-800' : 'border-gray-300 text-gray-600'}`}
                                      onClick={() => setFormData({...formData, type: 'expense'})}
                                  >
                                      Saída (Despesa)
                                  </button>
                              </div>
                          </div>
                      </div>

                      <Input 
                          label="Descrição" 
                          value={formData.description}
                          onChange={e => setFormData({...formData, description: e.target.value})}
                          required
                      />

                      <div className="grid grid-cols-2 gap-4">
                          <Input 
                              label="Valor (R$)" 
                              type="number"
                              step="0.01"
                              value={formData.amount}
                              onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})}
                              required
                          />
                          <Input 
                              label="Data de Vencimento" 
                              type="date"
                              value={formData.dueDate}
                              onChange={e => setFormData({...formData, dueDate: e.target.value})}
                              required
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <div className="flex justify-between items-center mb-1">
                                  <label className="block text-sm font-medium text-gray-700">Categoria</label>
                                  <button type="button" onClick={() => setIsManagingCategories(!isManagingCategories)} className="text-xs text-emerald-600 hover:underline">
                                      {isManagingCategories ? 'Fechar' : 'Gerenciar'}
                                  </button>
                              </div>
                              <select 
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
                                  value={formData.category}
                                  onChange={e => setFormData({...formData, category: e.target.value})}
                              >
                                  <option value="">Selecione...</option>
                                  {(formData.type === 'income' ? settings.incomeCategories : settings.expenseCategories).map(cat => (
                                      <option key={cat} value={cat}>{cat}</option>
                                  ))}
                              </select>
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Forma Pagto</label>
                              <select 
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
                                  value={formData.paymentMethod}
                                  onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
                              >
                                  <option value="boleto">Boleto Bancário</option>
                                  <option value="pix">PIX</option>
                                  <option value="credit_card">Cartão de Crédito</option>
                                  <option value="transfer">Transferência</option>
                                  <option value="cash">Dinheiro</option>
                              </select>
                          </div>
                      </div>

                      {isManagingCategories && (
                          <div className="p-4 bg-gray-100 rounded-lg border border-gray-200 space-y-3 animate-fade-in">
                              <h4 className="text-sm font-bold text-gray-600">Gerenciar Categorias de {formData.type === 'income' ? 'Entrada' : 'Saída'}</h4>
                              <div className="max-h-32 overflow-y-auto space-y-2 pr-2">
                                  {(formData.type === 'income' ? settings.incomeCategories : settings.expenseCategories).map(cat => (
                                      <div key={cat} className="flex justify-between items-center bg-white p-2 rounded border">
                                          <span className="text-sm">{cat}</span>
                                          <button type="button" onClick={() => handleRemoveCategory(cat)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50">
                                              <Trash2 className="w-4 h-4" />
                                          </button>
                                      </div>
                                  ))}
                              </div>
                              <div className="flex gap-2 pt-2 border-t">
                                  <Input 
                                      placeholder="Nome da nova categoria..." 
                                      value={newCategory}
                                      onChange={e => setNewCategory(e.target.value)}
                                      className="text-sm"
                                  />
                                  <Button type="button" onClick={handleAddNewCategory}>Adicionar</Button>
                              </div>
                          </div>
                      )}

                      {/* Vínculo com Entidade (Cliente/Fornecedor/Técnico) */}
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                          <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                             <LinkIcon className="w-4 h-4" /> Vínculo (Opcional)
                          </h3>
                          <div className="grid grid-cols-2 gap-4 mb-3">
                              <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de Vinculo</label>
                                  <select 
                                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                                      value={formData.entityType || 'other'}
                                      onChange={e => setFormData({...formData, entityType: e.target.value as EntityType, entityId: ''})}
                                  >
                                      <option value="other">Nenhum / Outro</option>
                                      <option value="client">Cliente</option>
                                      <option value="supplier">Fornecedor</option>
                                      <option value="technician">Técnico/Funcionário</option>
                                  </select>
                              </div>
                              <div>
                                  <label className="block text-xs font-medium text-gray-600 mb-1">Selecionar Nome</label>
                                  <select 
                                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                                      value={formData.entityId || ''}
                                      onChange={e => setFormData({...formData, entityId: e.target.value})}
                                      disabled={formData.entityType === 'other' || !formData.entityType}
                                  >
                                      <option value="">Selecione...</option>
                                      {formData.entityType === 'client' && clients.map(c => (
                                          <option key={c.id} value={c.id}>{c.name}</option>
                                      ))}
                                      {formData.entityType === 'supplier' && suppliers.map(s => (
                                          <option key={s.id} value={s.id}>{s.tradeName || s.name}</option>
                                      ))}
                                      {formData.entityType === 'technician' && technicians.map(t => (
                                          <option key={t.id} value={t.id}>{t.name}</option>
                                      ))}
                                  </select>
                              </div>
                          </div>
                      </div>

                      {/* Alteração Manual de Status */}
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Status da Transação</label>
                          <select 
                              className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
                              value={formData.status}
                              onChange={e => setFormData({...formData, status: e.target.value as TransactionStatus})}
                          >
                              <option value="pending">Pendente</option>
                              <option value="paid">Pago / Recebido</option>
                              <option value="overdue">Atrasado / Vencido</option>
                          </select>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                          <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                          <Button type="submit">Salvar</Button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Finance;