import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Card, Button, Input, Badge } from '../components/Common';
import { STATUS_COLORS, PRIORITY_COLORS } from '../constants';
import { ServiceOrder, ServiceType, OSStatus, OSPriority, StockItem, LaborItem, UserRole } from '../types';
import { Plus, Edit2, Trash2, MapPin, Sparkles, X, Camera, Image as ImageIcon, ArrowUp, ArrowDown, AlertTriangle, ArrowUpDown, AlertCircle, Package, Wrench, Minus, Truck, Navigation, CheckCircle, Filter, Calendar, Hammer, Loader2 } from 'lucide-react';
import { analyzeServiceOrder } from '../services/geminiService';
import { useData } from '../contexts/DataContext';
import { RouteModal } from '../components/RouteModal';
import { useLocation, useNavigate } from 'react-router-dom';

const FINAL_CHECKLIST_TEMPLATE = [
    'Serviço executado conforme solicitado',
    'Local limpo e organizado',
    'Equipamentos testados e funcionando',
    'Cliente orientado sobre o uso'
];

const ServiceOrders: React.FC = () => {
  const { orders, addOrder, updateOrder, deleteOrder, reorderOrders, clients, technicians, products, removeStockFromTechnician, currentUser, loadingOrders } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formData, setFormData] = useState<Partial<ServiceOrder>>({});
  const [modalTab, setModalTab] = useState<'details' | 'costs'>('details');
  
  // Material States
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [materialQty, setMaterialQty] = useState(1);

  // Labor States
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState(0);

  // Finalization States
  const [finalDescription, setFinalDescription] = useState('');
  const [finalPhotos, setFinalPhotos] = useState<string[]>([]);
  const [checklistState, setChecklistState] = useState<boolean[]>(new Array(FINAL_CHECKLIST_TEMPLATE.length).fill(false));
  const [signatureData, setSignatureData] = useState<string>('');
  const [clientPhotoData, setClientPhotoData] = useState<string>('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  // Client Specific States
  const [clientObservation, setClientObservation] = useState('');

  // Filters
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterTechnician, setFilterTechnician] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const finalPhotoInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isDrawing = useRef(false);

  const [loadingCep, setLoadingCep] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  
  const [routeModalUrl, setRouteModalUrl] = useState<string | null>(null);
  
  const isTechnician = currentUser.role === UserRole.TECHNICIAN;
  const isAdmin = currentUser.role === UserRole.ADMIN;
  const isClient = currentUser.role === UserRole.CLIENT;

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const orderIdToOpen = params.get('open');
    if (orderIdToOpen && orders.length > 0) {
      const orderToOpen = orders.find(o => o.id === orderIdToOpen);
      if (orderToOpen) {
        handleOpenModal(orderToOpen);
        // Limpa o parâmetro da URL para não reabrir ao atualizar
        navigate('/orders', { replace: true });
      }
    }
  }, [location.search, orders]);

  // --- FILTRO DE VISUALIZAÇÃO ---
  const filteredOrders = useMemo(() => {
      let result = orders;

      // 1. Regra de Negócio por Perfil
      if (isTechnician) {
          result = result.filter(o => o.technicianId === currentUser.id);
      } else if (isClient) {
          result = result.filter(o => o.client.id === currentUser.id);
      }
      
      // 2. Filtros da Barra (Relatório)
      if (filterStartDate) {
          result = result.filter(o => new Date(o.date) >= new Date(filterStartDate));
      }
      
      if (filterEndDate) {
          const end = new Date(filterEndDate);
          end.setHours(23, 59, 59, 999);
          result = result.filter(o => new Date(o.date) <= end);
      }

      if (filterType) {
          result = result.filter(o => o.type === filterType);
      }

      if (filterTechnician) {
          result = result.filter(o => o.technicianId === filterTechnician);
      }

      return result;
  }, [orders, currentUser, isTechnician, isClient, filterStartDate, filterEndDate, filterType, filterTechnician]);

  const handleOpenModal = (order?: ServiceOrder) => {
    setModalTab('details');
    setClientObservation(''); // Resetar observação do cliente
    if (order) {
      setFormData(order);
      setSelectedOrder(order);
      setSelectedClientId(order.client.id);
      setAiAnalysis(''); 
    } else {
      setFormData({
        osNumber: `2024-00${orders.length + 1}`,
        status: OSStatus.PENDING,
        type: ServiceType.MAINTENANCE,
        priority: OSPriority.NORMAL,
        date: new Date().toISOString().split('T')[0],
        value: 0,
        laborItems: [],
        description: '',
        attachments: [],
        usedParts: [],
        client: isClient ? { ...currentUser, address: 'Endereço cadastrado', lat: 0, lng: 0 } as any : { 
            id: 'manual', 
            name: '', 
            phone: '', 
            address: '', 
            lat: 0, 
            lng: 0,
            zipCode: '',
            street: '',
            number: '',
            city: '',
            state: ''
        }
      });
      setSelectedClientId(isClient ? currentUser.id : 'new');
      setSelectedOrder(null);
      setAiAnalysis('');
    }
    setIsModalOpen(true);
  };

  const handleOpenFinalize = (order: ServiceOrder) => {
      setSelectedOrder(order);
      setFinalDescription('');
      setFinalPhotos([]);
      setChecklistState(new Array(FINAL_CHECKLIST_TEMPLATE.length).fill(false));
      setSignatureData('');
      setClientPhotoData('');
      setIsFinalizeModalOpen(true);
  };

  // --- Start of Signature & Camera Logic (omitted for brevity, assume existing) ---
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
  const startCamera = async () => {
      setIsCameraOpen(true);
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) { alert('Erro ao acessar a câmera.'); setIsCameraOpen(false); }
  };
  const takePhoto = () => {
      if (videoRef.current) {
          const canvas = document.createElement('canvas');
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
          setClientPhotoData(canvas.toDataURL('image/jpeg'));
          const stream = videoRef.current.srcObject as MediaStream;
          stream?.getTracks().forEach(track => track.stop());
          setIsCameraOpen(false);
      }
  };
  // --- End of Signature & Camera Logic ---

  const handleFinalizeSubmit = (submitToClient: boolean = false) => {
      if (!selectedOrder) return;
      if (checklistState.includes(false)) {
          alert('É necessário marcar todos os itens do checklist para prosseguir.');
          return;
      }
      const updatedOrder: ServiceOrder = {
          ...selectedOrder,
          status: submitToClient ? OSStatus.IN_PROGRESS : OSStatus.FINISHED,
          waitingClientValidation: submitToClient, 
          finalization: {
              finishedAt: new Date().toISOString(),
              finalDescription,
              checklistItems: FINAL_CHECKLIST_TEMPLATE.map((label, idx) => ({ label, checked: checklistState[idx] })),
              servicePhotos: finalPhotos,
              clientSignatureUrl: signatureData,
              clientPhotoUrl: clientPhotoData
          }
      };
      updateOrder(updatedOrder);
      setIsFinalizeModalOpen(false);
      alert(submitToClient ? 'Enviado para validação do cliente!' : 'OS finalizada com sucesso!');
  };

  const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const clientId = e.target.value;
    setSelectedClientId(clientId);
    if (clientId === 'new') {
      setFormData(prev => ({ 
          ...prev, 
          client: { id: 'manual', name: '', phone: '', address: '', lat: 0, lng: 0, zipCode: '', street: '', number: '', city: '', state: '' } 
        }));
    } else {
      const existingClient = clients.find(c => c.id === clientId);
      if (existingClient) setFormData(prev => ({ ...prev, client: existingClient }));
    }
  };

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    if (selectedClientId !== 'new') return;
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length !== 8) return;
    setLoadingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      if (!data.erro && formData.client) {
        setFormData(prev => ({
          ...prev,
          client: { ...prev.client!, street: data.logradouro, neighborhood: data.bairro, city: data.localidade, state: data.uf, address: `${data.logradouro}, ${prev.client?.number || 'S/N'} - ${data.localidade}` }
        }));
      }
    } catch (error) { console.error("Erro CEP", error); } finally { setLoadingCep(false); }
  };

  const handleRouteClick = (order: ServiceOrder) => {
    const clientForRoute = clients.find(c => c.id === order.client.id);
    if (clientForRoute && clientForRoute.lat && clientForRoute.lng && clientForRoute.lat !== 0 && clientForRoute.lng !== 0) {
        const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${clientForRoute.lat},${clientForRoute.lng}&travelmode=driving`;
        setRouteModalUrl(routeUrl);
    } else {
        alert('Coordenadas de GPS para este cliente não foram encontradas. Verifique o cadastro do cliente na página "Clientes" e atualize o GPS.');
    }
  };

  const calculateTotalValue = (currentUsedParts: StockItem[], currentLaborItems: LaborItem[]): number => {
    const partsTotal = currentUsedParts.reduce((acc, part) => {
      const prod = products.find(p => p.id === part.productId);
      return acc + ((prod?.price || 0) * part.quantity);
    }, 0);
    const laborTotal = currentLaborItems.reduce((acc, item) => acc + item.value, 0);
    return partsTotal + laborTotal;
  };

  const handleAddMaterial = () => {
    if (!selectedMaterialId || materialQty <= 0 || !formData.technicianId) return;
    const technician = technicians.find(t => t.id === formData.technicianId);
    const techItem = technician?.vehicleInventory?.find(i => i.productId === selectedMaterialId);
    if (!techItem || techItem.quantity < materialQty) {
        alert("O técnico não possui quantidade suficiente deste item no veículo.");
        return;
    }
    const currentParts = formData.usedParts || [];
    const existingPartIndex = currentParts.findIndex(p => p.productId === selectedMaterialId);
    let newParts = [...currentParts];
    if (existingPartIndex >= 0) newParts[existingPartIndex].quantity += materialQty;
    else newParts.push({ productId: selectedMaterialId, quantity: materialQty });

    setFormData(prev => ({ ...prev, usedParts: newParts, value: calculateTotalValue(newParts, formData.laborItems || []) }));
    removeStockFromTechnician(formData.technicianId, selectedMaterialId, materialQty);
    setMaterialQty(1); setSelectedMaterialId('');
  };

  const handleRemoveMaterial = (index: number) => {
     const newParts = formData.usedParts!.filter((_, i) => i !== index);
     setFormData(prev => ({ ...prev, usedParts: newParts, value: calculateTotalValue(newParts, formData.laborItems || []) }));
  };

  const handleAddLabor = () => {
      if (!newServiceName || newServicePrice <= 0) return;
      const newItem: LaborItem = { id: Math.random().toString(36).substr(2, 9), description: newServiceName, value: newServicePrice };
      const newLabor = [...(formData.laborItems || []), newItem];
      setFormData(prev => ({ ...prev, laborItems: newLabor, value: calculateTotalValue(formData.usedParts || [], newLabor) }));
      setNewServiceName(''); setNewServicePrice(0);
  };

  const handleRemoveLabor = (index: number) => {
      const newLabor = (formData.laborItems || []).filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, laborItems: newLabor, value: calculateTotalValue(formData.usedParts || [], newLabor) }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrder) {
      let orderToUpdate = formData as ServiceOrder;
      // SEGURANÇA: Se for cliente, restaura os campos que ele não pode editar e anexa a observação
      if (isClient) {
          const originalDesc = selectedOrder.description || '';
          const newDesc = clientObservation 
              ? `${originalDesc}\n\n[Observação do Cliente - ${new Date().toLocaleString()}]:\n${clientObservation}` 
              : originalDesc;

          orderToUpdate = {
              ...selectedOrder,
              description: newDesc, // Concatena observação sem perder o histórico
              attachments: formData.attachments || selectedOrder.attachments,
              // Campos protegidos
              osNumber: selectedOrder.osNumber,
              status: selectedOrder.status,
              type: selectedOrder.type,
              priority: selectedOrder.priority,
              technicianId: selectedOrder.technicianId,
              date: selectedOrder.date,
              client: selectedOrder.client,
              value: selectedOrder.value,
              usedParts: selectedOrder.usedParts,
              laborItems: selectedOrder.laborItems
          };
      }
      await updateOrder(orderToUpdate);
    } else {
      await addOrder({
        ...formData,
        technicianId: formData.technicianId || null,
        attachments: formData.attachments || [],
        value: formData.value || 0,
        laborItems: formData.laborItems || []
      } as ServiceOrder);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta OS?')) await deleteOrder(id);
  };

  const handleAnalyzeWithAI = async () => {
    if (!formData.description || !formData.type) return;
    setIsAnalyzing(true);
    const result = await analyzeServiceOrder(formData.description, formData.type);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData(prev => ({ ...prev, attachments: [reader.result as string, ...(prev.attachments || [])] }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleFinalPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setFinalPhotos(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
    }
  };

  const removePhoto = (index: number) => {
      setFormData(prev => ({ ...prev, attachments: prev.attachments?.filter((_, i) => i !== index) }));
  };

  const handleSortChange = (criteria: string) => {
    const sortedOrders = [...orders];
    // Sort logic simplified for brevity
    if (criteria === 'priority') sortedOrders.sort((a, b) => (a.priority === OSPriority.URGENT ? -1 : 1));
    else if (criteria === 'date') sortedOrders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    reorderOrders(sortedOrders);
  };

  const moveOrder = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === orders.length - 1) return;
    const newOrders = [...orders];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newOrders[index], newOrders[targetIndex]] = [newOrders[targetIndex], newOrders[index]];
    reorderOrders(newOrders);
  };

  const assignedTechnician = technicians.find(t => t.id === formData.technicianId);
  const grandTotal = (formData.value || 0);

  if (loadingOrders) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="ml-4 text-gray-500">Carregando ordens de serviço...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Ordens de Serviço</h1>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
           <Button variant="secondary" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="w-4 h-4 mr-2" />
              {showFilters ? 'Ocultar Filtros' : 'Filtrar Relatório'}
           </Button>
           {!isClient && (
            <div className="relative min-w-[200px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ArrowUpDown className="h-4 w-4 text-gray-400" />
                </div>
                <select 
                    className="block w-full pl-10 pr-4 py-2 text-sm border-gray-300 focus:ring-emerald-500 focus:border-emerald-500 rounded-lg shadow-sm appearance-none bg-white"
                    onChange={(e) => handleSortChange(e.target.value)}
                    defaultValue=""
                    disabled={isTechnician} 
                >
                    <option value="" disabled>Ordenar fila...</option>
                    <option value="priority">🚨 Prioridade</option>
                    <option value="date">📅 Mais Recentes</option>
                    <option value="status">📌 Status</option>
                </select>
            </div>
           )}
          <Button onClick={() => handleOpenModal()} className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Nova OS
          </Button>
        </div>
      </div>

      {showFilters && (
        <Card className="p-4 bg-gray-50 border-emerald-100 animate-fade-in">
           <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="w-full md:w-auto">
                    <label className="text-xs font-bold text-gray-500 mb-1 block">De Data</label>
                    <div className="relative">
                        <Calendar className="w-4 h-4 absolute left-2 top-2.5 text-gray-400" />
                        <input type="date" className="pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-full" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} />
                    </div>
                </div>
                <div className="w-full md:w-auto">
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Até Data</label>
                    <div className="relative">
                        <Calendar className="w-4 h-4 absolute left-2 top-2.5 text-gray-400" />
                        <input type="date" className="pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-full" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} />
                    </div>
                </div>
                <div className="w-full md:w-auto min-w-[150px]">
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Tipo de Serviço</label>
                    <select className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                        <option value="">Todos</option>
                        {Object.values(ServiceType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div className="w-full md:w-auto min-w-[150px]">
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Técnico</label>
                    <select className="w-full py-2 px-3 border border-gray-300 rounded-lg text-sm" value={filterTechnician} onChange={(e) => setFilterTechnician(e.target.value)}>
                        <option value="">Todos</option>
                        {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
                <div className="w-full md:w-auto">
                    <Button variant="ghost" size="sm" onClick={() => { setFilterStartDate(''); setFilterEndDate(''); setFilterType(''); setFilterTechnician(''); }} className="text-gray-500">
                        Limpar
                    </Button>
                </div>
           </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4">
        {filteredOrders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">Nenhuma ordem de serviço encontrada.</p>
            </div>
        ) : filteredOrders.map((order, index) => (
          <Card key={order.id} className={`transition-all ${order.priority === OSPriority.URGENT && order.status !== OSStatus.FINISHED ? 'border-l-4 border-l-red-500 bg-red-50/30' : 'hover:shadow-md'} ${order.status === OSStatus.FINISHED ? 'opacity-75 bg-gray-50' : ''}`}>
            <div className="flex flex-col lg:flex-row gap-4">
              {isAdmin && (
                  <div className="hidden lg:flex flex-col justify-center items-center gap-1 border-r border-gray-100 pr-4 mr-2">
                     <button onClick={() => moveOrder(index, 'up')} disabled={index === 0} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-emerald-600 disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                     <span className="text-[10px] font-bold text-gray-400 select-none">#{index + 1}</span>
                     <button onClick={() => moveOrder(index, 'down')} disabled={index === orders.length - 1} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-emerald-600 disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                  </div>
              )}

              {order.attachments && order.attachments.length > 0 && (
                  <div className="w-full lg:w-48 h-48 lg:h-auto shrink-0 relative rounded-lg overflow-hidden bg-gray-100 border border-gray-200 group cursor-pointer" onClick={() => handleOpenModal(order)}>
                      <img src={order.attachments[0]} alt="Evidência" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" /> {order.attachments.length}
                      </div>
                  </div>
              )}

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span className="text-lg font-bold text-gray-900">#{order.osNumber}</span>
                  <Badge className={STATUS_COLORS[order.status]}>{order.status}</Badge>
                  <Badge className={`flex items-center gap-1 ${PRIORITY_COLORS[order.priority]}`}>
                      {order.priority === OSPriority.URGENT && order.status !== OSStatus.FINISHED && <AlertCircle className="w-3 h-3" />}
                      {order.priority}
                  </Badge>
                  <Badge className="bg-gray-100 text-gray-600 border border-gray-200">{order.type}</Badge>
                  {order.waitingClientValidation && <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300 animate-pulse">Aguardando Cliente</Badge>}
                </div>
                <h3 className="text-base font-semibold text-gray-800">{order.client.name}</h3>
                <div className="flex items-center text-sm text-gray-500 mt-1"><MapPin className="w-4 h-4 mr-1 text-gray-400" /> {order.client.address}</div>
                <p className="mt-3 text-sm text-gray-600 line-clamp-2">{order.description}</p>
                {order.status === OSStatus.FINISHED && order.finalization && (
                    <div className="mt-3 text-xs text-emerald-600 font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Finalizado em {new Date(order.finalization.finishedAt).toLocaleString()}</div>
                )}
              </div>

              <div className="flex flex-col lg:items-end justify-between gap-4 border-t lg:border-t-0 lg:border-l pt-4 lg:pt-0 lg:pl-6 border-gray-100 min-w-[200px]">
                <div className="space-y-1">
                  <p className="text-xs text-gray-500">Técnico Responsável</p>
                  <div className="flex items-center gap-2">
                    {order.technicianId ? (
                        <>
                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700">{technicians.find(t => t.id === order.technicianId)?.name.charAt(0) || '?'}</div>
                        <span className="text-sm font-medium text-gray-700">{technicians.find(t => t.id === order.technicianId)?.name || 'Desconhecido'}</span>
                        </>
                    ) : ( <span className="text-sm text-gray-400 italic">Não atribuído</span> )}
                  </div>
                </div>
                <div className="space-y-1">
                    <p className="text-xs text-gray-500">Valor Total</p>
                    <p className="text-lg font-bold text-emerald-600">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.value)}</p>
                </div>

                <div className="flex gap-2 w-full lg:w-auto flex-wrap">
                   {!isClient && order.status !== OSStatus.FINISHED && (
                       <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white w-full" onClick={() => handleOpenFinalize(order)}>
                           <CheckCircle className="w-4 h-4 mr-2" /> Finalizar
                       </Button>
                   )}
                   <Button variant="ghost" size="sm" className="flex-1 lg:flex-none text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" onClick={() => handleRouteClick(order)}>
                        <Navigation className="w-4 h-4" />
                    </Button>
                  <Button variant="secondary" size="sm" className="flex-1 lg:flex-none" onClick={() => handleOpenModal(order)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  {!isClient && !isTechnician && (
                      <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => handleDelete(order.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <RouteModal url={routeModalUrl} onClose={() => setRouteModalUrl(null)} />

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10 pb-0">
                <div className="space-y-4 w-full">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-900">{selectedOrder ? `Editar OS #${selectedOrder.osNumber}` : 'Nova Ordem de Serviço'}</h2>
                        <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-6 h-6" /></button>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={() => setModalTab('details')} className={`pb-3 border-b-2 text-sm font-medium transition-colors ${modalTab === 'details' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Detalhes & Cliente</button>
                        {!isClient && (
                            <button onClick={() => setModalTab('costs')} className={`pb-3 border-b-2 text-sm font-medium transition-colors ${modalTab === 'costs' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Serviços & Peças</button>
                        )}
                        {isClient && (
                            <button onClick={() => setModalTab('costs')} className={`pb-3 border-b-2 text-sm font-medium transition-colors ${modalTab === 'costs' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Serviços & Peças (Consumo)</button>
                        )}
                    </div>
                </div>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6 flex-1 overflow-y-auto">
              {modalTab === 'details' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Número da OS" value={formData.osNumber} onChange={e => setFormData({...formData, osNumber: e.target.value})} required disabled={isClient} />
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as OSStatus})} disabled={isClient}>
                                {Object.values(OSStatus).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="space-y-4 border p-4 rounded-lg border-gray-100 bg-gray-50">
                        <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-900">Dados do Cliente</h3>
                        <select className="text-sm border-gray-300 rounded-md disabled:bg-gray-100" value={selectedClientId} onChange={handleClientChange} disabled={(isTechnician && !!selectedOrder) || isClient}>
                            <option value="new">Novo Cliente (Manual)</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Nome do Cliente" value={formData.client?.name} onChange={e => setFormData({...formData, client: {...formData.client!, name: e.target.value}})} required disabled={selectedClientId !== 'new' || (isTechnician && !!selectedOrder) || isClient} />
                            <Input label="Telefone" value={formData.client?.phone} onChange={e => setFormData({...formData, client: {...formData.client!, phone: e.target.value}})} required disabled={selectedClientId !== 'new' || (isTechnician && !!selectedOrder) || isClient} />
                            {selectedClientId === 'new' && !isClient ? (
                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <Input label="CEP" value={formData.client?.zipCode || ''} onChange={e => setFormData({...formData, client: {...formData.client!, zipCode: e.target.value}})} onBlur={handleCepBlur} />
                                    <div className="md:col-span-2"><Input label="Rua" value={formData.client?.street || ''} onChange={e => setFormData({...formData, client: {...formData.client!, street: e.target.value}})} disabled={loadingCep} /></div>
                                    <Input label="Número" value={formData.client?.number || ''} onChange={e => setFormData({...formData, client: {...formData.client!, number: e.target.value}})} />
                                    <Input label="Cidade" value={formData.client?.city || ''} onChange={e => setFormData({...formData, client: {...formData.client!, city: e.target.value}})} disabled={loadingCep} />
                                    <Input label="Estado (UF)" value={formData.client?.state || ''} onChange={e => setFormData({...formData, client: {...formData.client!, state: e.target.value}})} disabled={loadingCep} />
                                </div>
                            ) : (
                                <div className="md:col-span-2"><Input label="Endereço Completo" value={formData.client?.address} disabled /></div>
                            )}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Evidências / Fotos</label>
                        <div className="flex flex-wrap gap-4">
                            {formData.attachments?.map((url, index) => (
                                <div key={index} className="relative w-24 h-24 group rounded-lg overflow-hidden border border-gray-200">
                                    <img src={url} alt={`Evidência ${index + 1}`} className="w-full h-full object-cover" />
                                    {!isClient && (
                                        <button type="button" onClick={() => removePhoto(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                                    )}
                                </div>
                            ))}
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 transition-all">
                                <Camera className="w-6 h-6 mb-1" /><span className="text-[10px]">Adicionar</span>
                            </button>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Serviço</label>
                            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as ServiceType})} disabled={isClient && !!selectedOrder}>
                                <option value="">Selecione...</option>
                                {Object.values(ServiceType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
                            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100" value={formData.priority || OSPriority.NORMAL} onChange={e => setFormData({...formData, priority: e.target.value as OSPriority})} disabled={isClient && !!selectedOrder}>
                                {Object.values(OSPriority).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Técnico Responsável</label>
                            <select className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100" value={formData.technicianId || ''} onChange={e => setFormData({...formData, technicianId: e.target.value})} disabled={(isTechnician && !!selectedOrder) || (isClient && !!selectedOrder)}>
                                <option value="">Selecionar Técnico...</option>
                                {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Data Agendada" type="date" value={typeof formData.date === 'string' ? formData.date.split('T')[0] : ''} onChange={e => setFormData({...formData, date: e.target.value})} disabled={isClient && !!selectedOrder} />
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Valor Total (Calculado)</label>
                            <div className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-gray-500 font-bold">R$ {grandTotal.toFixed(2)}</div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">Descrição / Observações</label>
                            {!isClient && (
                                <button type="button" onClick={handleAnalyzeWithAI} disabled={isAnalyzing || !formData.description} className="text-xs flex items-center text-purple-600 hover:text-purple-800 disabled:opacity-50"><Sparkles className="w-3 h-3 mr-1" />{isAnalyzing ? 'Analisando...' : 'Gerar Diagnóstico com IA'}</button>
                            )}
                        </div>
                        
                        {(isClient && selectedOrder) ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Histórico / Descrição Original</label>
                                    <div className="bg-gray-100 p-3 rounded-lg text-sm text-gray-700 whitespace-pre-wrap max-h-40 overflow-y-auto border border-gray-200">
                                        {formData.description || 'Sem descrição.'}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">Adicionar Observação</label>
                                    <textarea 
                                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm" 
                                        rows={3} 
                                        value={clientObservation} 
                                        onChange={e => setClientObservation(e.target.value)} 
                                        placeholder="Digite novas observações para anexar à OS..." 
                                    />
                                </div>
                            </div>
                        ) : (
                            <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm" rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Descreva o serviço ou adicione observações..." />
                        )}
                        
                        {aiAnalysis && (<div className="mt-3 p-3 bg-purple-50 border border-purple-100 rounded-lg text-sm text-purple-800"><div className="font-bold flex items-center gap-2 mb-1"><Sparkles className="w-4 h-4" /> Sugestão da IA</div><div className="whitespace-pre-line leading-relaxed">{aiAnalysis}</div></div>)}
                    </div>
                </>
              )}

              {modalTab === 'costs' && (
                <div className="space-y-8">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                         <h3 className="text-base font-bold text-gray-800 mb-4 flex items-center gap-2"><Hammer className="w-5 h-5 text-emerald-600" /> Serviços Realizados (Mão de Obra)</h3>
                         {!isClient && (
                            <div className="flex flex-col md:flex-row gap-3 items-end mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="flex-1 w-full"><label className="block text-xs font-medium text-gray-700 mb-1">Descrição do Serviço</label><input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Ex: Instalação de Câmera..." value={newServiceName} onChange={e => setNewServiceName(e.target.value)} /></div>
                                <div className="w-32"><label className="block text-xs font-medium text-gray-700 mb-1">Valor (R$)</label><input type="number" step="0.01" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="0.00" value={newServicePrice} onChange={e => setNewServicePrice(parseFloat(e.target.value))} /></div>
                                <Button type="button" onClick={handleAddLabor} disabled={!newServiceName || newServicePrice <= 0}><Plus className="w-4 h-4 mr-1" /> Adicionar</Button>
                            </div>
                         )}
                         <div className="space-y-2">
                            {(!formData.laborItems || formData.laborItems.length === 0) ? <p className="text-center text-sm text-gray-400 py-4 italic">Nenhum serviço adicionado.</p> : formData.laborItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 border border-gray-200 rounded-lg"><span className="text-sm font-medium text-gray-700">{item.description}</span><div className="flex items-center gap-4"><span className="text-sm font-bold text-gray-900">R$ {item.value.toFixed(2)}</span>{!isClient && <button type="button" onClick={() => handleRemoveLabor(idx)} className="text-red-400 hover:text-red-600"><Minus className="w-4 h-4" /></button>}</div></div>
                            ))}
                         </div>
                    </div>
                    <div className="space-y-4">
                        {!isClient && (
                            <div className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
                                <div className="flex items-center gap-2"><Truck className="w-5 h-5 text-emerald-600" /><div><p className="text-xs text-gray-500 uppercase font-bold">Estoque de Origem</p><p className="text-sm font-medium text-gray-900">{assignedTechnician ? `Viatura de ${assignedTechnician.name}` : 'Nenhum técnico selecionado'}</p></div></div>
                                {assignedTechnician && <Badge className="bg-white border border-gray-200 text-gray-600">{assignedTechnician.vehicleInventory?.reduce((acc, i) => acc + i.quantity, 0) || 0} itens a bordo</Badge>}
                            </div>
                        )}
                        {!isClient && (
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2"><Wrench className="w-4 h-4" /> Adicionar Peça / Material</h3>
                                {!formData.technicianId ? <div className="text-center py-4 text-gray-500 bg-white rounded border border-dashed border-gray-300"><AlertTriangle className="w-6 h-6 mx-auto mb-2 text-yellow-500" /> Selecione um técnico na aba "Detalhes" para ver o estoque do veículo.</div> : (
                                    <div className="flex gap-2 items-end">
                                        <div className="flex-1"><label className="block text-xs font-medium text-gray-600 mb-1">Item no Veículo</label><select className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-emerald-500" value={selectedMaterialId} onChange={e => setSelectedMaterialId(e.target.value)} disabled={!assignedTechnician?.vehicleInventory || assignedTechnician.vehicleInventory.length === 0}><option value="">{(!assignedTechnician?.vehicleInventory || assignedTechnician.vehicleInventory.length === 0) ? "Estoque do veículo vazio" : "Selecione um item..."}</option>{(assignedTechnician?.vehicleInventory || []).map((item) => { const prod = products.find(p => p.id === item.productId); return (<option key={item.productId} value={item.productId}>{prod?.name} (Disp: {item.quantity}) - R$ {prod?.price}</option>);})}</select></div>
                                        <div className="w-24"><label className="block text-xs font-medium text-gray-600 mb-1">Qtd.</label><input type="number" min="1" className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-emerald-500" value={materialQty} onChange={e => setMaterialQty(parseInt(e.target.value))} /></div>
                                        <Button type="button" onClick={handleAddMaterial} disabled={!selectedMaterialId}>Adicionar</Button>
                                    </div>
                                )}
                            </div>
                        )}
                        <div>
                            <h3 className="text-sm font-bold text-gray-800 mb-2">Materiais Consumidos</h3>
                            {(!formData.usedParts || formData.usedParts.length === 0) ? <div className="text-sm text-gray-400 text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-200">Nenhum material adicionado ainda.</div> : (
                                <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50"><tr><th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th><th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qtd</th><th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Valor Un.</th><th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Subtotal</th><th className="px-4 py-2"></th></tr></thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {formData.usedParts.map((part, idx) => {
                                                const prod = products.find(p => p.id === part.productId);
                                                const subtotal = (prod?.price || 0) * part.quantity;
                                                return (<tr key={idx}><td className="px-4 py-2 text-sm text-gray-900">{prod?.name}</td><td className="px-4 py-2 text-sm text-gray-600">{part.quantity}</td><td className="px-4 py-2 text-sm text-gray-600">R$ {prod?.price.toFixed(2)}</td><td className="px-4 py-2 text-sm font-bold text-gray-800">R$ {subtotal.toFixed(2)}</td><td className="px-4 py-2 text-right">{!isClient && <button type="button" onClick={() => handleRemoveMaterial(idx)} className="text-red-400 hover:text-red-600"><Minus className="w-4 h-4" /></button>}</td></tr>);
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-auto">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isFinalizeModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">Finalizar OS #{selectedOrder.osNumber}</h2>
              <button onClick={() => setIsFinalizeModalOpen(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-6">
              <textarea className="w-full rounded-lg border border-gray-300 p-3 text-sm" rows={3} placeholder="Descrição final do serviço executado..." value={finalDescription} onChange={e => setFinalDescription(e.target.value)} />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fotos do Serviço Concluído</label>
                <div className="flex flex-wrap gap-3">
                  {finalPhotos.map((photo, index) => (
                    <div key={index} className="relative w-24 h-24 rounded-lg overflow-hidden border"><img src={photo} className="w-full h-full object-cover" /><button onClick={() => setFinalPhotos(p => p.filter((_, i) => i !== index))} className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-full"><X className="w-3 h-3" /></button></div>
                  ))}
                  <button type="button" onClick={() => finalPhotoInputRef.current?.click()} className="w-24 h-24 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-emerald-500 hover:text-emerald-600"><Camera className="w-6 h-6" /><span className="text-xs mt-1">Adicionar</span></button>
                  <input type="file" ref={finalPhotoInputRef} className="hidden" accept="image/*" onChange={handleFinalPhotoUpload} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Checklist de Finalização</label>
                <div className="space-y-2">
                  {FINAL_CHECKLIST_TEMPLATE.map((item, index) => (
                    <label key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100">
                      <input type="checkbox" className="h-5 w-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" checked={checklistState[index]} onChange={() => setChecklistState(s => s.map((c, i) => i === index ? !c : c))} />
                      <span className="text-sm text-gray-800">{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assinatura do Cliente</label>
                  <div className="border-2 border-dashed rounded-xl bg-gray-50 relative h-40 touch-none">
                    <canvas ref={canvasRef} className="w-full h-full cursor-crosshair" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
                    {!signatureData && <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-400">Assine aqui</div>}
                    <button type="button" onClick={() => { const canvas = canvasRef.current; if(canvas) { const ctx = canvas.getContext('2d'); ctx?.clearRect(0,0, canvas.width, canvas.height); setSignatureData(''); } }} className="absolute top-2 right-2 text-xs bg-white border px-2 py-1 rounded">Limpar</button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Foto do Cliente (Opcional)</label>
                  {isCameraOpen ? (
                    <div className="space-y-2">
                      <video ref={videoRef} autoPlay className="w-full rounded-lg" />
                      <Button type="button" onClick={takePhoto} className="w-full">Capturar Foto</Button>
                    </div>
                  ) : clientPhotoData ? (
                    <div className="relative w-full h-40 rounded-lg overflow-hidden"><img src={clientPhotoData} className="w-full h-full object-cover" /><button type="button" onClick={() => setClientPhotoData('')} className="absolute top-2 right-2 text-xs bg-white border px-2 py-1 rounded">Remover</button></div>
                  ) : (
                    <button type="button" onClick={startCamera} className="w-full h-40 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-emerald-500"><Camera className="w-8 h-8" /><span className="mt-2 text-sm">Abrir Câmera</span></button>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="secondary" onClick={() => handleFinalizeSubmit(true)}>Enviar para Cliente Validar</Button>
                <Button type="button" onClick={() => handleFinalizeSubmit(false)}>Finalizar OS Agora</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceOrders;