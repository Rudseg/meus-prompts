import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Input } from '../components/Common';
import { Client } from '../types';
import { Plus, Search, Edit2, Trash2, MapPin, Phone, Loader2, Map as MapIcon, Camera, User as UserIcon } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { supabase } from '../src/integrations/supabase/client';

const Clients: React.FC = () => {
  const { clients, addClient, updateClient, deleteClient, loadingClients } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<Client>>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  
  // Refs e States para Upload e API
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loadingCep, setLoadingCep] = useState(false);
  const [loadingGeo, setLoadingGeo] = useState(false);

  const handleOpenModal = (client?: Client) => {
    setPhotoFile(null);
    if (client) {
      setFormData(client);
    } else {
      setFormData({
        id: '',
        name: '',
        phone: '',
        email: '',
        photoUrl: '',
        zipCode: '',
        street: '',
        number: '',
        neighborhood: '',
        city: '',
        state: '',
        address: '',
        lat: 0,
        lng: 0,
      });
    }
    setIsModalOpen(true);
  };

  // Busca CEP via API (ViaCEP)
  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length !== 8) return;

    setLoadingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        setFormData(prev => ({
          ...prev,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
          // Atualiza o endereço completo visualmente
          address: `${data.logradouro}, ${prev.number || 'S/N'} - ${data.bairro}, ${data.localidade} - ${data.uf}`
        }));
      }
    } catch (error) {
      console.error("Erro ao buscar CEP", error);
    } finally {
      setLoadingCep(false);
    }
  };

  // Busca Latitude e Longitude (Nominatim OpenStreetMap)
  const handleGeocode = async () => {
    if (!formData.street || !formData.city) return;

    setLoadingGeo(true);
    const query = `${formData.street}, ${formData.number || ''}, ${formData.city}, ${formData.state}, Brazil`;
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await response.json();

      if (data && data.length > 0) {
        setFormData(prev => ({
          ...prev,
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        }));
      }
    } catch (error) {
      console.error("Erro ao buscar coordenadas", error);
    } finally {
      setLoadingGeo(false);
    }
  };

  // Atualiza string de endereço completo quando partes mudam
  useEffect(() => {
    if (isModalOpen && formData.street) {
      const fullAddress = `${formData.street}, ${formData.number || 'S/N'} - ${formData.neighborhood || ''}, ${formData.city || ''} - ${formData.state || ''}`;
      setFormData(prev => ({ ...prev, address: fullAddress }));
    }
  }, [formData.street, formData.number, formData.neighborhood, formData.city, formData.state, isModalOpen]);

  // Tenta geocodificar automaticamente quando o endereço estiver "completo"
  useEffect(() => {
    if (isModalOpen && formData.street && formData.city && formData.state && formData.number) {
        const timer = setTimeout(() => {
            handleGeocode();
        }, 1500); // Debounce de 1.5s após terminar de preencher
        return () => clearTimeout(timer);
    }
  }, [formData.street, formData.city, formData.number]);


  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalFormData = { ...formData };

    if (photoFile) {
      const filePath = `public/${Date.now()}-${photoFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('client_photos')
        .upload(filePath, photoFile);

      if (uploadError) {
        console.error('Error uploading photo:', uploadError);
        alert('Erro ao enviar a foto. Verifique se o bucket "client_photos" existe e é público.');
        return;
      }

      const { data } = supabase.storage
        .from('client_photos')
        .getPublicUrl(filePath);
      
      finalFormData.photoUrl = data.publicUrl;
    }

    if (finalFormData.id) {
      await updateClient(finalFormData as Client);
    } else {
      const { id, ...newClientData } = finalFormData;
      await addClient(newClientData);
    }
    setIsModalOpen(false);
    setPhotoFile(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este cliente?')) {
      await deleteClient(id);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.phone && c.phone.includes(searchTerm))
  );

  if (loadingClients) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="ml-4 text-gray-500">Carregando clientes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Base de Clientes</h1>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Cliente
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar por nome ou telefone..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClients.map(client => (
          <Card key={client.id} className="hover:border-emerald-500 transition-colors group relative">
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button onClick={() => handleOpenModal(client)} className="p-1 text-gray-500 hover:text-emerald-600">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(client.id)} className="p-1 text-gray-500 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 mb-3">
                {/* Avatar Condicional */}
                {client.photoUrl ? (
                    <img 
                        src={client.photoUrl} 
                        alt={client.name} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-emerald-100"
                    />
                ) : (
                    <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                        {client.name.charAt(0)}
                    </div>
                )}
                
                <div>
                  <h3 className="font-semibold text-gray-900 truncate max-w-[150px]">{client.name}</h3>
                  <p className="text-xs text-gray-500">ID: {client.id.substring(0, 8)}</p>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600 flex-1">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  <span className="line-clamp-2 text-xs">{client.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                  <span>{client.phone}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 bg-white sticky top-0 z-10">
              <h2 className="text-xl font-bold text-gray-900">
                {formData.id ? 'Editar Cliente' : 'Novo Cliente'}
              </h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-6">
              
              {/* Upload de Foto do Cliente */}
              <div className="flex flex-col items-center justify-center">
                 <div 
                    className="relative w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer group overflow-hidden hover:border-emerald-500 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                 >
                    {formData.photoUrl ? (
                        <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <UserIcon className="w-8 h-8 text-gray-400" />
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-6 h-6 text-white" />
                    </div>
                 </div>
                 <span className="text-xs text-gray-500 mt-2">Foto do Local ou Logo (Opcional)</span>
                 <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handlePhotoUpload}
                 />
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide border-b pb-2">Dados Pessoais</h3>
                <Input 
                  label="Nome Completo / Razão Social" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required 
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input 
                    label="Telefone/WhatsApp" 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    required 
                    placeholder="(00) 00000-0000"
                  />
                  <Input 
                    label="E-mail" 
                    type="email"
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-4">
                 <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide border-b pb-2 flex items-center justify-between">
                    Endereço
                    {loadingCep && <span className="text-xs text-emerald-600 font-normal flex items-center"><Loader2 className="w-3 h-3 animate-spin mr-1"/> Buscando CEP...</span>}
                 </h3>
                 
                 <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                        <Input 
                            label="CEP" 
                            value={formData.zipCode} 
                            onChange={e => setFormData({...formData, zipCode: e.target.value})}
                            onBlur={handleCepBlur}
                            placeholder="00000-000"
                        />
                    </div>
                     <div className="col-span-2">
                        <Input 
                            label="Cidade" 
                            value={formData.city} 
                            onChange={e => setFormData({...formData, city: e.target.value})}
                            disabled={loadingCep}
                        />
                    </div>
                 </div>

                 <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                         <Input 
                            label="Rua / Logradouro" 
                            value={formData.street} 
                            onChange={e => setFormData({...formData, street: e.target.value})}
                            disabled={loadingCep}
                        />
                    </div>
                     <div className="col-span-1">
                        <Input 
                            label="Número" 
                            value={formData.number} 
                            onChange={e => setFormData({...formData, number: e.target.value})}
                        />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <Input 
                        label="Bairro" 
                        value={formData.neighborhood} 
                        onChange={e => setFormData({...formData, neighborhood: e.target.value})}
                        disabled={loadingCep}
                    />
                    <Input 
                        label="Estado (UF)" 
                        value={formData.state} 
                        onChange={e => setFormData({...formData, state: e.target.value})}
                        disabled={loadingCep}
                        maxLength={2}
                    />
                 </div>

                 {/* GPS Coordinates */}
                 <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <div className="flex justify-between items-center mb-3">
                         <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-emerald-600" />
                            Geolocalização (GPS)
                         </label>
                         <button 
                            type="button" 
                            onClick={handleGeocode}
                            disabled={loadingGeo || !formData.street}
                            className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded hover:bg-emerald-200 disabled:opacity-50 flex items-center gap-1"
                        >
                            {loadingGeo ? <Loader2 className="w-3 h-3 animate-spin"/> : <MapIcon className="w-3 h-3" />}
                            Atualizar GPS
                         </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                        label="Latitude" 
                        type="number" 
                        step="any"
                        value={formData.lat} 
                        onChange={e => setFormData({...formData, lat: parseFloat(e.target.value)})}
                        />
                        <Input 
                        label="Longitude" 
                        type="number" 
                        step="any"
                        value={formData.lng} 
                        onChange={e => setFormData({...formData, lng: parseFloat(e.target.value)})}
                        />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2">
                        *As coordenadas são preenchidas automaticamente ao digitar o endereço completo.
                    </p>
                 </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar Cliente</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;