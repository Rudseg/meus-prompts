

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Map as MapIcon, 
  MessageSquare, 
  BarChart3, 
  LogOut, 
  Menu, 
  X,
  Bell,
  Search,
  Settings,
  Users,
  Briefcase,
  Package,
  Truck,
  DollarSign,
  Building,
  Calculator,
  Shield,
  Globe, // Added for Website Editor
  Newspaper // Added for Blog
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { settings, currentUser } = useData(); 

  // Update Dashboard path to /dashboard
  const allNavigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.TECHNICIAN, UserRole.CLIENT] },
    { name: 'Ordens de Serviço', href: '/orders', icon: ClipboardList, roles: [UserRole.ADMIN, UserRole.TECHNICIAN, UserRole.CLIENT] },
    { name: 'Orçamentos', href: '/budgets', icon: Calculator, roles: [UserRole.ADMIN, UserRole.TECHNICIAN] },
    { name: 'Clientes', href: '/clients', icon: Users, roles: [UserRole.ADMIN] }, // Técnico não acessa
    { name: 'Equipe Técnica', href: '/team', icon: Briefcase, roles: [UserRole.ADMIN, UserRole.TECHNICIAN] },
    { name: 'Frota & Veículos', href: '/vehicles', icon: Truck, roles: [UserRole.ADMIN, UserRole.TECHNICIAN] },
    { name: 'Estoque & Produtos', href: '/inventory', icon: Package, roles: [UserRole.ADMIN, UserRole.TECHNICIAN] },
    { name: 'Financeiro', href: '/finance', icon: DollarSign, roles: [UserRole.ADMIN] }, // Técnico não acessa
    { name: 'Fornecedores', href: '/suppliers', icon: Building, roles: [UserRole.ADMIN] }, // Técnico não acessa
    { name: 'Mapa em Tempo Real', href: '/map', icon: MapIcon, roles: [UserRole.ADMIN, UserRole.TECHNICIAN, UserRole.CLIENT] },
    { name: 'Chat Interno', href: '/chat', icon: MessageSquare, roles: [UserRole.ADMIN, UserRole.TECHNICIAN, UserRole.CLIENT] },
    { name: 'Editor do Site', href: '/website-editor', icon: Globe, roles: [UserRole.ADMIN] }, 
    { name: 'Gerenciar Blog', href: '/blog-manager', icon: Newspaper, roles: [UserRole.ADMIN] }, // Novo item
    { name: 'Relatórios', href: '/reports', icon: BarChart3, roles: [UserRole.ADMIN] },
  ];

  // Filtra o menu com base no Role do usuário logado
  const navigation = allNavigation.filter(item => item.roles.includes(currentUser.role));

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    navigate('/'); // Redirect to Home Page on logout
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center px-6 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <span className="font-bold text-lg tracking-tight truncate text-white">Rudseg OS</span>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setIsSidebarOpen(false)}>
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2">Menu Principal</div>
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                  ${active 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <item.icon className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile (Bottom) */}
        <div className="p-4 border-t border-slate-800 bg-slate-900">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer">
            <img 
              src={currentUser.avatarUrl} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-full object-cover border-2 border-blue-500"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser.role}</p>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 z-10 shadow-sm sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-2 w-64 sm:w-80 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
              <Search className="w-4 h-4 text-gray-400 mr-2" />
              <input 
                type="text" 
                placeholder="Buscar OS, cliente ou técnico..." 
                className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-gray-200 mx-1"></div>
            {currentUser.role === UserRole.ADMIN && (
              <button 
                onClick={() => navigate('/settings')}
                className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Configurações</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth">
          {children}
        </main>
      </div>
    </div>
  );
};