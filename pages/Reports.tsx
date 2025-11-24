

import React, { useState, useMemo } from 'react';
import { Card, Button, Badge } from '../components/Common';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend, AreaChart, Area, ComposedChart
} from 'recharts';
import { Download, DollarSign, TrendingUp, Users, CheckCircle, Filter, Printer, Truck, Package, Wrench, AlertTriangle, Fuel, FileText, ArrowRight } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { OSStatus } from '../types';

const Reports: React.FC = () => {
  const { orders, technicians, vehicles, checklists, products, transactions } = useData();
  const [activeTab, setActiveTab] = useState<'os' | 'team' | 'fleet' | 'stock' | 'finance'>('finance');
  
  // Filtros Globais
  const [startDate, setStartDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // --- DADOS PARA OS ---
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const orderDate = new Date(o.date).getTime();
      const start = new Date(startDate).getTime();
      const end = new Date(endDate).getTime() + 86400000;
      return orderDate >= start && orderDate < end;
    });
  }, [orders, startDate, endDate]);

  const finishedOrders = filteredOrders.filter(o => o.status === OSStatus.FINISHED).length;

  const osStatusData = useMemo(() => {
      const counts: Record<string, number> = {};
      filteredOrders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1; });
      return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [filteredOrders]);

  // --- DADOS PARA EQUIPE TÉCNICA ---
  const techPerformance = useMemo(() => {
    return technicians.map(t => {
      const techOrders = filteredOrders.filter(o => o.technicianId === t.id);
      const finished = techOrders.filter(o => o.status === OSStatus.FINISHED).length;
      const revenue = techOrders.reduce((acc, c) => acc + c.value, 0);
      return {
        name: t.name,
        total: techOrders.length,
        finished,
        revenue
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders, technicians]);

  // --- DADOS PARA FROTA ---
  const fleetStats = useMemo(() => {
      const totalKm = vehicles.reduce((acc, v) => acc + v.currentKm, 0);
      const activeVehicles = vehicles.filter(v => v.status === 'active').length;
      const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
      
      const periodChecklists = checklists.filter(c => {
          const cDate = new Date(c.date).getTime();
          const start = new Date(startDate).getTime();
          const end = new Date(endDate).getTime() + 86400000;
          return cDate >= start && cDate < end;
      });

      const issuesFound = periodChecklists.filter(c => c.items.some(i => i.status === 'issue')).length;
      
      return { totalKm, activeVehicles, maintenanceVehicles, totalChecklists: periodChecklists.length, issuesFound };
  }, [vehicles, checklists, startDate, endDate]);

  // --- DADOS PARA ESTOQUE ---
  const stockStats = useMemo(() => {
      const totalValue = products.reduce((acc, p) => acc + (p.price * p.totalQuantity), 0);
      const lowStockItems = products.filter(p => p.totalQuantity <= (p.minQuantity || 5));
      const totalItems = products.reduce((acc, p) => acc + p.totalQuantity, 0);

      const categoryDist = products.reduce((acc, p) => {
          acc[p.category] = (acc[p.category] || 0) + p.totalQuantity;
          return acc;
      }, {} as Record<string, number>);

      const categoryData = Object.keys(categoryDist).map(k => ({ name: k, value: categoryDist[k] }));

      return { totalValue, lowStockItems, totalItems, categoryData };
  }, [products]);

  // --- DADOS FINANCEIROS AVANÇADOS ---
  const financialStats = useMemo(() => {
      const filteredTransactions = transactions.filter(t => {
          const tDate = new Date(t.paymentDate || t.dueDate).getTime();
          const start = new Date(startDate).getTime();
          const end = new Date(endDate).getTime() + 86400000;
          return tDate >= start && tDate < end;
      });

      const totalIncome = filteredTransactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
      const totalExpense = filteredTransactions.filter(t => t.type === 'expense' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
      const netResult = totalIncome - totalExpense;

      // Fluxo de Caixa (Gráfico)
      const cashFlowMap: Record<string, { income: number, expense: number, balance: number }> = {};
      filteredTransactions.forEach(t => {
          if (t.status !== 'paid') return;
          const date = new Date(t.paymentDate || t.dueDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
          if (!cashFlowMap[date]) cashFlowMap[date] = { income: 0, expense: 0, balance: 0 };
          
          if (t.type === 'income') cashFlowMap[date].income += t.amount;
          else cashFlowMap[date].expense += t.amount;
      });
      
      const cashFlowData = Object.keys(cashFlowMap).map(key => ({
          name: key,
          Entradas: cashFlowMap[key].income,
          Saídas: cashFlowMap[key].expense,
          Saldo: cashFlowMap[key].income - cashFlowMap[key].expense
      }));

      // DRE Simplificado
      const dreMap: Record<string, number> = {
          'Receita Bruta': totalIncome,
          '(-) Custos (CMV/Serviço)': filteredTransactions.filter(t => t.type === 'expense' && (t.category.includes('Fornecedores') || t.category.includes('Combustível'))).reduce((acc, t) => acc + t.amount, 0),
          '(-) Despesas Operacionais': filteredTransactions.filter(t => t.type === 'expense' && (t.category.includes('Salários') || t.category.includes('Despesas Fixas'))).reduce((acc, t) => acc + t.amount, 0),
          '(-) Impostos': filteredTransactions.filter(t => t.type === 'expense' && t.category.includes('Impostos')).reduce((acc, t) => acc + t.amount, 0)
      };
      
      const lucroBruto = dreMap['Receita Bruta'] - dreMap['(-) Custos (CMV/Serviço)'];
      const lucroLiquido = lucroBruto - dreMap['(-) Despesas Operacionais'] - dreMap['(-) Impostos'];

      const dreData = [
          { label: 'Receita Operacional Bruta', value: dreMap['Receita Bruta'], type: 'revenue' },
          { label: '(-) Custos Diretos', value: dreMap['(-) Custos (CMV/Serviço)'], type: 'cost' },
          { label: '= Lucro Bruto', value: lucroBruto, type: 'result', bold: true },
          { label: '(-) Despesas Operacionais', value: dreMap['(-) Despesas Operacionais'], type: 'expense' },
          { label: '(-) Impostos', value: dreMap['(-) Impostos'], type: 'expense' },
          { label: '= Lucro Líquido / Prejuízo', value: lucroLiquido, type: 'result', bold: true, color: lucroLiquido >= 0 ? 'text-emerald-600' : 'text-red-600' },
      ];

      return { totalIncome, totalExpense, netResult, cashFlowData, dreData };
  }, [transactions, startDate, endDate]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handlePrint = () => {
      window.print();
  };

  return (
    <div className="space-y-6 print:p-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Central de Relatórios</h1>
          <p className="text-gray-500 mt-1">Inteligência de negócios e métricas financeiras.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="secondary" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" /> Exportar / Imprimir
            </Button>
        </div>
      </div>

      {/* Navegação de Abas */}
      <div className="flex overflow-x-auto gap-2 border-b border-gray-200 print:hidden">
          <button 
            onClick={() => setActiveTab('finance')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'finance' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
              <FileText className="w-4 h-4" /> DRE & Financeiro
          </button>
          <button 
            onClick={() => setActiveTab('os')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'os' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
              <CheckCircle className="w-4 h-4" /> Ordens de Serviço
          </button>
          <button 
            onClick={() => setActiveTab('team')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'team' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
              <Users className="w-4 h-4" /> Equipe Técnica
          </button>
          <button 
            onClick={() => setActiveTab('fleet')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'fleet' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
              <Truck className="w-4 h-4" /> Frota & Veículos
          </button>
          <button 
            onClick={() => setActiveTab('stock')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'stock' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
              <Package className="w-4 h-4" /> Estoque
          </button>
      </div>

      {/* Filtros de Data */}
      <Card className="p-4 print:hidden">
          <div className="flex items-end gap-4">
            <div className="w-full sm:w-auto">
              <label className="text-xs font-medium text-gray-500 block mb-1">Data Início</label>
              <input 
                type="date" 
                className="w-full text-sm border-gray-300 rounded-md focus:ring-emerald-500"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-auto">
              <label className="text-xs font-medium text-gray-500 block mb-1">Data Fim</label>
              <input 
                type="date" 
                className="w-full text-sm border-gray-300 rounded-md focus:ring-emerald-500"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </div>
            <div className="text-sm text-gray-500 pb-2">
                Período: <b>{new Date(startDate).toLocaleDateString()}</b> até <b>{new Date(endDate).toLocaleDateString()}</b>
            </div>
          </div>
      </Card>

      {/* --- ABA 1: DRE & FINANCEIRO (Nova) --- */}
      {activeTab === 'finance' && (
          <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-l-4 border-l-emerald-500">
                    <div className="p-1">
                        <p className="text-gray-500 font-medium text-sm">Receita Total (Realizada)</p>
                        <h3 className="text-2xl font-bold mt-1 text-emerald-600">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(financialStats.totalIncome)}
                        </h3>
                    </div>
                </Card>
                <Card className="border-l-4 border-l-red-500">
                    <div className="p-1">
                        <p className="text-gray-500 font-medium text-sm">Despesas Totais (Pagas)</p>
                        <h3 className="text-2xl font-bold mt-1 text-red-600">
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(financialStats.totalExpense)}
                        </h3>
                    </div>
                </Card>
                <Card className={`border-l-4 ${financialStats.netResult >= 0 ? 'border-l-blue-500' : 'border-l-red-600'}`}>
                    <div className="p-1">
                        <p className="text-gray-500 font-medium text-sm">Resultado Líquido</p>
                        <h3 className={`text-2xl font-bold mt-1 ${financialStats.netResult >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(financialStats.netResult)}
                        </h3>
                    </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                   {/* DRE Simplificado */}
                   <Card title="DRE Gerencial" className="lg:col-span-1">
                       <div className="space-y-3">
                           {financialStats.dreData.map((line, idx) => (
                               <div key={idx} className={`flex justify-between items-center py-2 border-b border-dashed border-gray-100 last:border-0 ${line.bold ? 'font-bold bg-gray-50 px-2 rounded' : ''}`}>
                                   <span className={`text-sm ${line.bold ? 'text-gray-900' : 'text-gray-600'} ${line.type === 'cost' || line.type === 'expense' ? 'pl-2' : ''}`}>
                                       {line.label}
                                   </span>
                                   <span className={`text-sm ${line.color ? line.color : (line.type === 'revenue' ? 'text-emerald-600' : (line.type === 'result' ? 'text-gray-900' : 'text-red-500'))}`}>
                                       {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(line.value)}
                                   </span>
                               </div>
                           ))}
                       </div>
                   </Card>

                   {/* Fluxo de Caixa */}
                   <Card title="Fluxo de Caixa (Realizado)" className="lg:col-span-2">
                       <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={financialStats.cashFlowData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                                    <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(val) => `R$${val/1000}k`} />
                                    <Tooltip contentStyle={{ borderRadius: '8px' }} formatter={(val: number) => `R$ ${val.toFixed(2)}`} />
                                    <Legend />
                                    <Bar dataKey="Entradas" fill="#10b981" barSize={20} radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Saídas" fill="#ef4444" barSize={20} radius={[4, 4, 0, 0]} />
                                    <Line type="monotone" dataKey="Saldo" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} />
                                </ComposedChart>
                            </ResponsiveContainer>
                       </div>
                   </Card>
              </div>
          </div>
      )}

      {/* --- ABA 2: OS (Antiga aba principal) --- */}
      {activeTab === 'os' && (
          <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Status das Ordens">
                    <div className="h-72 flex justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={osStatusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {osStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
                <Card title="Eficiência Operacional">
                     <div className="flex flex-col items-center justify-center h-72">
                         <div className="text-center mb-6">
                             <p className="text-gray-500">Taxa de Conclusão</p>
                             <h3 className="text-4xl font-bold text-blue-600">
                                 {filteredOrders.length > 0 
                                    ? Math.round((finishedOrders / filteredOrders.length) * 100) 
                                    : 0}%
                             </h3>
                             <p className="text-xs text-gray-400">OS Finalizadas vs Totais</p>
                         </div>
                         <div className="text-center">
                             <p className="text-gray-500">Total de Atendimentos</p>
                             <h3 className="text-2xl font-bold text-gray-800">{filteredOrders.length}</h3>
                         </div>
                     </div>
                </Card>
              </div>
          </div>
      )}

      {/* --- ABA 3: EQUIPE TÉCNICA --- */}
      {activeTab === 'team' && (
          <div className="space-y-6 animate-fade-in">
              <Card title="Performance por Técnico">
                  <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                              <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Técnico</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">OS Atribuídas</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">OS Finalizadas</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Taxa de Conclusão</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receita (OS)</th>
                              </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                              {techPerformance.map((tech, idx) => {
                                  const rate = tech.total > 0 ? (tech.finished / tech.total) * 100 : 0;
                                  return (
                                      <tr key={idx}>
                                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{tech.name}</td>
                                          <td className="px-6 py-4 whitespace-nowrap text-gray-500">{tech.total}</td>
                                          <td className="px-6 py-4 whitespace-nowrap text-gray-500">{tech.finished}</td>
                                          <td className="px-6 py-4 whitespace-nowrap">
                                              <div className="flex items-center">
                                                  <span className="text-sm text-gray-700 mr-2">{rate.toFixed(0)}%</span>
                                                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                      <div className="h-full bg-emerald-500" style={{ width: `${rate}%` }}></div>
                                                  </div>
                                              </div>
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap font-bold text-emerald-600">
                                              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(tech.revenue)}
                                          </td>
                                      </tr>
                                  );
                              })}
                          </tbody>
                      </table>
                  </div>
              </Card>
          </div>
      )}

      {/* --- ABA 4: FROTA --- */}
      {activeTab === 'fleet' && (
          <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="border-l-4 border-l-blue-500">
                      <div className="flex justify-between">
                          <div>
                              <p className="text-gray-500 text-sm">Quilometragem Total</p>
                              <h3 className="text-2xl font-bold mt-1">{fleetStats.totalKm.toLocaleString()} km</h3>
                          </div>
                          <Truck className="w-8 h-8 text-blue-100" />
                      </div>
                  </Card>
                  <Card className="border-l-4 border-l-emerald-500">
                      <div className="flex justify-between">
                          <div>
                              <p className="text-gray-500 text-sm">Veículos Ativos</p>
                              <h3 className="text-2xl font-bold mt-1">{fleetStats.activeVehicles}</h3>
                          </div>
                          <CheckCircle className="w-8 h-8 text-emerald-100" />
                      </div>
                  </Card>
                  <Card className="border-l-4 border-l-red-500">
                      <div className="flex justify-between">
                          <div>
                              <p className="text-gray-500 text-sm">Alertas (Checklist)</p>
                              <h3 className="text-2xl font-bold mt-1">{fleetStats.issuesFound}</h3>
                          </div>
                          <AlertTriangle className="w-8 h-8 text-red-100" />
                      </div>
                  </Card>
              </div>
          </div>
      )}

      {/* --- ABA 5: ESTOQUE --- */}
      {activeTab === 'stock' && (
          <div className="space-y-6 animate-fade-in">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                      <div className="flex justify-between items-start">
                          <div>
                              <p className="text-gray-500 text-sm">Valor Total em Estoque</p>
                              <h3 className="text-2xl font-bold mt-1 text-emerald-600">
                                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stockStats.totalValue)}
                              </h3>
                          </div>
                          <DollarSign className="w-8 h-8 text-emerald-100" />
                      </div>
                  </Card>
                  <Card>
                      <div className="flex justify-between items-start">
                          <div>
                              <p className="text-gray-500 text-sm">Itens com Estoque Baixo</p>
                              <h3 className={`text-2xl font-bold mt-1 ${stockStats.lowStockItems.length > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                                  {stockStats.lowStockItems.length}
                              </h3>
                          </div>
                          <AlertTriangle className={`w-8 h-8 ${stockStats.lowStockItems.length > 0 ? 'text-red-100' : 'text-gray-100'}`} />
                      </div>
                  </Card>
               </div>
          </div>
      )}
    </div>
  );
};

export default Reports;