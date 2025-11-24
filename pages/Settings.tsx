

import React, { useState, useRef } from 'react';
import { Card, Button, Input } from '../components/Common';
import { useData } from '../contexts/DataContext';
import { Save, Building2, Key, Cloud, HardDrive, User as UserIcon, Camera, Lock } from 'lucide-react';

const Settings: React.FC = () => {
  const { settings, updateSettings, currentUser, updateCurrentUser } = useData();
  
  // States para Configurações Gerais
  const [localSettings, setLocalSettings] = useState(settings);
  
  // States para Perfil do Admin
  const [localUser, setLocalUser] = useState(currentUser);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [activeTab, setActiveTab] = useState('company');
  const [successMsg, setSuccessMsg] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    // Salva configurações da empresa
    updateSettings(localSettings);

    // Salva dados do usuário
    const updatedUser = { ...localUser };
    if (password && password === confirmPassword) {
        updatedUser.password = password;
    }
    updateCurrentUser(updatedUser);

    setSuccessMsg('Configurações e perfil salvos com sucesso!');
    setTimeout(() => setSuccessMsg(''), 3000);
    
    // Limpar campos de senha após salvar
    setPassword('');
    setConfirmPassword('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalUser(prev => ({ ...prev, avatarUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Configurações do Sistema</h1>
        <Button onClick={handleSave} className="flex items-center gap-2">
          <Save className="w-4 h-4" /> Salvar Alterações
        </Button>
      </div>

      {successMsg && (
        <div className="bg-green-100 border border-green-200 text-green-800 px-4 py-2 rounded-lg text-sm animate-fade-in">
          {successMsg}
        </div>
      )}

      <div className="flex gap-2 border-b border-gray-200 mb-6 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('company')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'company' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Empresa
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'profile' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Perfil do Admin
        </button>
        <button 
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${activeTab === 'integrations' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Integrações & Armazenamento
        </button>
      </div>

      {activeTab === 'company' && (
        <Card title="Dados da Empresa" className="space-y-4">
          <div className="grid grid-cols-1 gap-6 p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                {localSettings.companyLogo ? (
                  <img src={localSettings.companyLogo} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <Building2 className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <Input 
                  label="URL do Logotipo" 
                  value={localSettings.companyLogo}
                  onChange={e => setLocalSettings({...localSettings, companyLogo: e.target.value})}
                  placeholder="https://..."
                />
              </div>
            </div>
            <Input 
              label="Nome da Empresa" 
              value={localSettings.companyName}
              onChange={e => setLocalSettings({...localSettings, companyName: e.target.value})}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <Input 
                label="Cor Primária (Hex)" 
                value={localSettings.primaryColor}
                onChange={e => setLocalSettings({...localSettings, primaryColor: e.target.value})}
                type="color"
                className="h-12 cursor-pointer"
              />
               <Input 
                label="Chave PIX (Padrão)" 
                value={localSettings.pixKey}
                onChange={e => setLocalSettings({...localSettings, pixKey: e.target.value})}
                placeholder="CNPJ, Email ou Aleatória"
              />
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'profile' && (
        <Card title="Meu Perfil de Administrador" className="space-y-4">
            <div className="p-4 space-y-6">
                {/* Foto do Admin */}
                <div className="flex flex-col items-center justify-center">
                    <div 
                        className="relative w-24 h-24 group cursor-pointer rounded-full overflow-hidden"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {localUser.avatarUrl ? (
                             <img src={localUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                             <div className="w-full h-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                 <UserIcon className="w-10 h-10" />
                             </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <span className="text-xs text-gray-500 mt-2">Clique na foto para alterar</span>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                        label="Nome Completo" 
                        value={localUser.name}
                        onChange={e => setLocalUser({...localUser, name: e.target.value})}
                    />
                    <Input 
                        label="E-mail" 
                        value={localUser.email}
                        onChange={e => setLocalUser({...localUser, email: e.target.value})}
                    />
                    <Input 
                        label="Telefone" 
                        value={localUser.phone}
                        onChange={e => setLocalUser({...localUser, phone: e.target.value})}
                    />
                </div>

                <div className="border-t border-gray-100 pt-4 mt-4">
                    <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Alterar Senha
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            label="Nova Senha" 
                            type="password"
                            placeholder="••••••"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />
                        <Input 
                            label="Confirmar Nova Senha" 
                            type="password"
                            placeholder="••••••"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            error={password !== confirmPassword ? 'As senhas não coincidem' : ''}
                        />
                    </div>
                </div>
            </div>
        </Card>
      )}

      {activeTab === 'integrations' && (
        <Card title="APIs Externas e Armazenamento" className="space-y-4">
          <div className="p-4 space-y-6">
            
            {/* Google Maps */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
              <h4 className="text-sm font-bold text-blue-800 flex items-center gap-2 mb-2">
                <Key className="w-4 h-4" /> Google Maps API
              </h4>
              <p className="text-xs text-blue-600 mb-3">
                Necessária para geocodificação, cálculo de rotas e exibição de mapas avançados.
              </p>
              <Input 
                placeholder="Cole sua API Key aqui..."
                value={localSettings.googleMapsKey}
                onChange={e => setLocalSettings({...localSettings, googleMapsKey: e.target.value})}
                type="password"
              />
            </div>

            {/* Google Drive */}
            <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100">
              <h4 className="text-sm font-bold text-emerald-800 flex items-center gap-2 mb-2">
                <HardDrive className="w-4 h-4" /> Google Drive Storage
              </h4>
              <p className="text-xs text-emerald-600 mb-3">
                Configure para salvar automaticamente anexos e fotos do chat em uma pasta do Google Drive.
              </p>
              <div className="grid grid-cols-1 gap-4">
                <Input 
                    label="ID da Pasta do Drive (Folder ID)"
                    placeholder="Ex: 1B2M2Y8yq_..."
                    value={localSettings.googleDriveFolderId}
                    onChange={e => setLocalSettings({...localSettings, googleDriveFolderId: e.target.value})}
                />
                <Input 
                    label="Token de Acesso / API Key"
                    placeholder="Token OAuth ou Chave de API"
                    value={localSettings.googleDriveToken}
                    onChange={e => setLocalSettings({...localSettings, googleDriveToken: e.target.value})}
                    type="password"
                />
              </div>
              {localSettings.googleDriveFolderId && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700 font-medium">
                      <Cloud className="w-3 h-3" /> Integração Ativa: Os arquivos serão enviados para a pasta configurada.
                  </div>
              )}
            </div>

          </div>
        </Card>
      )}
    </div>
  );
};

export default Settings;