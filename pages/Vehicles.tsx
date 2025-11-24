import React, { useState, useRef, useMemo } from 'react';
import { Card, Button, Input, Badge } from '../components/Common';
import { Vehicle, DailyChecklist, ChecklistItem, UserRole, Product } from '../types';
import { Truck, Plus, Edit2, Trash2, Camera, User, ClipboardCheck, AlertTriangle, CheckCircle, Image as ImageIcon, X, Search, Eye, Package, ArrowRight, ArrowLeft } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const VEHICLE_STATUS_COLORS: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-800',
    maintenance: 'bg-orange-100 text-orange-800',
    inactive: 'bg-gray-100 text-gray-800'
};

const CHECKLIST_ITEMS_TEMPLATE = [
    'Nível de Combustível',
    'Estado dos Pneus',
    'Nível de Óleo',
    'Lataria / Visual'
];

const Vehicles: React.FC = () => {
  const { vehicles, technicians, addVehicle, updateVehicle, deleteVehicle, addChecklist, checklists, currentUser, loadingVehicles, products, transferStockToTechnician, returnStockFromTechnicianToWarehouse } = useData();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isChecklistModalOpen, setIsChecklistModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [viewingChecklist, setViewingChecklist] = useState<DailyChecklist | null>(null);
  
  // State for Vehicle Form
  const [vehicleForm, setVehicleForm] = useState<Partial<Vehicle>>({});
  const vehiclePhotoRef = useRef<HTMLInputElement>(null);

  // State for Checklist Form
  const [checklistForm, setChecklistForm] = useState<{
      vehicleId: string;
      technicianId: string;
      odometer: number;
      items: ChecklistItem[];
  }>({
      vehicleId: '',
      technicianId: '',
      odometer: 0,
      items: CHECKLIST_ITEMS_TEMPLATE.map(name => ({ name, status: 'unchecked' }))
  });
  
  const [checklistSearch, setChecklistSearch] = useState('');
  
  // Inventory Modal State
  const [inventoryTab, setInventoryTab] = useState<'supply' | 'return'>('supply');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [transferQty, setTransferQty] = useState(1);
  const [returnProductId, setReturnProductId] = useState('');
  const [returnQty, setReturnQty] = useState(1);

  // Filtra veículos: Admin vê tudo, Técnico vê apenas o dele
  const filteredVehicles = useMemo(() => {
    if (currentUser.role === UserRole.TECHNICIAN) {
        return vehicles.filter(v => v.technician_id === currentUser.id);
    }
    return vehicles;
  }, [vehicles, currentUser]);

  const isAdmin = currentUser.role === UserRole.ADMIN;

  const filteredChecklists = useMemo(() => {
    return checklists
        .filter(c => isAdmin || c.technician_id === currentUser.id)
        .filter(c => {
            if (!checklistSearch) return true;
            const v = vehicles.find(veh => veh.id === c.vehicle_id);
            const t = technicians.find(tec => tec.id === c.technician_id);
            const searchTermLower = checklistSearch.toLowerCase();
            
            const vehicleMatch = v && (v.model.toLowerCase().includes(searchTermLower) || v.plate.toLowerCase().includes(searchTermLower));
            const techMatch = t && t.name.toLowerCase().includes(searchTermLower);

            return vehicleMatch || techMatch;
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [checklists, checklistSearch, isAdmin, currentUser.id, vehicles, technicians]);

  // Vehicle Management
  const handleOpenVehicleModal = (vehicle?: Vehicle) => {
      if (vehicle) {
          setVehicleForm(vehicle);
      } else {
          setVehicleForm({
              model: '',
              plate: '',
              year: new Date().getFullYear().toString(),
              current_km: 0,
              fuel_price: 0,
              status: 'active',
              technician_id: '',
              photo_url: ''
          });
      }
      setIsModalOpen(true);
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
      e.preventDefault();
      
      const dataToSave = { ...vehicleForm };
      if (dataToSave.technician_id === '') {
          (dataToSave.technician_id as any) = null;
      }

      if (dataToSave.id) {
          updateVehicle(dataToSave);
      } else {
          const { id, ...newVehicleData } = dataToSave;
          addVehicle(newVehicleData);
      }
      setIsModalOpen(false);
  };

  const handleDeleteVehicle = (id: string) => {
      if(confirm('Tem certeza que deseja remover este veículo?')) {
          deleteVehicle(id);
      }
  };

  const handleVehiclePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setVehicleForm(prev => ({ ...prev, photo_url: reader.result as string }));
        };
        reader.readAsDataURL(file);
      }
  };

  // Checklist Management
  const handleOpenChecklist = (vehicle: Vehicle) => {
      setChecklistForm({
          vehicleId: vehicle.id,
          technicianId: vehicle.technician_id || '',
          odometer: vehicle.current_km,
          items: CHECKLIST_ITEMS_TEMPLATE.map(name => ({ name, status: 'unchecked' }))
      });
      setIsChecklistModalOpen(true);
  };

  const handleOpenViewModal = (checklist: DailyChecklist) => {
    setViewingChecklist(checklist);
    setIsViewModalOpen(true);
  };

  const handleChecklistPhoto = (index: number, file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
          const newItems = [...checklistForm.items];
          newItems[index].photoUrl = reader.result as string;
          setChecklistForm(prev => ({ ...prev, items: newItems }));
      };
      reader.readAsDataURL(file);
  };

  const handleSubmitChecklist = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!checklistForm.technicianId) {
          alert('Selecione o técnico responsável.');
          return;
      }
      
      const isAnyItemSelected = checklistForm.items.some(item => item.status !== 'unchecked');
      if (!isAnyItemSelected) {
          alert('Por favor, verifique pelo menos um item do checklist.');
          return;
      }

      const newChecklist: DailyChecklist = {
          date: new Date().toISOString(),
          vehicle_id: checklistForm.vehicleId,
          technician_id: checklistForm.technicianId,
          odometer: checklistForm.odometer,
          items: checklistForm.items
      };

      const success = await addChecklist(newChecklist);
      
      if (success) {
        setIsChecklistModalOpen(false);
        alert('Checklist diário realizado com sucesso!');
      }
  };
  
  // Inventory Management
  const handleOpenInventoryModal = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setInventoryTab('supply');
    setSelectedProductId('');
    setTransferQty(1);
    setReturnProductId('');
    setReturnQty(1);
    setIsInventoryModalOpen(true);
  };

  const handleTransfer = async () => {
    if (!selectedVehicle || !selectedVehicle.technician_id || !selectedProductId || transferQty <= 0) return;
    await transferStockToTechnician(selectedVehicle.technician_id, selectedProductId, transferQty);
    setSelectedProductId('');
    setTransferQty(1);
  };

  const handleReturn = async () => {
    if (!selectedVehicle || !selectedVehicle.technician_id || !returnProductId || returnQty <= 0) return;
    const tech = technicians.find(t => t.id === selectedVehicle.technician_id);
    const itemInVehicle = tech?.vehicleInventory?.find(item => item.productId === returnProductId);
    if (!itemInVehicle || returnQty > itemInVehicle.quantity) {
        alert('Quantidade de devolução excede o estoque do veículo.');
        return;
    }
    await returnStockFromTechnicianToWarehouse(selectedVehicle.technician_id, returnProductId, returnQty);
    setReturnProductId('');
    setReturnQty(1);
  };


  if (loadingVehicles) {
    return <p>Carregando frota...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">
                {isAdmin ? 'Gestão de Frota' : 'Meu Veículo'}
            </h1>
            <p className="text-gray-500">
                {isAdmin ? 'Controle de veículos, KM e checklists diários.' : 'Gerencie seu checklist diário e acompanhe KM.'}
            </p>
        </div>
        {isAdmin && (
            <Button onClick={() => handleOpenVehicleModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Veículo
            </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredVehicles.map(vehicle => {
              const tech = technicians.find(t => t.id === vehicle.technician_id);
              return (
                  <Card key={vehicle.id} className="overflow-hidden flex flex-col">
                      <div className="h-40 bg-gray-100 relative group">
                          {vehicle.photo_url ? (
                              <img src={vehicle.photo_url} alt={vehicle.model} className="w-full h-full object-cover" />
                          ) : (
                              <div className="flex items-center justify-center h-full text-gray-400">
                                  <Truck className="w-12 h-12" />
                              </div>
                          )}
                          <div className="absolute top-2 right-2 flex gap-2">
                              <Badge className={`${VEHICLE_STATUS_COLORS[vehicle.status]} uppercase shadow-sm`}>
                                  {vehicle.status === 'active' ? 'Ativo' : vehicle.status === 'maintenance' ? 'Manutenção' : 'Inativo'}
                              </Badge>
                          </div>
                      </div>
                      
                      <div className="p-5 flex-1 flex flex-col">
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <h3 className="font-bold text-lg text-gray-900">{vehicle.model}</h3>
                                  <p className="text-sm font-mono bg-gray-100 px-2 py-0.5 rounded inline-block text-gray-600 border border-gray-200 mt-1">
                                      {vehicle.plate}
                                  </p>
                              </div>
                              <div className="text-right">
                                  <p className="text-xs text-gray-500">KM Atual</p>
                                  <p className="font-bold text-emerald-600">{vehicle.current_km.toLocaleString()} km</p>
                              </div>
                          </div>

                          <div className="space-y-3 mb-6 flex-1">
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                  <User className="w-4 h-4 text-gray-400" />
                                  <span className="text-gray-500">Condutor:</span>
                                  <span className="font-medium">{tech ? tech.name : 'Não vinculado'}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-700">
                                  <AlertTriangle className="w-4 h-4 text-gray-400" />
                                  <span className="text-gray-500">Combustível (Litro):</span>
                                  <span className="font-medium">R$ {vehicle.fuel_price.toFixed(2)}</span>
                              </div>
                          </div>

                          <div className="flex gap-2 pt-4 border-t border-gray-100">
                              <Button variant="primary" className="flex-1 text-xs" onClick={() => handleOpenChecklist(vehicle)}>
                                  <ClipboardCheck className="w-4 h-4 mr-1" /> Checklist Diário
                              </Button>
                              {isAdmin && tech && (
                                <Button variant="secondary" className="text-xs" onClick={() => handleOpenInventoryModal(vehicle)}>
                                    <Package className="w-4 h-4 mr-1" /> Gerenciar Estoque
                                </Button>
                              )}
                              {isAdmin && (
                                  <>
                                    <Button variant="secondary" onClick={() => handleOpenVehicleModal(vehicle)}>
                                        <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button variant="ghost" className="text-red-500 hover:bg-red-50" onClick={() => handleDeleteVehicle(vehicle.id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </>
                              )}
                          </div>
                      </div>
                  </Card>
              );
          })}
          
          {filteredVehicles.length === 0 && (
              <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                  <p className="text-gray-500">
                      {isAdmin ? 'Nenhum veículo cadastrado.' : 'Você não possui veículo vinculado. Contate o administrador.'}
                  </p>
              </div>
          )}
      </div>

      {/* Histórico Recente de Checklists */}
      <div className="mt-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Checklists Recentes</h2>
          <Card contentClassName="p-0">
              <div className="p-4 border-b border-gray-200">
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input 
                          type="text"
                          placeholder="Buscar por veículo ou técnico..."
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                          value={checklistSearch}
                          onChange={e => setChecklistSearch(e.target.value)}
                      />
                  </div>
              </div>
              <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                          <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Veículo</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Técnico</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">KM</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                          </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                          {filteredChecklists.length === 0 ? (
                              <tr>
                                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500 text-sm">
                                      Nenhum checklist encontrado.
                                  </td>
                              </tr>
                          ) : filteredChecklists.map(checklist => {
                              const v = vehicles.find(veh => veh.id === checklist.vehicle_id);
                              const t = technicians.find(tec => tec.id === checklist.technician_id);
                              const hasIssues = checklist.items.some(i => i.status === 'issue');
                              const isFullyChecked = checklist.items.every(i => i.status !== 'unchecked');
                              
                              return (
                                  <tr key={checklist.id}>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                          {checklist.created_at 
                                              ? new Date(checklist.created_at).toLocaleDateString('pt-BR')
                                              : new Date(checklist.date).toLocaleDateString('pt-BR')}
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                          {v?.model} ({v?.plate})
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                          {t?.name}
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap">
                                          {hasIssues ? (
                                              <Badge className="bg-red-100 text-red-800">Problema Identificado</Badge>
                                          ) : isFullyChecked ? (
                                              <Badge className="bg-green-100 text-green-800">Tudo OK</Badge>
                                          ) : (
                                              <Badge className="bg-yellow-100 text-yellow-800">Incompleto</Badge>
                                          )}
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                          {checklist.odometer} km
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-right">
                                          <Button variant="ghost" size="sm" onClick={() => handleOpenViewModal(checklist)}>
                                              <Eye className="w-4 h-4 mr-1" /> Ver Detalhes
                                          </Button>
                                      </td>
                                  </tr>
                              );
                          })}
                      </tbody>
                  </table>
              </div>
          </Card>
      </div>

      {/* Modal Cadastro de Veículo */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                  <div className="p-6 border-b border-gray-100">
                      <h2 className="text-xl font-bold text-gray-900">
                          {vehicleForm.id ? 'Editar Veículo' : 'Novo Veículo'}
                      </h2>
                  </div>
                  <form onSubmit={handleSaveVehicle} className="p-6 space-y-4">
                      
                      {/* Upload Foto */}
                      <div className="flex justify-center mb-4">
                          <div 
                              className="w-full h-40 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer relative overflow-hidden group hover:border-emerald-500 transition-colors"
                              onClick={() => vehiclePhotoRef.current?.click()}
                          >
                              {vehicleForm.photo_url ? (
                                  <img src={vehicleForm.photo_url} className="w-full h-full object-cover" />
                              ) : (
                                  <div className="flex flex-col items-center text-gray-400">
                                      <ImageIcon className="w-8 h-8 mb-2" />
                                      <span className="text-xs">Foto do Veículo</span>
                                  </div>
                              )}
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Camera className="w-8 h-8 text-white" />
                              </div>
                              <input 
                                  type="file" 
                                  className="hidden" 
                                  ref={vehiclePhotoRef}
                                  accept="image/*"
                                  onChange={handleVehiclePhotoUpload}
                              />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <Input 
                              label="Modelo" 
                              value={vehicleForm.model} 
                              onChange={e => setVehicleForm({...vehicleForm, model: e.target.value})}
                              required
                          />
                          <Input 
                              label="Placa" 
                              value={vehicleForm.plate} 
                              onChange={e => setVehicleForm({...vehicleForm, plate: e.target.value})}
                              required
                              placeholder="ABC-1234"
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <Input 
                              label="Ano" 
                              value={vehicleForm.year} 
                              onChange={e => setVehicleForm({...vehicleForm, year: e.target.value})}
                          />
                          <Input 
                              label="KM Atual" 
                              type="number"
                              value={vehicleForm.current_km} 
                              onChange={e => setVehicleForm({...vehicleForm, current_km: parseInt(e.target.value)})}
                              required
                          />
                      </div>

                      <Input 
                          label="Valor Médio Combustível (Litro)" 
                          type="number"
                          step="0.01"
                          value={vehicleForm.fuel_price} 
                          onChange={e => setVehicleForm({...vehicleForm, fuel_price: parseFloat(e.target.value)})}
                      />

                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Técnico Responsável</label>
                          <select 
                              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500"
                              value={vehicleForm.technician_id || ''}
                              onChange={e => setVehicleForm({...vehicleForm, technician_id: e.target.value})}
                          >
                              <option value="">Selecione...</option>
                              {technicians.map(t => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                          </select>
                      </div>

                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                          <select 
                              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-emerald-500"
                              value={vehicleForm.status}
                              onChange={e => setVehicleForm({...vehicleForm, status: e.target.value as any})}
                          >
                              <option value="active">Ativo</option>
                              <option value="maintenance">Em Manutenção</option>
                              <option value="inactive">Inativo</option>
                          </select>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                          <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                          <Button type="submit">Salvar Veículo</Button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Modal Checklist Diário */}
      {isChecklistModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-emerald-600 text-white">
                      <div>
                        <h2 className="text-xl font-bold flex items-center gap-2">
                             <ClipboardCheck className="w-6 h-6" /> Checklist Diário
                        </h2>
                        <p className="text-emerald-100 text-sm mt-1">
                            Verificação obrigatória matinal
                        </p>
                      </div>
                      <button onClick={() => setIsChecklistModalOpen(false)} className="text-emerald-100 hover:text-white">
                          <X className="w-6 h-6" />
                      </button>
                  </div>
                  
                  <form onSubmit={handleSubmitChecklist} className="p-6 space-y-6 flex-1 overflow-y-auto">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <Input 
                              label="KM no Painel (Obrigatório)"
                              type="number"
                              value={checklistForm.odometer}
                              onChange={e => setChecklistForm({...checklistForm, odometer: parseInt(e.target.value)})}
                              required
                           />
                           <div>
                               <label className="block text-sm font-medium text-gray-700 mb-1">Condutor</label>
                               <select 
                                  className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-gray-100"
                                  value={checklistForm.technicianId}
                                  onChange={e => setChecklistForm({...checklistForm, technicianId: e.target.value})}
                                  disabled={!isAdmin && !!currentUser.id} // Técnico não muda se for ele mesmo
                                  required
                               >
                                  <option value="">Selecione quem está fazendo...</option>
                                  {technicians.map(t => (
                                      <option key={t.id} value={t.id} disabled={!isAdmin && t.id !== currentUser.id}>{t.name}</option>
                                  ))}
                               </select>
                           </div>
                      </div>

                      <div className="space-y-4">
                          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide border-b pb-2">Itens de Verificação</h3>
                          {checklistForm.items.map((item, index) => (
                              <div key={index} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                                      <span className="font-medium text-gray-900 flex items-center gap-2">
                                          {item.status === 'ok' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                                          {item.status === 'issue' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                                          {item.status === 'unchecked' && <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                                          {item.name}
                                      </span>
                                      
                                      <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-200">
                                          <button
                                              type="button"
                                              onClick={() => {
                                                  const newItems = [...checklistForm.items];
                                                  newItems[index].status = 'ok';
                                                  setChecklistForm({...checklistForm, items: newItems});
                                              }}
                                              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${item.status === 'ok' ? 'bg-emerald-100 text-emerald-700' : 'text-gray-500 hover:bg-gray-100'}`}
                                          >
                                              OK
                                          </button>
                                          <button
                                              type="button"
                                              onClick={() => {
                                                  const newItems = [...checklistForm.items];
                                                  newItems[index].status = 'issue';
                                                  setChecklistForm({...checklistForm, items: newItems});
                                              }}
                                              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${item.status === 'issue' ? 'bg-red-100 text-red-700' : 'text-gray-500 hover:bg-gray-100'}`}
                                          >
                                              Problema
                                          </button>
                                      </div>
                                  </div>

                                  {/* Photo Upload for Item */}
                                  <div className="flex items-center gap-4">
                                      {item.photoUrl ? (
                                          <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-emerald-200">
                                              <img src={item.photoUrl} className="w-full h-full object-cover" />
                                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                  <CheckCircle className="w-6 h-6 text-white" />
                                              </div>
                                          </div>
                                      ) : (
                                          <label className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-white border border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500 hover:text-emerald-600 transition-colors text-sm text-gray-500">
                                              <Camera className="w-4 h-4" />
                                              Anexar Evidência (Foto)
                                              <input 
                                                  type="file" 
                                                  className="hidden" 
                                                  accept="image/*"
                                                  onChange={(e) => {
                                                      const file = e.target.files?.[0];
                                                      if(file) handleChecklistPhoto(index, file);
                                                  }}
                                              />
                                          </label>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                          <Button type="submit" className="w-full py-3 text-lg">
                              Finalizar Checklist
                          </Button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Modal Visualizar Checklist */}
      {isViewModalOpen && viewingChecklist && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                      <h2 className="text-xl font-bold text-gray-900">Detalhes do Checklist</h2>
                      <button onClick={() => setIsViewModalOpen(false)}><X className="w-6 h-6 text-gray-400" /></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-lg">
                          <p><strong>Veículo:</strong> {vehicles.find(v => v.id === viewingChecklist.vehicle_id)?.model}</p>
                          <p><strong>Técnico:</strong> {technicians.find(t => t.id === viewingChecklist.technician_id)?.name}</p>
                          <p><strong>Data:</strong> {viewingChecklist.created_at 
                              ? new Date(viewingChecklist.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) 
                              : new Date(viewingChecklist.date).toLocaleDateString('pt-BR')}
                          </p>
                          <p><strong>Odômetro:</strong> {viewingChecklist.odometer} km</p>
                      </div>
                      <div className="space-y-3">
                          {viewingChecklist.items.map((item, index) => (
                              <div key={index} className="border-b border-gray-100 pb-3">
                                  <div className="flex items-center justify-between">
                                      <span className="font-medium">{item.name}</span>
                                      {item.status === 'ok' && <Badge className="bg-green-100 text-green-800">OK</Badge>}
                                      {item.status === 'issue' && <Badge className="bg-red-100 text-red-800">Problema</Badge>}
                                      {item.status === 'unchecked' && <Badge className="bg-gray-100 text-gray-800">Não Verificado</Badge>}
                                  </div>
                                  {item.photoUrl && (
                                      <a href={item.photoUrl} target="_blank" rel="noopener noreferrer">
                                          <img src={item.photoUrl} alt={`Evidência para ${item.name}`} className="mt-2 rounded-lg max-h-40 cursor-pointer" />
                                      </a>
                                  )}
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )}
      
      {/* Modal de Estoque do Veículo */}
      {isInventoryModalOpen && selectedVehicle && (() => {
          const tech = technicians.find(t => t.id === selectedVehicle.technician_id);
          if (!tech) return null;
          const totalItems = tech.vehicleInventory?.reduce((acc, item) => acc + item.quantity, 0) || 0;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Truck className="w-6 h-6 text-emerald-600" />
                    Gestão de Estoque - {tech.name}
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
                              {tech.vehicleInventory?.map(item => {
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
                          max={tech.vehicleInventory?.find(item => item.productId === returnProductId)?.quantity}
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
                      {(!tech.vehicleInventory || tech.vehicleInventory.length === 0) ? <p className="text-sm text-gray-500 text-center py-8">Nenhum item no veículo.</p> : (
                        tech.vehicleInventory.map(item => {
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

export default Vehicles;