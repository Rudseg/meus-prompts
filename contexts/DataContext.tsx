

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Client, ServiceOrder, User, AppSettings, UserRole, Product, StockItem, Vehicle, DailyChecklist, FinancialTransaction, Supplier, Budget, OSStatus, ServiceType, OSPriority, WebsiteData, BlogPost } from '../types';
import { MOCK_ORDERS, TECHNICIANS, CURRENT_USER, PRODUCTS, VEHICLES_MOCK, MOCK_TRANSACTIONS, MOCK_SUPPLIERS, MOCK_BUDGETS } from '../constants';

interface DataContextType {
  orders: ServiceOrder[];
  clients: Client[];
  technicians: User[];
  products: Product[];
  vehicles: Vehicle[];
  checklists: DailyChecklist[];
  transactions: FinancialTransaction[];
  suppliers: Supplier[];
  budgets: Budget[];
  settings: AppSettings;
  currentUser: User;
  websiteData: WebsiteData;
  posts: BlogPost[]; 
  
  addOrder: (order: ServiceOrder) => void;
  updateOrder: (order: ServiceOrder) => void;
  deleteOrder: (id: string) => void;
  reorderOrders: (newOrders: ServiceOrder[]) => void;
  
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  
  addTechnician: (tech: User) => void;
  updateTechnician: (tech: User) => void;
  deleteTechnician: (id: string) => void;
  
  updateSettings: (settings: AppSettings) => void;
  updateCurrentUser: (user: User) => void;
  updateWebsiteData: (data: WebsiteData) => void;
  
  // Funções de Estoque
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  transferStockToTechnician: (technicianId: string, productId: string, quantity: number) => void;
  removeStockFromTechnician: (technicianId: string, productId: string, quantity: number) => void;
  returnStockFromTechnicianToWarehouse: (technicianId: string, productId: string, quantity: number) => void;

  // Funções de Veículos
  addVehicle: (vehicle: Vehicle) => void;
  updateVehicle: (vehicle: Vehicle) => void;
  deleteVehicle: (id: string) => void;
  addChecklist: (checklist: DailyChecklist) => void;

  // Funções Financeiras
  addTransaction: (transaction: FinancialTransaction) => void;
  updateTransaction: (transaction: FinancialTransaction) => void;
  deleteTransaction: (id: string) => void;
  
  // Funções de Fornecedores
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (supplier: Supplier) => void;
  deleteSupplier: (id: string) => void;

  // Funções de Orçamentos
  addBudget: (budget: Budget) => void;
  updateBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => void;
  approveBudget: (id: string) => void;

  // Funções de Blog
  addPost: (post: BlogPost) => void;
  updatePost: (post: BlogPost) => void;
  deletePost: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Mock inicial de clientes extraído das OS mocks e enriquecido
const INITIAL_CLIENTS: Client[] = MOCK_ORDERS.map(o => ({
  ...o.client,
  zipCode: '01310-100', // Mock CEP
  street: o.client.address.split(',')[0],
  number: '1000',
  city: 'São Paulo',
  state: 'SP',
  neighborhood: 'Centro'
})).filter((v,i,a)=>a.findIndex(t=>(t.id===v.id))===i);

const DEFAULT_WEBSITE_DATA: WebsiteData = {
    hero: {
        slides: [
            {
                id: '1',
                title: "MONITORAMENTO 24H",
                subtitle: "Sua segurança é nossa prioridade. Central de monitoramento ativa 24 horas por dia, garantindo proteção total para seu patrimônio.",
                bgImage: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=2070" 
            },
            {
                id: '2',
                title: "CFTV INTELIGENTE",
                subtitle: "Câmeras de alta resolução com inteligência artificial para reconhecimento facial e leitura de placas. Veja tudo de onde estiver.",
                bgImage: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=2070"
            },
            {
                id: '3',
                title: "PORTARIA VIRTUAL",
                subtitle: "Reduza custos e aumente a segurança do seu condomínio com nossa tecnologia de portaria remota avançada.",
                bgImage: "https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&q=80&w=2070"
            }
        ]
    },
    partners: [
        { id: '1', name: 'Unimed', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Unimed_logo.svg/2560px-Unimed_logo.svg.png' },
        { id: '2', name: 'Apravel Chevrolet', logoUrl: 'https://logodownload.org/wp-content/uploads/2014/04/chevrolet-logo-3.png' },
        { id: '3', name: 'Usina Coruripe', logoUrl: 'https://www.usinacoruripe.com.br/assets/images/logo-coruripe.png' },
        { id: '4', name: 'SICOOB', logoUrl: 'https://logodownload.org/wp-content/uploads/2017/11/sicoob-logo.png' },
    ],
    about: {
        title: "Excelência em Segurança",
        description: "A Rudseg Sistemas de Segurança é referência em monitoramento e rastreamento. Utilizamos inteligência artificial e equipamentos de última geração para garantir a tranquilidade de nossos clientes.",
        imageUrl: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=1000"
    },
    services: {
        title: "Soluções Integradas",
        subtitle: "Tecnologia avançada para proteção total do seu patrimônio.",
        items: [
            {
                id: 'monitoramento',
                title: 'Central 24h',
                description: 'Monitoramento ininterrupto de alarmes e imagens com resposta tática imediata.',
                imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800'
            },
            {
                id: 'cftv',
                title: 'CFTV Inteligente',
                description: 'Câmeras de alta resolução com análise de vídeo e reconhecimento facial.',
                imageUrl: 'https://images.unsplash.com/photo-1585779034823-7e9ac94ca852?auto=format&fit=crop&q=80&w=800'
            },
            {
                id: 'rastreamento',
                title: 'Rastreamento Veicular',
                description: 'Controle total da frota com telemetria, bloqueio remoto e histórico de rotas.',
                imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800'
            },
            {
                id: 'portaria',
                title: 'Portaria Virtual',
                description: 'Redução de custos e aumento da segurança no controle de acesso de condomínios.',
                imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&q=80&w=800'
            },
            {
                id: 'alarme',
                title: 'Sistemas de Alarme',
                description: 'Sensores de última geração para detecção de intrusão perimetral e interna.',
                imageUrl: 'https://images.unsplash.com/photo-1558002038-10915571e910?auto=format&fit=crop&q=80&w=800'
            },
            {
                id: 'acesso',
                title: 'Controle de Acesso',
                description: 'Biometria, cartões de proximidade e reconhecimento facial para empresas.',
                imageUrl: 'https://images.unsplash.com/photo-1629814249584-bd4d53cf0e7d?auto=format&fit=crop&q=80&w=800'
            }
        ]
    },
    contact: {
        address: "Av. Delfim Moreira, 1804 - Centro, CEP: 37950-000 - São Sebastião Do Paraíso - MG",
        phone: "(34) 3411-6677",
        email: "contato@rudseg.com.br"
    }
};

const MOCK_POSTS: BlogPost[] = [
    {
        id: '1',
        title: 'A importância do Monitoramento 24h',
        excerpt: 'Entenda como uma central de monitoramento pode prevenir invasões e garantir a segurança do seu patrimônio.',
        content: 'O monitoramento 24 horas é essencial...',
        imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800',
        author: 'Rudseg Team',
        date: new Date().toISOString(),
        category: 'Monitoramento'
    },
    {
        id: '2',
        title: 'Tecnologia em Segurança Eletrônica',
        excerpt: 'As novidades em CFTV e Inteligência Artificial aplicadas à segurança.',
        content: 'Câmeras inteligentes estão mudando o mercado...',
        imageUrl: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=800',
        author: 'Rudseg Team',
        date: new Date(Date.now() - 86400000).toISOString(),
        category: 'Tecnologia'
    }
];

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<ServiceOrder[]>(MOCK_ORDERS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [technicians, setTechnicians] = useState<User[]>(TECHNICIANS);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(VEHICLES_MOCK);
  const [checklists, setChecklists] = useState<DailyChecklist[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(MOCK_TRANSACTIONS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [budgets, setBudgets] = useState<Budget[]>(MOCK_BUDGETS);
  const [currentUser, setCurrentUser] = useState<User>(CURRENT_USER);
  const [websiteData, setWebsiteData] = useState<WebsiteData>(DEFAULT_WEBSITE_DATA);
  const [posts, setPosts] = useState<BlogPost[]>(MOCK_POSTS);
  const [settings, setSettings] = useState<AppSettings>({
    companyName: 'Rudseg Serviços',
    companyLogo: '',
    primaryColor: '#10b981',
    googleMapsKey: '',
    pixKey: '',
    googleDriveFolderId: '',
    googleDriveToken: ''
  });

  // Helper para calcular comissão
  const calculateCommission = (order: ServiceOrder, tech: User): number => {
      if (!tech.commissionConfig) return 0;
      
      // Calcula valor dos produtos
      let productsValue = 0;
      if (order.usedParts) {
          order.usedParts.forEach(part => {
              const prod = products.find(p => p.id === part.productId);
              if (prod) {
                  productsValue += prod.price * part.quantity;
              }
          });
      }
      
      // Valor do serviço: Se houver laborItems, soma eles. Caso contrário, usa a subtração (fallback)
      let serviceValue = 0;
      if (order.laborItems && order.laborItems.length > 0) {
          serviceValue = order.laborItems.reduce((acc, item) => acc + item.value, 0);
      } else {
          serviceValue = Math.max(0, order.value - productsValue);
      }
      
      // Base Rates
      let serviceRate = tech.commissionConfig.serviceCommissionRate || 0;
      let productRate = tech.commissionConfig.productCommissionRate || 0;

      // Check Goals (Lógica simplificada: soma total de OS do técnico no mês)
      const currentMonth = new Date().getMonth();
      const techOrdersThisMonth = orders.filter(o => 
          o.technicianId === tech.id && 
          o.status === OSStatus.FINISHED && 
          new Date(o.date).getMonth() === currentMonth
      );
      
      const totalRevenue = techOrdersThisMonth.reduce((acc, curr) => acc + curr.value, 0) + order.value;

      let bonus = 0;
      // Ordena metas por valor (asc)
      const goals = [...tech.commissionConfig.goals].sort((a, b) => a.targetAmount - b.targetAmount);
      
      for (const goal of goals) {
          if (totalRevenue >= goal.targetAmount) {
              if (goal.bonusType === 'percentage_plus') {
                  serviceRate += goal.bonusValue; // Aumenta a % do serviço
              } else {
                  // Bonus fixo (simplificado)
                  bonus += 0; 
              }
          }
      }

      const commService = serviceValue * (serviceRate / 100);
      const commProduct = productsValue * (productRate / 100);

      return commService + commProduct + bonus;
  };

  // Actions
  const addOrder = (order: ServiceOrder) => setOrders(prev => [order, ...prev]);
  
  const updateOrder = (order: ServiceOrder) => {
    setOrders(prev => prev.map(o => {
        // LÓGICA DE FINALIZAÇÃO
        if (o.id === order.id && o.status !== OSStatus.FINISHED && order.status === OSStatus.FINISHED) {
             
             // 1. Gerar Conta a Receber (Cliente)
             const incomeTx: FinancialTransaction = {
                 id: Math.random().toString(36).substr(2, 9),
                 description: `Receita OS #${order.osNumber} - ${order.client.name}`,
                 amount: order.value,
                 type: 'income',
                 category: 'Serviços Avulsos', 
                 status: 'pending', 
                 dueDate: new Date().toISOString().split('T')[0],
                 paymentMethod: 'pix', 
                 entityType: 'client',
                 entityId: order.client.id,
                 originOsId: order.id
             };
             
             // 2. Calcular e Gerar Comissão (Despesa) se tiver técnico
             let expenseTx: FinancialTransaction | null = null;
             if (order.technicianId) {
                 const tech = technicians.find(t => t.id === order.technicianId);
                 if (tech) {
                     const commValue = calculateCommission(order, tech);
                     if (commValue > 0) {
                         expenseTx = {
                            id: Math.random().toString(36).substr(2, 9),
                            description: `Comissão OS #${order.osNumber} - ${tech.name}`,
                            amount: parseFloat(commValue.toFixed(2)),
                            type: 'expense',
                            category: 'Salários', // ou 'Comissões'
                            status: 'pending',
                            dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0], // Paga em 30 dias
                            paymentMethod: 'transfer',
                            entityType: 'technician',
                            entityId: tech.id,
                            originOsId: order.id
                         };
                     }
                 }
             }

             setTransactions(curr => {
                 const newTxs = [incomeTx, ...curr];
                 if (expenseTx) newTxs.unshift(expenseTx);
                 return newTxs;
             });
             
             console.log("Automação Financeira Executada para OS:", order.osNumber);
        }
        return o.id === order.id ? order : o;
    }));
  };

  const deleteOrder = (id: string) => setOrders(prev => prev.filter(o => o.id !== id));
  const reorderOrders = (newOrders: ServiceOrder[]) => setOrders(newOrders);

  const addClient = (client: Client) => setClients(prev => [client, ...prev]);
  const updateClient = (client: Client) => setClients(prev => prev.map(c => c.id === client.id ? client : c));
  const deleteClient = (id: string) => setClients(prev => prev.filter(c => c.id !== id));

  const addTechnician = (tech: User) => setTechnicians(prev => [tech, ...prev]);
  const updateTechnician = (tech: User) => setTechnicians(prev => prev.map(t => t.id === tech.id ? tech : t));
  const deleteTechnician = (id: string) => setTechnicians(prev => prev.filter(t => t.id !== id));

  const updateSettings = (newSettings: AppSettings) => setSettings(newSettings);
  const updateCurrentUser = (user: User) => setCurrentUser(user);
  const updateWebsiteData = (data: WebsiteData) => setWebsiteData(data);

  // Blog Actions
  const addPost = (post: BlogPost) => setPosts(prev => [post, ...prev]);
  const updatePost = (post: BlogPost) => setPosts(prev => prev.map(p => p.id === post.id ? post : p));
  const deletePost = (id: string) => setPosts(prev => prev.filter(p => p.id !== id));

  // Product Actions
  const addProduct = (product: Product) => setProducts(prev => [...prev, product]);
  const updateProduct = (product: Product) => setProducts(prev => prev.map(p => p.id === product.id ? product : p));
  const deleteProduct = (id: string) => setProducts(prev => prev.filter(p => p.id !== id));

  // Transfer Logic: Global (Galpão) -> Tech (Carro)
  const transferStockToTechnician = (technicianId: string, productId: string, quantity: number) => {
    // 1. Decrement Global Stock
    setProducts(prev => prev.map(p => {
        if (p.id === productId) {
            return { ...p, totalQuantity: p.totalQuantity - quantity };
        }
        return p;
    }));

    // 2. Increment Tech Stock
    setTechnicians(prev => prev.map(tech => {
        if (tech.id === technicianId) {
            const currentInventory = tech.vehicleInventory || [];
            const itemIndex = currentInventory.findIndex(i => i.productId === productId);
            
            let newInventory;
            if (itemIndex >= 0) {
                newInventory = [...currentInventory];
                newInventory[itemIndex].quantity += quantity;
            } else {
                newInventory = [...currentInventory, { productId, quantity }];
            }
            return { ...tech, vehicleInventory: newInventory };
        }
        return tech;
    }));
  };

  // Logic: Tech -> Usage (Consumption in OS) OR just removing without return
  const removeStockFromTechnician = (technicianId: string, productId: string, quantity: number) => {
    setTechnicians(prev => prev.map(tech => {
        if (tech.id === technicianId) {
            const currentInventory = tech.vehicleInventory || [];
            const newInventory = currentInventory.map(item => {
                if (item.productId === productId) {
                    return { ...item, quantity: item.quantity - quantity };
                }
                return item;
            }).filter(item => item.quantity > 0); // Remove if 0
            
            return { ...tech, vehicleInventory: newInventory };
        }
        return tech;
    }));
  };

  // Logic: Tech (Carro) -> Global (Galpão) - DEVOLUÇÃO
  const returnStockFromTechnicianToWarehouse = (technicianId: string, productId: string, quantity: number) => {
    // 1. Remove from Tech
    removeStockFromTechnician(technicianId, productId, quantity);

    // 2. Add back to Global Stock
    setProducts(prev => prev.map(p => {
        if (p.id === productId) {
            return { ...p, totalQuantity: p.totalQuantity + quantity };
        }
        return p;
    }));
  };

  // Vehicle Actions
  const addVehicle = (vehicle: Vehicle) => setVehicles(prev => [...prev, vehicle]);
  const updateVehicle = (vehicle: Vehicle) => setVehicles(prev => prev.map(v => v.id === vehicle.id ? vehicle : v));
  const deleteVehicle = (id: string) => setVehicles(prev => prev.filter(v => v.id !== id));

  // Checklist Actions
  const addChecklist = (checklist: DailyChecklist) => {
      setChecklists(prev => [checklist, ...prev]);
      // Atualiza a KM do veículo automaticamente quando um checklist é feito
      setVehicles(prev => prev.map(v => {
          if (v.id === checklist.vehicleId) {
              return { ...v, currentKm: Math.max(v.currentKm, checklist.odometer) };
          }
          return v;
      }));
  };

  // Financial Actions
  const addTransaction = (transaction: FinancialTransaction) => setTransactions(prev => [transaction, ...prev]);
  const updateTransaction = (transaction: FinancialTransaction) => setTransactions(prev => prev.map(t => t.id === transaction.id ? transaction : t));
  const deleteTransaction = (id: string) => setTransactions(prev => prev.filter(t => t.id !== id));
  
  // Supplier Actions
  const addSupplier = (supplier: Supplier) => setSuppliers(prev => [supplier, ...prev]);
  const updateSupplier = (supplier: Supplier) => setSuppliers(prev => prev.map(s => s.id === supplier.id ? supplier : s));
  const deleteSupplier = (id: string) => setSuppliers(prev => prev.filter(s => s.id !== id));

  // Budget Actions
  const addBudget = (budget: Budget) => setBudgets(prev => [budget, ...prev]);
  const updateBudget = (budget: Budget) => setBudgets(prev => prev.map(b => b.id === budget.id ? budget : b));
  const deleteBudget = (id: string) => setBudgets(prev => prev.filter(b => b.id !== id));
  
  // AUTOMAÇÃO: Aprovar Orçamento -> Criar OS
  const approveBudget = (id: string) => {
      setBudgets(prev => {
          const budget = prev.find(b => b.id === id);
          if (budget && budget.status !== 'approved') {
              // Create new OS
              const newOrder: ServiceOrder = {
                  id: Math.random().toString(36).substr(2, 9),
                  osNumber: `${new Date().getFullYear()}-${orders.length + 100}`,
                  client: budget.client,
                  technicianId: budget.technicianId,
                  type: ServiceType.INSTALLATION, // Default for budget approved
                  priority: OSPriority.NORMAL,
                  status: OSStatus.PENDING,
                  date: new Date().toISOString(),
                  value: budget.totalValue,
                  description: `Origem: Orçamento Aprovado. \n${budget.description}`,
                  attachments: budget.attachments,
                  usedParts: [], // Será preenchido na execução
                  // Poderiamos converter os itens do orçamento em laborItems e usedParts aqui
                  // mas requer lógica complexa de de-para. Por ora, vem vazio.
                  laborItems: [], 
                  originBudgetId: budget.id
              };
              // Add OS directly
              setOrders(currOrders => [newOrder, ...currOrders]);
              
              // Return updated budget
              return prev.map(b => b.id === id ? { ...b, status: 'approved' } : b);
          }
          return prev;
      });
  };

  return (
    <DataContext.Provider value={{
      orders, clients, technicians, products, settings, currentUser, vehicles, checklists, transactions, suppliers, budgets, websiteData, posts,
      addOrder, updateOrder, deleteOrder, reorderOrders,
      addClient, updateClient, deleteClient,
      addTechnician, updateTechnician, deleteTechnician,
      updateSettings, updateCurrentUser, updateWebsiteData,
      addProduct, updateProduct, deleteProduct,
      transferStockToTechnician, removeStockFromTechnician, returnStockFromTechnicianToWarehouse,
      addVehicle, updateVehicle, deleteVehicle, addChecklist,
      addTransaction, updateTransaction, deleteTransaction,
      addSupplier, updateSupplier, deleteSupplier,
      addBudget, updateBudget, deleteBudget, approveBudget,
      addPost, updatePost, deletePost
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};