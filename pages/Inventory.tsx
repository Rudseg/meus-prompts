import React, { useState, useRef } from 'react';
import { Card, Button, Input, Badge } from '../components/Common';
import { Product, UserRole } from '../types';
import { Plus, Search, Edit2, Trash2, Package, Tag, AlertTriangle, Camera, Image as ImageIcon, Loader2, Building } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const Inventory: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, currentUser, loadingProducts, suppliers } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<Partial<Product>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = currentUser.role === UserRole.ADMIN;

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({
        id: '',
        name: '',
        sku: '',
        category: '',
        price: 0,
        totalQuantity: 0,
        unit: 'un',
        photoUrl: '',
        supplierId: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      updateProduct(formData as Product);
    } else {
      const { id, ...newProduct } = formData;
      addProduct(newProduct);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja excluir este item do estoque?')) {
      deleteProduct(id);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="ml-4 text-gray-500">Carregando estoque do banco de dados...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-gray-900">Estoque Central (Galpão)</h1>
            <p className="text-gray-500">
                {isAdmin ? 'Gerencie produtos, equipamentos e materiais disponíveis.' : 'Visualize a disponibilidade de produtos no galpão.'}
            </p>
        </div>
        {isAdmin && (
            <Button onClick={() => handleOpenModal()}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Item
            </Button>
        )}
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar por nome ou código SKU..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map(product => {
          const supplier = suppliers.find(s => s.id === product.supplierId);
          return (
          <Card key={product.id} className="hover:border-emerald-500 transition-colors group relative flex flex-col overflow-hidden">
            {/* Imagem do Produto */}
            <div className="w-full h-32 bg-gray-100 relative flex items-center justify-center mb-2 border-b border-gray-100">
                {product.photoUrl ? (
                    <img src={product.photoUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                    <Package className="w-10 h-10 text-gray-300" />
                )}
                <div className="absolute top-2 right-2 bg-white/90 px-2 py-0.5 rounded text-xs font-bold shadow-sm">
                    {product.sku}
                </div>
            </div>

            <div className="flex items-start justify-between mb-2">
                <div>
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{product.name}</h3>
                    <span className="text-xs text-gray-500">{product.category}</span>
                    {supplier && (
                        <div className="text-xs text-blue-600 mt-1 font-medium flex items-center gap-1">
                            <Building className="w-3 h-3" />
                            {supplier.tradeName || supplier.name}
                        </div>
                    )}
                </div>
                {isAdmin && (
                    <div className="flex gap-1">
                        <button onClick={() => handleOpenModal(product)} className="p-1 text-gray-400 hover:text-emerald-600">
                            <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-1 text-gray-400 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
            
            <div className="mt-auto space-y-3">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Preço Venda</span>
                    <span className="font-medium text-emerald-600">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                    </span>
                </div>
                <div className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded">
                    <span className="text-gray-600 font-medium flex items-center gap-1">
                         {product.totalQuantity <= 5 && <AlertTriangle className="w-3 h-3 text-orange-500" />}
                         Em Estoque
                    </span>
                    <span className={`font-bold ${product.totalQuantity <= 5 ? 'text-orange-600' : 'text-gray-900'}`}>
                        {product.totalQuantity} {product.unit}
                    </span>
                </div>
            </div>
          </Card>
        )})}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {formData.id ? 'Editar Produto' : 'Novo Produto'}
              </h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              {/* Upload de Foto */}
              <div className="flex flex-col items-center justify-center mb-4">
                <div 
                  className="relative w-full h-40 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer group overflow-hidden hover:border-emerald-500 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                    {formData.photoUrl ? (
                        <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex flex-col items-center text-gray-400">
                            <ImageIcon className="w-8 h-8 mb-2" />
                            <span className="text-xs">Adicionar Foto do Produto</span>
                        </div>
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="w-8 h-8 text-white" />
                    </div>
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/*"
                    onChange={handlePhotoUpload}
                />
              </div>

              <Input 
                label="Nome do Produto" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})}
                required 
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="Código SKU" 
                    value={formData.sku} 
                    onChange={e => setFormData({...formData, sku: e.target.value})}
                    placeholder="EX: CAM-001"
                />
                <Input 
                    label="Categoria" 
                    value={formData.category} 
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    placeholder="Ex: Câmeras"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor (Opcional)</label>
                <select
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-white"
                    value={formData.supplierId || ''}
                    onChange={e => setFormData({ ...formData, supplierId: e.target.value || undefined })}
                >
                    <option value="">Nenhum</option>
                    {suppliers.map(s => (
                        <option key={s.id} value={s.id}>{s.tradeName || s.name}</option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <Input 
                    label="Preço de Venda (R$)" 
                    type="number"
                    step="0.01"
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})}
                />
                <Input 
                    label="Unidade (Ex: un, mt, kg)" 
                    value={formData.unit} 
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                />
              </div>

              <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100">
                 <h3 className="text-sm font-bold text-emerald-800 mb-2">Controle de Estoque</h3>
                 <Input 
                    label="Quantidade Atual no Galpão" 
                    type="number"
                    value={formData.totalQuantity} 
                    onChange={e => setFormData({...formData, totalQuantity: parseInt(e.target.value)})}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar Produto</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;