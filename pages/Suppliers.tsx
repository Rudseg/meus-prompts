import React, { useState } from 'react';
import { Card, Button, Input } from '../components/Common';
import { Supplier } from '../types';
import { Plus, Search, Edit2, Trash2, Phone, Mail, Building, MapPin, Loader2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const Suppliers: React.FC = () => {
  const { suppliers, addSupplier, updateSupplier, deleteSupplier, loadingSuppliers } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<Supplier>>({});

  const handleOpenModal = (supplier?: Supplier) => {
    if (supplier) {
      setFormData(supplier);
    } else {
      setFormData({
        id: '',
        name: '',
        tradeName: '',
        cnpj: '',
        email: '',
        phone: '',
        category: '',
        address: '',
        website: '',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      await updateSupplier(formData as Supplier);
    } else {
      const { id, ...newSupplier } = formData;
      await addSupplier(newSupplier);
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este fornecedor?')) {
      await deleteSupplier(id);
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.tradeName && s.tradeName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loadingSuppliers) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="ml-4 text-gray-500">Carregando fornecedores...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fornecedores</h1>
          <p className="text-gray-500">Gestão de parceiros e compras.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Fornecedor
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar por nome ou categoria..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSuppliers.map(supplier => (
          <Card key={supplier.id} className="hover:border-emerald-500 transition-colors group relative">
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button onClick={() => handleOpenModal(supplier)} className="p-1 text-gray-500 hover:text-emerald-600">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(supplier.id)} className="p-1 text-gray-500 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex flex-col h-full">
               <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                      <Building className="w-6 h-6" />
                  </div>
                  <div>
                      <h3 className="font-bold text-gray-900 truncate max-w-[180px]">{supplier.tradeName || supplier.name}</h3>
                      <p className="text-xs text-gray-500">{supplier.category}</p>
                      {supplier.cnpj && <p className="text-[10px] text-gray-400 mt-1">{supplier.cnpj}</p>}
                  </div>
               </div>

               <div className="space-y-2 mt-auto">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{supplier.phone}</span>
                  </div>
                  {supplier.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="truncate">{supplier.email}</span>
                    </div>
                  )}
                  {supplier.address && (
                    <div className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                        <span className="line-clamp-2 text-xs">{supplier.address}</span>
                    </div>
                  )}
               </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {formData.id ? 'Editar Fornecedor' : 'Novo Fornecedor'}
              </h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="Razão Social" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    required 
                  />
                  <Input 
                    label="Nome Fantasia" 
                    value={formData.tradeName} 
                    onChange={e => setFormData({...formData, tradeName: e.target.value})}
                  />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="CNPJ" 
                    value={formData.cnpj} 
                    onChange={e => setFormData({...formData, cnpj: e.target.value})}
                  />
                   <Input 
                    label="Categoria" 
                    value={formData.category} 
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    placeholder="Ex: Peças, Internet, Serviços"
                  />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="Telefone" 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    required
                  />
                  <Input 
                    label="E-mail" 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    type="email"
                  />
              </div>

              <Input 
                label="Endereço Completo" 
                value={formData.address} 
                onChange={e => setFormData({...formData, address: e.target.value})}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar Fornecedor</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;