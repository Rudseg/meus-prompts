import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Common';
import { Clock, LogOut } from 'lucide-react';

const AwaitingApproval: React.FC = () => {
  const { signOut, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 bg-yellow-100 text-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Aguardando Aprovação</h1>
        <p className="text-gray-600 mb-4">
          Olá, {user?.name || 'usuário'}! Sua conta foi criada com sucesso e está pendente de aprovação por um administrador.
        </p>
        <p className="text-sm text-gray-500 mb-8">
          Você receberá uma notificação por e-mail assim que seu acesso for liberado.
        </p>
        <Button onClick={signOut} variant="secondary" className="w-full">
          <LogOut className="w-4 h-4 mr-2" />
          Sair
        </Button>
      </div>
    </div>
  );
};

export default AwaitingApproval;