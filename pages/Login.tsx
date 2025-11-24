import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input } from '../components/Common';
import { ShieldCheck, User, Briefcase, Lock, ArrowLeft } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { UserRole } from '../types';
import { CURRENT_USER, TECHNICIANS, MOCK_CLIENT_USER } from '../constants';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { updateCurrentUser } = useData();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.ADMIN);
  
  // State para os campos (apenas visual, pois usaremos mocks)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Atualiza os campos de demonstração quando troca a aba
  useEffect(() => {
    switch (selectedRole) {
        case UserRole.ADMIN:
            setEmail(CURRENT_USER.email);
            setPassword('123456');
            break;
        case UserRole.TECHNICIAN:
            setEmail(TECHNICIANS[0].email);
            setPassword('tech123');
            break;
        case UserRole.CLIENT:
            setEmail(MOCK_CLIENT_USER.email || 'cliente@email.com');
            setPassword('client123');
            break;
    }
  }, [selectedRole]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulação de autenticação
    setTimeout(() => {
      let userToLogin;

      switch (selectedRole) {
          case UserRole.ADMIN:
              userToLogin = CURRENT_USER;
              break;
          case UserRole.TECHNICIAN:
              userToLogin = TECHNICIANS[0]; // Loga como o primeiro técnico (Carlos)
              break;
          case UserRole.CLIENT:
              userToLogin = MOCK_CLIENT_USER; // Loga como o cliente Mock
              break;
          default:
              userToLogin = CURRENT_USER;
      }

      updateCurrentUser(userToLogin);
      setLoading(false);
      navigate('/dashboard'); // Redirect to Dashboard
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-[40%] -right-[20%] w-[80%] h-[80%] bg-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Botão de Voltar ao Site */}
      <button 
        onClick={() => navigate('/')} 
        className="absolute left-6 top-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors z-20 group"
      >
          <div className="p-2 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium">Voltar ao Site</span>
      </button>

      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col mt-12 sm:mt-0">
        
        {/* Header */}
        <div className="p-8 pb-4 text-center relative">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg rotate-3">
              <span className="text-white font-bold text-3xl">R</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Bem-vindo(a)</h1>
            <p className="text-gray-500 text-sm mt-1">Acesse sua área exclusiva</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="px-6 flex gap-2 justify-center">
            <button
                onClick={() => setSelectedRole(UserRole.ADMIN)}
                className={`flex-1 flex flex-col items-center justify-center py-3 rounded-xl border transition-all duration-200 ${selectedRole === UserRole.ADMIN ? 'bg-slate-50 border-slate-500 text-slate-700 shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
            >
                <ShieldCheck className="w-5 h-5 mb-1" />
                <span className="text-xs font-bold">Admin</span>
            </button>
            <button
                onClick={() => setSelectedRole(UserRole.TECHNICIAN)}
                className={`flex-1 flex flex-col items-center justify-center py-3 rounded-xl border transition-all duration-200 ${selectedRole === UserRole.TECHNICIAN ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
            >
                <Briefcase className="w-5 h-5 mb-1" />
                <span className="text-xs font-bold">Técnico</span>
            </button>
            <button
                onClick={() => setSelectedRole(UserRole.CLIENT)}
                className={`flex-1 flex flex-col items-center justify-center py-3 rounded-xl border transition-all duration-200 ${selectedRole === UserRole.CLIENT ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
            >
                <User className="w-5 h-5 mb-1" />
                <span className="text-xs font-bold">Cliente</span>
            </button>
        </div>

        <div className="p-8 pt-6">
          <form onSubmit={handleLogin} className="space-y-6">
            <Input 
              label="E-mail ou Usuário" 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
            <Input 
              label="Senha" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
            
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-500 cursor-pointer">
                <input type="checkbox" className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                Lembrar acesso
              </label>
              <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">Esqueceu a senha?</a>
            </div>

            <Button type="submit" className="w-full py-3 text-lg bg-slate-900 hover:bg-slate-800" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Acessando...
                </span>
              ) : (
                `Entrar como ${selectedRole === UserRole.ADMIN ? 'Administrador' : selectedRole === UserRole.TECHNICIAN ? 'Técnico' : 'Cliente'}`
              )}
            </Button>
          </form>
        </div>

        <div className="text-center pb-8 px-8">
            <p className="text-sm text-gray-500">
                Não tem uma conta?{' '}
                <Link to="#" className="font-medium text-blue-600 hover:text-blue-700">
                    Cadastre-se
                </Link>
            </p>
        </div>

        <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-400 flex items-center justify-center gap-2">
            <Lock className="w-3 h-3" />
            Ambiente Seguro e Monitorado
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;