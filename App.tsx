import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DataProvider } from './contexts/DataContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ServiceOrders from './pages/ServiceOrders';
import MapOrders from './pages/MapOrders';
import Chat from './pages/Chat';
import Reports from './pages/Reports';
import Clients from './pages/Clients';
import Team from './pages/Team';
import Settings from './pages/Settings';
import Inventory from './pages/Inventory';
import Vehicles from './pages/Vehicles';
import Finance from './pages/Finance';
import Suppliers from './pages/Suppliers';
import Budgets from './pages/Budgets';
import WebsiteEditor from './pages/WebsiteEditor';
import BlogManager from './pages/BlogManager';
import AwaitingApproval from './pages/AwaitingApproval';
import { WebsiteLayout, Home, About, Services, Plans, Blog, BlogPostView } from './pages/Website';
import ToastProvider from './src/components/ToastProvider';

// Auth Guard Layout for System
const ProtectedLayout = () => {
  const { session, loading, user } = useAuth();
  
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (user && !user.is_approved) {
    return <Navigate to="/awaiting-approval" replace />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AuthProvider>
        <DataProvider>
          <ToastProvider />
          <Routes>
            {/* Public Website Routes */}
            <Route element={<WebsiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogPostView />} />
            </Route>

            <Route path="/login" element={<Login />} />
            <Route path="/awaiting-approval" element={<AwaitingApproval />} />
            
            {/* Protected System Routes */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/orders" element={<ServiceOrders />} />
              <Route path="/budgets" element={<Budgets />} />
              <Route path="/map" element={<MapOrders />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/team" element={<Team />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/finance" element={<Finance />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/website-editor" element={<WebsiteEditor />} />
              <Route path="/blog-manager" element={<BlogManager />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </HashRouter>
  );
};

export default App;