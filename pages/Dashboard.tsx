


import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Card, Button, Badge } from '../components/Common';
import { MOCK_ORDERS, STATUS_COLORS, MAP_PIN_COLORS } from '../constants';
import { OSStatus, UserRole, TransactionType } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { CheckCircle, Clock, AlertTriangle, DollarSign, TrendingUp, User as UserIcon, Target, Star, MapPin, Phone, MessageSquare, PenTool } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { orders, currentUser, transactions, technicians, vehicles, updateOrder } = useData();
  const navigate = useNavigate();
  
  // --- STATES PARA CLIENTE ---
  const [clientValidationOS, setClientValidationOS] = useState<string | null>(null); // ID da OS a validar
  const [signatureData, setSignatureData] = useState('');
  const [rating, setRating] = useState(5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  
  // MAPA
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);

  // --- LÓGICA PARA CLIENTE ---
  if (currentUser.role === UserRole.CLIENT) {
      const myOrders = orders.filter(o => o.client.id === currentUser.id);
      const pendingValidation = myOrders.find(o => o.waitingClientValidation);
      const activeOrder = myOrders.find(o => o.status === OSStatus.IN_PROGRESS || o.status === OSStatus.NEXT);
      
      // Veículo do técnico da OS ativa
      const activeVehicle = activeOrder?.technicianId 
          ? vehicles.find(v => v.technicianId === activeOrder.technicianId) 
          : null;

      // --- Funções de Assinatura ---
      const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
          isDrawing.current = true;
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const rect = canvas.getBoundingClientRect();
          const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).nativeEvent.offsetX;
          const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).nativeEvent.offsetY;
          ctx.beginPath();
          ctx.moveTo(x, y);
      };

      const draw = (e: React.MouseEvent | React.TouchEvent) => {
          if (!isDrawing.current) return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const rect = canvas.getBoundingClientRect();
          const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).nativeEvent.offsetX;
          const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).nativeEvent.offsetY;
          ctx.lineTo(x, y);
          ctx.stroke();
      };

      const stopDrawing = () => {
          if (!isDrawing.current) return;
          isDrawing.current = false;
          if (canvasRef.current) setSignatureData(canvasRef.current.toDataURL());
      };

      const handleValidate = () => {
          if(!clientValidationOS) return;
          const os = orders.find(o => o.id === clientValidationOS);
          if(!os) return;

          const updatedOS = {
              ...os,
              status: OSStatus.FINISHED,
              waitingClientValidation: false,
              finalization: {
                  ...os.finalization!,
                  clientSignatureUrl: signatureData,
                  clientValidated: true,
                  clientRating: rating
              }
          };
          updateOrder(updatedOS);
          setClientValidationOS(null);
          alert('Serviço validado com sucesso! Obrigado pela preferência.');
      };

      // --- Efeito Mapa ---
      useEffect(() => {
          const L = (window as any).L;
          if (!activeVehicle || !mapRef.current || !L) return;

          // Se mapa já existe, remove para recriar ou atualiza
          if (leafletMap.current) {
              leafletMap.current.remove();
          }

          const lat = activeVehicle.lastLat || -23.550520; // Default SP ou Mock
          const lng = activeVehicle.lastLng || -46.633308;

          leafletMap.current = L.map(mapRef.current).setView([lat, lng], 14);

          L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap',
            maxZoom: 20
          }).addTo(leafletMap.current);

          const iconHtml = `
            <div style="background-color: #10b981; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="4" height="4" x="9" y="9" rx="1"/><path d="M15 2h-6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/><path d="M7 17h10"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>
            </div>
          `;

          const customIcon = L.divIcon({
            html: iconHtml,
            className: 'custom-pin', 
            iconSize: [40, 40],
            iconAnchor: [20, 20]
          });

          L.marker([lat, lng], { icon: customIcon })
           .addTo(leafletMap.current)
           .bindPopup(`<b>Técnico à caminho</b><br>${activeVehicle.model} - ${activeVehicle.plate}`)
           .openPopup();

           return () => {
               if(leafletMap.current) {
                   leafletMap.current.remove();
                   leafletMap.current = null;
               }
           }

      }, [activeVehicle]);


      return (
          <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
              {/* Header Cliente */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Olá, {currentUser.name}</h1>
                  <p className="text-gray-500 mt-1">Bem-vindo ao seu portal de serviços.</p>
                </div>
                <div className="flex items-center gap-3">
                   <Button onClick={() => navigate('/chat')} variant="secondary">
                       <MessageSquare className="w-4 h-4 mr-2" /> Falar com Suporte
                   </Button>
                </div>
              </div>

              {/* Alerta de Validação */}
              {pendingValidation && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm animate-pulse">
                      <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                              <PenTool className="w-6 h-6" />
                          </div>
                          <div>
                              <h3 className="font-bold text-blue-900 text-lg">Validação Necessária</h3>
                              <p className="text-blue-700">O técnico finalizou a OS <b>#{pendingValidation.osNumber}</b>. Por favor, confirme o serviço.</p>
                          </div>
                      </div>
                      <Button onClick={() => setClientValidationOS(pendingValidation.id)} className="bg-blue-600 hover:bg-blue-700 text-white shadow-md">
                          Validar Agora
                      </Button>
                  </div>
              )}

              {/* Status e Mapa em Tempo Real */}
              {activeOrder && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card title="Status do Serviço Atual">
                          <div className="p-4 space-y-6">
                              <div className="flex items-center justify-between">
                                  <span className="text-gray-500">Ordem de Serviço</span>
                                  <span className="font-bold text-xl">#{activeOrder.osNumber}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                  <span className="text-gray-500">Status</span>
                                  <Badge className={`${activeOrder.status === OSStatus.NEXT ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'} text-lg px-3 py-1`}>
                                      {activeOrder.status === OSStatus.NEXT ? 'Técnico a Caminho' : 'Em Execução'}
                                  </Badge>
                              </div>
                              
                              <div className="pt-4 border-t border-gray-100">
                                  <h4 className="font-bold text-gray-700 mb-3">Técnico Responsável</h4>
                                  {activeOrder.technicianId && technicians.find(t => t.id === activeOrder.technicianId) ? (
                                      <div className="flex items-center gap-4">
                                          <img 
                                            src={technicians.find(t => t.id === activeOrder.technicianId)?.avatarUrl} 
                                            className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500"
                                          />
                                          <div>
                                              <p className="font-bold text-gray-900">{technicians.find(t => t.id === activeOrder.technicianId)?.name}</p>
                                              <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="text-emerald-600 pl-0 hover:bg-transparent"
                                                onClick={() => navigate('/chat')}
                                              >
                                                  <MessageSquare className="w-4 h-4 mr-1" /> Enviar Mensagem
                                              </Button>
                                          </div>
                                      </div>
                                  ) : (
                                      <p className="text-gray-400">Técnico não atribuído</p>
                                  )}
                              </div>
                          </div>
                      </Card>

                      <Card className="min-h-[300px] overflow-hidden relative">
                           {activeVehicle ? (
                               <>
                                   <div ref={mapRef} className="absolute inset-0 z-0" />
                                   <div className="absolute top-4 left-4 z-[400] bg-white/90 backdrop-blur px-3 py-1 rounded-lg shadow-lg text-xs font-bold text-emerald-800 flex items-center gap-2">
                                       <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                       Localização em Tempo Real
                                   </div>
                               </>
                           ) : (
                               <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 flex-col">
                                   <MapPin className="w-10 h-10 mb-2 opacity-20" />
                                   <p>Localização indisponível</p>
                               </div>
                           )}
                      </Card>
                  </div>
              )}

              {/* Lista de Ordens */}
              <Card title="Histórico de Serviços">
                   <div className="overflow-x-auto">
                       <table className="min-w-full text-sm text-left">
                           <thead className="bg-gray-50 text-gray-500">
                               <tr>
                                   <th className="px-6 py-3">OS</th>
                                   <th className="px-6 py-3">Data</th>
                                   <th className="px-6 py-3">Serviço</th>
                                   <th className="px-6 py-3">Status</th>
                                   <th className="px-6 py-3 text-right">Valor</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-gray-100">
                               {myOrders.map(os => (
                                   <tr key={os.id} className="hover:bg-gray-50 transition-colors">
                                       <td className="px-6 py-4 font-medium">#{os.osNumber}</td>
                                       <td className="px-6 py-4">{new Date(os.date).toLocaleDateString()}</td>
                                       <td className="px-6 py-4">{os.type}</td>
                                       <td className="px-6 py-4">
                                           <Badge className={STATUS_COLORS[os.status]}>{os.status}</Badge>
                                       </td>
                                       <td className="px-6 py-4 text-right font-bold text-gray-700">
                                           {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(os.value)}
                                       </td>
                                   </tr>
                               ))}
                               {myOrders.length === 0 && (
                                   <tr>
                                       <td colSpan={5} className="text-center py-8 text-gray-500">
                                           Você ainda não possui serviços registrados.
                                       </td>
                                   </tr>
                               )}
                           </tbody>
                       </table>
                   </div>
              </Card>

              {/* Modal de Validação */}
              {clientValidationOS && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
                          <h2 className="text-xl font-bold text-gray-900 mb-4">Validar Serviço</h2>
                          <p className="text-gray-600 mb-6 text-sm">
                              Por favor, assine abaixo para confirmar que o serviço foi realizado conforme esperado.
                          </p>

                          <div className="border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 relative h-48 touch-none mb-4">
                                <canvas 
                                    ref={canvasRef}
                                    className="w-full h-full cursor-crosshair rounded-xl"
                                    width={400}
                                    height={192}
                                    onMouseDown={startDrawing}
                                    onMouseMove={draw}
                                    onMouseUp={stopDrawing}
                                    onMouseLeave={stopDrawing}
                                    onTouchStart={startDrawing}
                                    onTouchMove={draw}
                                    onTouchEnd={stopDrawing}
                                />
                                {!signatureData && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-400 text-sm">
                                        Assine aqui
                                    </div>
                                )}
                                <button 
                                    onClick={() => {
                                        const canvas = canvasRef.current;
                                        if(canvas) {
                                            const ctx = canvas.getContext('2d');
                                            ctx?.clearRect(0,0, canvas.width, canvas.height);
                                            setSignatureData('');
                                        }
                                    }}
                                    className="absolute top-2 right-2 text-xs bg-white border border-gray-200 px-2 py-1 rounded text-gray-500 hover:text-red-500"
                                >
                                    Limpar
                                </button>
                          </div>

                          <div className="mb-6">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Sua Avaliação</label>
                              <div className="flex gap-2">
                                  {[1,2,3,4,5].map(star => (
                                      <button 
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className={`p-2 rounded-full transition-colors ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                                      >
                                          <Star className="w-8 h-8 fill-current" />
                                      </button>
                                  ))}
                              </div>
                          </div>

                          <div className="flex gap-3">
                              <Button variant="secondary" onClick={() => setClientValidationOS(null)} className="flex-1">Cancelar</Button>
                              <Button onClick={handleValidate} disabled={!signatureData} className="flex-1">Confirmar</Button>
                          </div>
                      </div>
                  </div>
              )}
          </div>
      );
  }

  // --- LÓGICA PARA TÉCNICO ---
  if (currentUser.role === UserRole.TECHNICIAN) {
      // Dados do Técnico Logado
      const techData = technicians.find(t => t.id === currentUser.id);
      const currentMonth = new Date().getMonth();
      
      // OS do mês atual
      const myMonthOrders = orders.filter(o => 
          o.technicianId === currentUser.id && 
          o.status === OSStatus.FINISHED &&
          new Date(o.date).getMonth() === currentMonth
      );
      
      // Receita Gerada
      const totalRevenue = myMonthOrders.reduce((acc, o) => acc + o.value, 0);

      // Comissões do mês (baseado nas transações geradas)
      const myCommissions = transactions.filter(t => 
          t.entityId === currentUser.id && 
          t.type === 'expense' &&
          (t.category === 'Salários' || t.category === 'Comissões') &&
          new Date(t.dueDate).getMonth() === (currentMonth + 1) % 12 // Geralmente paga no mês seguinte, ou ajustamos conforme a data de geração
          // Simplificação: Pegar transações geradas no mês atual ou referentes ao mês atual
      );
      
      // Para visualização em tempo real, podemos recalcular ou pegar as pendentes
      const estimatedCommission = transactions.filter(t => 
          t.entityId === currentUser.id && 
          t.status === 'pending' &&
          t.description.includes('Comissão')
      ).reduce((acc, t) => acc + t.amount, 0);

      // Metas
      const nextGoal = techData?.commissionConfig?.goals
          .filter(g => g.targetAmount > totalRevenue)
          .sort((a, b) => a.targetAmount - b.targetAmount)[0];
      
      const progress = nextGoal 
        ? (totalRevenue / nextGoal.targetAmount) * 100 
        : 100;

      return (
          <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Painel do Técnico</h1>
                  <p className="text-gray-500 mt-1">Acompanhe seu desempenho e comissões.</p>
                </div>
                <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100 shadow-sm flex items-center gap-2">
                   <UserIcon className="w-4 h-4" /> {currentUser.name}
                </span>
              </div>

              {/* Cards de Resumo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                      <div className="p-2">
                          <div className="flex justify-between items-start">
                              <div>
                                  <p className="text-emerald-100 text-sm font-medium">Comissão Estimada (A Receber)</p>
                                  <h3 className="text-3xl font-bold mt-2">R$ {estimatedCommission.toFixed(2)}</h3>
                              </div>
                              <DollarSign className="w-8 h-8 text-emerald-200 opacity-80" />
                          </div>
                          <div className="mt-4 text-xs text-emerald-100 bg-white/20 inline-block px-2 py-1 rounded">
                              Referente a {myMonthOrders.length} serviços finalizados
                          </div>
                      </div>
                  </Card>

                  <Card className="border-l-4 border-l-blue-500">
                      <div className="flex justify-between items-center">
                           <div>
                               <p className="text-gray-500 text-sm font-medium">Receita Gerada (Mês)</p>
                               <h3 className="text-2xl font-bold text-gray-900 mt-1">R$ {totalRevenue.toFixed(2)}</h3>
                           </div>
                           <TrendingUp className="w-8 h-8 text-blue-100" />
                      </div>
                      <div className="mt-4 w-full bg-gray-100 rounded-full h-2.5">
                          <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-right">
                          {nextGoal ? `Faltam R$ ${(nextGoal.targetAmount - totalRevenue).toFixed(2)} para próxima meta` : 'Todas as metas batidas! 🚀'}
                      </p>
                  </Card>
                  
                  {nextGoal && (
                      <Card className="bg-purple-50 border border-purple-100">
                           <div className="flex flex-col items-center justify-center h-full text-center">
                               <Target className="w-10 h-10 text-purple-500 mb-2" />
                               <h4 className="font-bold text-purple-800">Próxima Meta: R$ {nextGoal.targetAmount}</h4>
                               <p className="text-sm text-purple-600 mt-1">
                                   Prêmio: <span className="font-bold">{nextGoal.bonusType === 'percentage_plus' ? `+${nextGoal.bonusValue}% Comissão` : `+R$ ${nextGoal.bonusValue}`}</span>
                               </p>
                           </div>
                      </Card>
                  )}
              </div>

              {/* Configuração Atual e Histórico */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card title="Suas Taxas Atuais" className="col-span-1">
                       <div className="space-y-4">
                           <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                               <span className="text-gray-600 text-sm">Mão de Obra</span>
                               <span className="font-bold text-emerald-600 text-lg">{techData?.commissionConfig?.serviceCommissionRate}%</span>
                           </div>
                           <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                               <span className="text-gray-600 text-sm">Produtos/Peças</span>
                               <span className="font-bold text-blue-600 text-lg">{techData?.commissionConfig?.productCommissionRate}%</span>
                           </div>
                           <div className="p-3 border border-yellow-200 bg-yellow-50 rounded-lg">
                               <p className="text-xs text-yellow-800 flex items-center gap-1 font-bold mb-1">
                                   <Star className="w-3 h-3" /> Bônus Ativos
                               </p>
                               <p className="text-xs text-yellow-700">
                                   Seus bônus são calculados automaticamente ao fechar a OS se a meta mensal for atingida.
                               </p>
                           </div>
                       </div>
                  </Card>

                  <Card title="Últimos Serviços Finalizados" className="lg:col-span-2">
                       <div className="overflow-x-auto">
                           <table className="min-w-full text-sm text-left">
                               <thead className="bg-gray-50 text-gray-500">
                                   <tr>
                                       <th className="px-4 py-2">OS</th>
                                       <th className="px-4 py-2">Cliente</th>
                                       <th className="px-4 py-2">Data</th>
                                       <th className="px-4 py-2">Valor Total</th>
                                       <th className="px-4 py-2 text-right">Status Pagto</th>
                                   </tr>
                               </thead>
                               <tbody className="divide-y divide-gray-100">
                                   {myMonthOrders.slice(0, 5).map(os => (
                                       <tr key={os.id}>
                                           <td className="px-4 py-3 font-medium">#{os.osNumber}</td>
                                           <td className="px-4 py-3">{os.client.name}</td>
                                           <td className="px-4 py-3">{new Date(os.date).toLocaleDateString()}</td>
                                           <td className="px-4 py-3">R$ {os.value.toFixed(2)}</td>
                                           <td className="px-4 py-3 text-right">
                                               <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Calculado</span>
                                           </td>
                                       </tr>
                                   ))}
                                   {myMonthOrders.length === 0 && (
                                       <tr>
                                           <td colSpan={5} className="text-center py-4 text-gray-400">Nenhuma OS finalizada este mês.</td>
                                       </tr>
                                   )}
                               </tbody>
                           </table>
                       </div>
                  </Card>
              </div>
          </div>
      );
  }

  // --- LÓGICA PARA ADMIN (DASHBOARD ORIGINAL) ---
  
  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.status === OSStatus.FINISHED).length;
  const inProgressOrders = orders.filter(o => o.status === OSStatus.IN_PROGRESS).length;
  const totalRevenue = orders.reduce((acc, curr) => acc + curr.value, 0);

  const dataStatus = [
    { name: 'Aguardando', value: 4 },
    { name: 'Em Execução', value: 2 },
    { name: 'Finalizada', value: 8 },
    { name: 'Cancelada', value: 1 },
  ];

  const dataRevenue = [
    { day: 'Seg', val: 1200 },
    { day: 'Ter', val: 1800 },
    { day: 'Qua', val: 1400 },
    { day: 'Qui', val: 2200 },
    { day: 'Sex', val: 1900 },
    { day: 'Sáb', val: 800 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Visão Geral</h1>
          <p className="text-gray-500 mt-1">Bem-vindo de volta, {currentUser.name}. Aqui está o resumo de hoje.</p>
        </div>
        <span className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full border shadow-sm">
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total de OS</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{totalOrders}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <ClipboardListIcon className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-600">
            <TrendingUp className="w-4 h-4 mr-1" />
            <span>+12% vs mês passado</span>
          </div>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Receita Estimada</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalRevenue)}
              </p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <DollarSign className="w-6 h-6 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-600">
            <TrendingUp className="w-4 h-4 mr-1" />
            <span>+5% vs mês passado</span>
          </div>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Em Execução</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{inProgressOrders}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Clock className="w-6 h-6 text-orange-500" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            2 técnicos em campo
          </div>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Finalizadas (Hoje)</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{completedOrders}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <CheckCircle className="w-6 h-6 text-purple-500" />
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            Taxa de sucesso: 100%
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Evolução de Receita (Semanal)">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(val) => `R$ ${val}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="val" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Status das Ordens">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataStatus} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#4b5563" width={100} fontSize={13} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card title="Últimas Atualizações">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">OS #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {order.osNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {order.client.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${STATUS_COLORS[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// Missing Icon wrapper
const ClipboardListIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>
);

export default Dashboard;