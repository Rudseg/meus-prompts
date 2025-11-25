import React, { useState, useRef, useEffect } from 'react';
import { Card, Button, Input } from '../components/Common';
import { useData } from '../contexts/DataContext';
import { Save, Image as ImageIcon, Camera, Globe, Monitor, Type, LayoutTemplate, Users, Trash2, Plus, ArrowRight, Loader2, CreditCard, Star } from 'lucide-react';
import { WebsiteData, Partner, HeroSlide, Plan } from '../types';
import { supabase } from '../src/integrations/supabase/client';
import toast from 'react-hot-toast';

const WebsiteEditor: React.FC = () => {
  const { websiteData, updateWebsiteData } = useData();
  const [formData, setFormData] = useState<WebsiteData>(JSON.parse(JSON.stringify(websiteData)));
  const [activeTab, setActiveTab] = useState<'hero' | 'partners' | 'about' | 'services' | 'contact' | 'plans'>('hero');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const aboutImageRef = useRef<HTMLInputElement>(null);

  // Sync local state when global data changes (after initial fetch)
  useEffect(() => {
    setFormData(JSON.parse(JSON.stringify(websiteData)));
  }, [websiteData]);

  // State para adicionar novo parceiro
  const [newPartnerName, setNewPartnerName] = useState('');

  const handleSave = async () => {
    setIsSaving(true);
    await updateWebsiteData(formData);
    setIsSaving(false);
    toast.success('Alterações publicadas no site com sucesso!');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, section: 'hero' | 'about' | 'service' | 'partner', index?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const toastId = toast.loading('Enviando imagem...');

    const filePath = `public/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('website_images')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Error uploading image:', uploadError);
      toast.error('Erro ao enviar imagem.', { id: toastId });
      setIsUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from('website_images')
      .getPublicUrl(filePath);
    
    const result = data.publicUrl;

    if (section === 'hero' && index !== undefined) {
        const newSlides = [...formData.hero.slides];
        newSlides[index].bgImage = result;
        setFormData(prev => ({ ...prev, hero: { ...prev.hero, slides: newSlides } }));
    } else if (section === 'about') {
        setFormData(prev => ({ ...prev, about: { ...prev.about, imageUrl: result } }));
    } else if (section === 'service' && index !== undefined) {
        const newServices = [...formData.services.items];
        newServices[index].imageUrl = result;
        setFormData(prev => ({ ...prev, services: { ...prev.services, items: newServices } }));
    } else if (section === 'partner' && index !== undefined) {
        const newPartners = [...(formData.partners || [])];
        newPartners[index].logoUrl = result;
        setFormData(prev => ({ ...prev, partners: newPartners }));
    }
    
    toast.success('Imagem enviada!', { id: toastId });
    setIsUploading(false);
  };

  // --- HERO SLIDE FUNCTIONS ---
  const handleAddSlide = () => {
      const newSlide: HeroSlide = {
          id: Math.random().toString(36).substr(2, 9),
          title: 'NOVO SERVIÇO',
          subtitle: 'Descrição do serviço...',
          bgImage: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=2070' // Default image
      };
      setFormData(prev => ({
          ...prev,
          hero: {
              ...prev.hero,
              slides: [...prev.hero.slides, newSlide]
          }
      }));
  };

  const handleRemoveSlide = (index: number) => {
      const newSlides = [...formData.hero.slides];
      newSlides.splice(index, 1);
      setFormData(prev => ({
          ...prev,
          hero: { ...prev.hero, slides: newSlides }
      }));
  };

  // --- PARTNER FUNCTIONS ---
  const handleAddPartner = () => {
      if (!newPartnerName.trim()) return;
      const newPartner: Partner = {
          id: Math.random().toString(36).substr(2, 9),
          name: newPartnerName,
          logoUrl: ''
      };
      setFormData(prev => ({
          ...prev,
          partners: [...(prev.partners || []), newPartner]
      }));
      setNewPartnerName('');
  };

  const handleRemovePartner = (index: number) => {
      const newPartners = [...(formData.partners || [])];
      newPartners.splice(index, 1);
      setFormData(prev => ({ ...prev, partners: newPartners }));
  };

  // --- PLAN FUNCTIONS ---
  const handleAddPlan = () => {
    const newPlan: Plan = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Novo Plano',
      price: '0,00',
      features: ['Nova característica'],
      recommended: false,
    };
    setFormData(prev => ({ ...prev, plans: [...(prev.plans || []), newPlan] }));
  };

  const handleRemovePlan = (index: number) => {
    const newPlans = [...(formData.plans || [])];
    newPlans.splice(index, 1);
    setFormData(prev => ({ ...prev, plans: newPlans }));
  };

  const handleToggleRecommended = (index: number) => {
    const newPlans = (formData.plans || []).map((plan, i) => ({
      ...plan,
      recommended: i === index,
    }));
    setFormData(prev => ({ ...prev, plans: newPlans }));
  };

  const handleAddFeature = (planIndex: number) => {
    const newPlans = [...(formData.plans || [])];
    newPlans[planIndex].features.push('');
    setFormData(prev => ({ ...prev, plans: newPlans }));
  };

  const handleRemoveFeature = (planIndex: number, featureIndex: number) => {
    const newPlans = [...(formData.plans || [])];
    newPlans[planIndex].features.splice(featureIndex, 1);
    setFormData(prev => ({ ...prev, plans: newPlans }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Globe className="w-6 h-6 text-blue-600" /> Editor do Site Principal
            </h1>
            <p className="text-gray-500">Altere textos, imagens e carrosséis do site.</p>
        </div>
        <Button onClick={handleSave} className="flex items-center gap-2" disabled={isSaving || isUploading}>
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Publicando...' : 'Publicar Alterações'}
        </Button>
      </div>

      <div className="flex gap-2 border-b border-gray-200 mb-6 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('hero')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'hero' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          <Monitor className="w-4 h-4" /> Carrossel (Hero)
        </button>
        <button 
          onClick={() => setActiveTab('partners')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'partners' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          <Users className="w-4 h-4" /> Parceiros
        </button>
        <button 
          onClick={() => setActiveTab('about')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'about' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          <Type className="w-4 h-4" /> Sobre Nós
        </button>
        <button 
          onClick={() => setActiveTab('services')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'services' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          <LayoutTemplate className="w-4 h-4" /> Serviços
        </button>
        <button 
          onClick={() => setActiveTab('plans')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'plans' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          <CreditCard className="w-4 h-4" /> Planos
        </button>
        <button 
          onClick={() => setActiveTab('contact')}
          className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'contact' ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          <Globe className="w-4 h-4" /> Contato
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[500px]">
        
        {/* TAB HERO */}
        {activeTab === 'hero' && (
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                    <h3 className="font-bold text-gray-800">Slides do Carrossel Principal</h3>
                    <Button onClick={handleAddSlide} size="sm" disabled={isUploading}>
                        <Plus className="w-4 h-4 mr-2" /> Adicionar Slide
                    </Button>
                </div>

                <div className="space-y-8">
                    {formData.hero.slides.map((slide, index) => (
                        <div key={slide.id} className="border border-gray-200 rounded-xl p-6 bg-gray-50 relative">
                            <div className="absolute top-4 right-4 flex gap-2">
                                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">Slide {index + 1}</span>
                                <button 
                                    onClick={() => handleRemoveSlide(index)}
                                    className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                                    title="Remover Slide"
                                    disabled={isUploading}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <Input 
                                        label="Título do Serviço"
                                        value={slide.title}
                                        onChange={e => {
                                            const newSlides = [...formData.hero.slides];
                                            newSlides[index].title = e.target.value;
                                            setFormData({...formData, hero: {...formData.hero, slides: newSlides}});
                                        }}
                                        placeholder="Ex: MONITORAMENTO 24H"
                                    />
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Descrição / Subtítulo</label>
                                        <textarea 
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 h-24 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                            value={slide.subtitle}
                                            onChange={e => {
                                                const newSlides = [...formData.hero.slides];
                                                newSlides[index].subtitle = e.target.value;
                                                setFormData({...formData, hero: {...formData.hero, slides: newSlides}});
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Imagem de Fundo</label>
                                    <div className="relative w-full h-40 bg-gray-200 rounded-lg overflow-hidden group border border-gray-300">
                                        <img src={slide.bgImage} className="w-full h-full object-cover" />
                                        <label className={`absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${isUploading ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                            <div className="flex flex-col items-center text-white">
                                                <Camera className="w-8 h-8 mb-2" />
                                                <span className="text-xs font-bold">Alterar Imagem</span>
                                            </div>
                                            <input 
                                                type="file" 
                                                className="hidden" 
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, 'hero', index)}
                                                disabled={isUploading}
                                            />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {formData.hero.slides.length === 0 && (
                        <div className="text-center py-12 text-gray-500 border border-dashed border-gray-300 rounded-lg">
                            Nenhum slide adicionado. Adicione um slide para exibir no topo do site.
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* TAB PARTNERS */}
        {activeTab === 'partners' && (
            <div className="space-y-6 animate-fade-in">
                <div className="flex gap-4 items-end border-b border-gray-100 pb-6">
                    <div className="flex-1">
                        <Input 
                            label="Adicionar Novo Parceiro" 
                            placeholder="Nome da Empresa"
                            value={newPartnerName}
                            onChange={e => setNewPartnerName(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleAddPartner} disabled={!newPartnerName || isUploading}>
                        <Plus className="w-4 h-4 mr-2" /> Adicionar
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(formData.partners || []).map((partner, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative group">
                            <button 
                                onClick={() => handleRemovePartner(index)}
                                className="absolute top-2 right-2 p-1 bg-white rounded-full text-red-500 hover:bg-red-50 hover:shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                disabled={isUploading}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                            
                            <div className="mb-3">
                                <Input 
                                    value={partner.name}
                                    onChange={(e) => {
                                        const newPartners = [...(formData.partners || [])];
                                        newPartners[index].name = e.target.value;
                                        setFormData({...formData, partners: newPartners});
                                    }}
                                />
                            </div>

                            <div className={`relative w-full h-24 bg-white rounded border border-dashed border-gray-300 flex items-center justify-center overflow-hidden ${isUploading ? 'cursor-not-allowed' : 'cursor-pointer hover:border-blue-500'}`}>
                                <label className={`${isUploading ? 'cursor-not-allowed' : 'cursor-pointer'} w-full h-full flex items-center justify-center`}>
                                    {partner.logoUrl ? (
                                        <img src={partner.logoUrl} className="max-w-full max-h-full p-2 object-contain" />
                                    ) : (
                                        <span className="text-xs text-gray-400">Adicionar Logo</span>
                                    )}
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, 'partner', index)}
                                        disabled={isUploading}
                                    />
                                </label>
                            </div>
                        </div>
                    ))}
                    {(formData.partners || []).length === 0 && (
                        <div className="col-span-full text-center py-8 text-gray-500 italic">
                            Nenhum parceiro adicionado.
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* TAB ABOUT */}
        {activeTab === 'about' && (
             <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <Input 
                            label="Título da Seção"
                            value={formData.about.title}
                            onChange={e => setFormData({...formData, about: {...formData.about, title: e.target.value}})}
                        />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Texto Institucional</label>
                            <textarea 
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 h-48 focus:ring-blue-500 focus:border-blue-500"
                                value={formData.about.description}
                                onChange={e => setFormData({...formData, about: {...formData.about, description: e.target.value}})}
                            />
                        </div>
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-2">Imagem Institucional</label>
                         <div 
                            className={`relative w-full h-64 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center group overflow-hidden transition-colors ${isUploading ? 'cursor-not-allowed' : 'cursor-pointer hover:border-blue-500'}`}
                            onClick={() => !isUploading && aboutImageRef.current?.click()}
                         >
                            {formData.about.imageUrl ? (
                                <img src={formData.about.imageUrl} className="w-full h-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center text-gray-400">
                                    <ImageIcon className="w-10 h-10 mb-2" />
                                    <span className="text-sm">Alterar Imagem</span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="w-10 h-10 text-white" />
                            </div>
                            <input 
                                type="file" 
                                ref={aboutImageRef} 
                                className="hidden" 
                                accept="image/*" 
                                onChange={(e) => handleImageUpload(e, 'about')}
                                disabled={isUploading}
                            />
                         </div>
                    </div>
                </div>
             </div>
        )}

        {/* TAB SERVICES */}
        {activeTab === 'services' && (
             <div className="space-y-6 animate-fade-in">
                <div className="border-b border-gray-100 pb-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Input 
                            label="Título da Seção de Serviços"
                            value={formData.services.title}
                            onChange={e => setFormData({...formData, services: {...formData.services, title: e.target.value}})}
                        />
                        <Input 
                            label="Subtítulo"
                            value={formData.services.subtitle}
                            onChange={e => setFormData({...formData, services: {...formData.services, subtitle: e.target.value}})}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {formData.services.items.map((item, index) => (
                        <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
                            <div className="relative w-full h-32 bg-gray-200 rounded-lg overflow-hidden group mb-2">
                                <img src={item.imageUrl} className="w-full h-full object-cover" />
                                <label className={`absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${isUploading ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                    <Camera className="w-8 h-8 text-white" />
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, 'service', index)}
                                        disabled={isUploading}
                                    />
                                </label>
                            </div>
                            <Input 
                                label="Nome do Serviço"
                                value={item.title}
                                onChange={(e) => {
                                    const newItems = [...formData.services.items];
                                    newItems[index].title = e.target.value;
                                    setFormData({...formData, services: {...formData.services, items: newItems}});
                                }}
                            />
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Descrição Curta</label>
                                <textarea 
                                    className="w-full text-sm border-gray-300 rounded-lg h-20"
                                    value={item.description}
                                    onChange={(e) => {
                                        const newItems = [...formData.services.items];
                                        newItems[index].description = e.target.value;
                                        setFormData({...formData, services: {...formData.services, items: newItems}});
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
             </div>
        )}

        {/* TAB PLANS */}
        {activeTab === 'plans' && (
            <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                    <h3 className="font-bold text-gray-800">Planos de Monitoramento</h3>
                    <Button onClick={handleAddPlan} size="sm"><Plus className="w-4 h-4 mr-2" /> Adicionar Plano</Button>
                </div>
                <div className="space-y-4">
                    {(formData.plans || []).map((plan, planIndex) => (
                        <div key={plan.id} className="border border-gray-200 rounded-xl p-6 bg-gray-50 relative">
                            <div className="absolute top-4 right-4">
                                <button onClick={() => handleRemovePlan(planIndex)} className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="md:col-span-1 space-y-4">
                                    <Input label="Nome do Plano" value={plan.name} onChange={e => {
                                        const newPlans = [...formData.plans];
                                        newPlans[planIndex].name = e.target.value;
                                        setFormData({...formData, plans: newPlans});
                                    }} />
                                    <Input label="Preço (Ex: 99,90)" value={plan.price} onChange={e => {
                                        const newPlans = [...formData.plans];
                                        newPlans[planIndex].price = e.target.value;
                                        setFormData({...formData, plans: newPlans});
                                    }} />
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                                        <input type="checkbox" checked={plan.recommended} onChange={() => handleToggleRecommended(planIndex)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                        <Star className={`w-4 h-4 ${plan.recommended ? 'text-yellow-400 fill-current' : 'text-gray-400'}`} />
                                        Marcar como recomendado
                                    </label>
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Características</label>
                                    {plan.features.map((feature, featureIndex) => (
                                        <div key={featureIndex} className="flex items-center gap-2">
                                            <Input className="flex-1" value={feature} onChange={e => {
                                                const newPlans = [...formData.plans];
                                                newPlans[planIndex].features[featureIndex] = e.target.value;
                                                setFormData({...formData, plans: newPlans});
                                            }} />
                                            <button type="button" onClick={() => handleRemoveFeature(planIndex, featureIndex)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    ))}
                                    <Button type="button" variant="secondary" size="sm" onClick={() => handleAddFeature(planIndex)}><Plus className="w-3 h-3 mr-1" /> Adicionar Característica</Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* TAB CONTACT */}
        {activeTab === 'contact' && (
             <div className="space-y-6 animate-fade-in max-w-2xl">
                 <h3 className="font-bold text-gray-900 border-b pb-2">Informações de Rodapé</h3>
                 <Input 
                    label="Endereço Completo"
                    value={formData.contact.address}
                    onChange={e => setFormData({...formData, contact: {...formData.contact, address: e.target.value}})}
                 />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <Input 
                        label="Telefone de Contato"
                        value={formData.contact.phone}
                        onChange={e => setFormData({...formData, contact: {...formData.contact, phone: e.target.value}})}
                     />
                     <Input 
                        label="E-mail de Contato"
                        value={formData.contact.email}
                        onChange={e => setFormData({...formData, contact: {...formData.contact, email: e.target.value}})}
                     />
                 </div>
             </div>
        )}

      </div>
    </div>
  );
};

export default WebsiteEditor;