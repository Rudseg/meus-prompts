import React, { createContext, useContext, useState, useEffect } from 'react';
import { Client, ServiceOrder, User, AppSettings, UserRole, Product, StockItem, Vehicle, DailyChecklist, FinancialTransaction, Supplier, Budget, OSStatus, ServiceType, OSPriority, WebsiteData, BlogPost, ChatMessage } from '../types';
import { MOCK_ORDERS, TECHNICIANS, CURRENT_USER, VEHICLES_MOCK } from '../constants';
import { useAuth } from './AuthContext';
import { supabase } from '../src/integrations/supabase/client';
import toast from 'react-hot-toast';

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
  currentUser: User | null;
  websiteData: WebsiteData;
  posts: BlogPost[];
  loadingVehicles: boolean;
  loadingProducts: boolean;
  loadingClients: boolean;
  loadingOrders: boolean;
  loadingBudgets: boolean;
  loadingSuppliers: boolean;
  loadingPosts: boolean;
  
  addOrder: (order: Partial<ServiceOrder>) => Promise<ServiceOrder | null>;
  updateOrder: (order: ServiceOrder) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  reorderOrders: (newOrders: ServiceOrder[]) => void;
  
  addClient: (client: Partial<Client>) => Promise<Client | null>;
  updateClient: (client: Client) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  
  addTechnician: (tech: User) => void;
  updateTechnician: (tech: User) => void;
  deleteTechnician: (id: string) => void;
  
  updateSettings: (settings: AppSettings) => void;
  updateWebsiteData: (data: WebsiteData) => Promise<void>;
  
  // Funções de Estoque
  addProduct: (product: Partial<Product>) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  transferStockToTechnician: (technicianId: string, productId: string, quantity: number) => Promise<void>;
  removeStockFromTechnician: (technicianId: string, productId: string, quantity: number) => void;
  returnStockFromTechnicianToWarehouse: (technicianId: string, productId: string, quantity: number) => Promise<void>;

  // Funções de Veículos
  addVehicle: (vehicle: Partial<Vehicle>) => Promise<void>;
  updateVehicle: (vehicle: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  addChecklist: (checklist: DailyChecklist) => Promise<boolean>;

  // Funções Financeiras
  addTransaction: (transaction: Partial<FinancialTransaction>) => Promise<void>;
  updateTransaction: (transaction: FinancialTransaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  
  // Funções de Fornecedores
  addSupplier: (supplier: Partial<Supplier>) => Promise<void>;
  updateSupplier: (supplier: Supplier) => Promise<void>;
  deleteSupplier: (id: string) => Promise<void>;

  // Funções de Orçamentos
  addBudget: (budget: Partial<Budget>) => Promise<void>;
  updateBudget: (budget: Budget) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  approveBudget: (id: string) => Promise<ServiceOrder | null>;

  // Funções de Blog
  addPost: (post: Partial<BlogPost>) => Promise<void>;
  updatePost: (post: BlogPost) => Promise<void>;
  deletePost: (id: string) => Promise<void>;

  // Função de Perfil
  updateCurrentUser: (user: Partial<User>) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Helper to convert base64 data URL to a File object
function dataURLtoFile(dataurl: string, filename: string): File {
    const arr = dataurl.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
        throw new Error('Invalid data URL');
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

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
    },
    plans: [
        {
            id: '1',
            name: "Residencial Básico",
            price: "99,90",
            features: ["Monitoramento de Alarme 24h", "Aplicativo Mobile", "Relatório Mensal", "Suporte Telefônico"],
            recommended: false
        },
        {
            id: '2',
            name: "Residencial Premium",
            price: "149,90",
            features: ["Tudo do Básico", "Acesso às Câmeras", "Ronda Virtual", "Manutenção Inclusa", "Botão de Pânico"],
            recommended: true
        },
        {
            id: '3',
            name: "Comercial Avançado",
            price: "299,90",
            features: ["Monitoramento Avançado", "Controle de Acesso", "Gravação em Nuvem", "Relatórios Gerenciais", "Gestor de Conta Dedicado"],
            recommended: false
        }
    ]
};

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user: authUser } = useAuth();
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [checklists, setChecklists] = useState<DailyChecklist[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [websiteData, setWebsiteData] = useState<WebsiteData>(DEFAULT_WEBSITE_DATA);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    companyName: 'Rudseg Serviços',
    companyLogo: '',
    primaryColor: '#10b981',
    googleMapsKey: '',
    pixKey: '',
    googleDriveFolderId: '',
    googleDriveToken: '',
    incomeCategories: [
      'Serviços Avulsos',
      'Contratos Mensais',
      'Venda de Produtos'
    ],
    expenseCategories: [
      'Despesas Fixas (Luz, Água)',
      'Combustível',
      'Fornecedores (CMV)',
      'Salários',
      'Manutenção',
      'Impostos'
    ]
  });
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingBudgets, setLoadingBudgets] = useState(true);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data, error } = await supabase.from('service_orders').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching service orders:', error);
    } else {
      const formattedOrders = data.map(o => ({
        ...o,
        osNumber: o.os_number,
        technicianId: o.technician_id,
        usedParts: o.used_parts,
        laborItems: o.labor_items,
      })) as ServiceOrder[];
      setOrders(formattedOrders);
    }
    setLoadingOrders(false);
  };

  const fetchVehicles = async () => {
    const { data, error } = await supabase.from('vehicles').select('*');
    if (error) console.error('Error fetching vehicles:', error);
    else setVehicles(data as Vehicle[]);
  };

  const fetchChecklists = async () => {
    const { data, error } = await supabase
        .from('daily_checklists')
        .select('*')
        .order('date', { ascending: false });
    if (error) console.error('Error fetching checklists:', error);
    else setChecklists(data as DailyChecklist[]);
  };

  const fetchUsers = async () => {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {
      console.error('Error fetching users:', error);
    } else {
      const formattedUsers: User[] = data.map(profile => ({
        id: profile.id,
        name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim(),
        phone: profile.phone || '',
        role: profile.role as UserRole,
        avatarUrl: profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.first_name}+${profile.last_name}`,
        is_approved: profile.is_approved,
        commissionConfig: profile.commissionConfig,
        vehicleInventory: profile.vehicle_inventory || [],
      }));
      const allTechniciansAndAdmins = formattedUsers.filter(
        u => u.role === UserRole.TECHNICIAN || u.role === UserRole.ADMIN
      );
      setTechnicians(allTechniciansAndAdmins);
    }
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    const { data, error } = await supabase.from('products').select('*');
    if (error) {
      console.error('Error fetching products:', error);
      alert(`Erro ao carregar produtos: ${error.message}`);
    } else {
      const formattedProducts = data.map(p => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        category: p.category,
        price: p.price,
        costPrice: p.cost_price,
        totalQuantity: p.total_quantity,
        unit: p.unit,
        photoUrl: p.photo_url,
        supplierId: p.supplier_id,
      }));
      setProducts(formattedProducts as Product[]);
    }
    setLoadingProducts(false);
  };

  const fetchClients = async () => {
    setLoadingClients(true);
    const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching clients:', error);
      alert(`Erro ao carregar clientes: ${error.message}`);
    } else {
      const formattedClients = data.map(client => ({
        ...client,
        photoUrl: client.photo_url,
      }));
      setClients(formattedClients as Client[]);
    }
    setLoadingClients(false);
  };

  const fetchBudgets = async () => {
    setLoadingBudgets(true);
    const { data, error } = await supabase.from('budgets').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching budgets:', error);
    } else {
      const formattedData = data.map(b => ({
        ...b,
        technicianId: b.technician_id,
        validUntil: b.valid_until,
        totalValue: b.total_value,
      })) as Budget[];
      setBudgets(formattedData);
    }
    setLoadingBudgets(false);
  };

  const fetchSuppliers = async () => {
    setLoadingSuppliers(true);
    const { data, error } = await supabase.from('suppliers').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching suppliers:', error);
    } else {
      const formattedData = data.map(s => ({
        ...s,
        tradeName: s.trade_name,
      })) as Supplier[];
      setSuppliers(formattedData);
    }
    setLoadingSuppliers(false);
  };

  const fetchTransactions = async () => {
    const { data, error } = await supabase.from('financial_transactions').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching transactions:', error);
    } else {
      const formattedData = data.map(t => ({
        ...t,
        dueDate: t.due_date,
        paymentDate: t.payment_date,
        entityType: t.entity_type,
        entityId: t.entity_id,
        paymentMethod: t.payment_method,
        originOsId: t.origin_os_id,
      })) as FinancialTransaction[];
      setTransactions(formattedData);
    }
  };

  const fetchPosts = async () => {
    setLoadingPosts(true);
    const { data, error } = await supabase.from('blog_posts').select('*').order('date', { ascending: false });
    if (error) {
      console.error('Error fetching posts:', error);
      toast.error('Erro ao carregar posts do blog.');
    } else {
      const formattedPosts = data.map(p => ({
        ...p,
        imageUrl: p.image_url,
      })) as BlogPost[];
      setPosts(formattedPosts);
    }
    setLoadingPosts(false);
  };

  const fetchWebsiteData = async () => {
    // Assuming one row of data for the whole website, linked to the admin user
    const { data, error } = await supabase.from('website_data').select('data').limit(1).single();
    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
      console.error('Error fetching website data:', error);
      toast.error('Erro ao carregar dados do site.');
    } else if (data) {
      setWebsiteData(data.data);
    } else {
      // No data found, use default
      setWebsiteData(DEFAULT_WEBSITE_DATA);
    }
  };

  // Fetch public data on initial load
  useEffect(() => {
    fetchPosts();
    fetchWebsiteData();
  }, []);

  // Fetch private data when user logs in
  useEffect(() => {
    if (authUser) {
      setLoadingVehicles(true);
      setLoadingProducts(true);
      setLoadingClients(true);
      setLoadingSuppliers(true);
      Promise.all([
        fetchOrders(), 
        fetchVehicles(), 
        fetchChecklists(), 
        fetchUsers(), 
        fetchProducts(), 
        fetchClients(), 
        fetchBudgets(), 
        fetchSuppliers(), 
        fetchTransactions()
      ]).then(() => {
        setLoadingVehicles(false);
      });
    }
  }, [authUser]);

  // Helper para calcular comissão
  const calculateCommission = (order: ServiceOrder, tech: User): number => {
      if (!tech.commissionConfig) return 0;
      
      let productsValue = 0;
      if (order.usedParts) {
          order.usedParts.forEach(part => {
              const prod = products.find(p => p.id === part.productId);
              if (prod) {
                  productsValue += prod.price * part.quantity;
              }
          });
      }
      
      let serviceValue = 0;
      if (order.laborItems && order.laborItems.length > 0) {
          serviceValue = order.laborItems.reduce((acc, item) => acc + item.value, 0);
      } else {
          serviceValue = Math.max(0, order.value - productsValue);
      }
      
      let serviceRate = tech.commissionConfig.serviceCommissionRate || 0;
      let productRate = tech.commissionConfig.productCommissionRate || 0;

      const currentMonth = new Date().getMonth();
      const techOrdersThisMonth = orders.filter(o => 
          o.technicianId === tech.id && 
          o.status === OSStatus.FINISHED && 
          new Date(o.date).getMonth() === currentMonth
      );
      
      const totalRevenue = techOrdersThisMonth.reduce((acc, curr) => acc + curr.value, 0) + order.value;

      let bonus = 0;
      const goals = [...(tech.commissionConfig.goals || [])].sort((a, b) => a.targetAmount - b.targetAmount);
      
      for (const goal of goals) {
          if (totalRevenue >= goal.targetAmount) {
              if (goal.bonusType === 'percentage_plus') {
                  serviceRate += goal.bonusValue;
              } else {
                  bonus += 0; 
              }
          }
      }

      const commService = serviceValue * (serviceRate / 100);
      const commProduct = productsValue * (productRate / 100);

      return commService + commProduct + bonus;
  };

  // Actions
  const addOrder = async (order: Partial<ServiceOrder>): Promise<ServiceOrder | null> => {
    if (!authUser) return null;
    const dataToInsert = {
      user_id: authUser.id,
      os_number: order.osNumber,
      client: order.client,
      technician_id: order.technicianId,
      type: order.type,
      priority: order.priority,
      status: order.status,
      date: order.date,
      value: order.value,
      description: order.description,
      attachments: order.attachments,
      used_parts: order.usedParts,
      labor_items: order.laborItems,
    };
    const { data, error } = await supabase.from('service_orders').insert([dataToInsert]).select().single();
    if (error) {
      console.error('Error adding service order:', error);
      alert(`Erro ao adicionar OS: ${error.message}`);
      return null;
    } else if (data) {
      const newFormattedOrder = {
        ...data,
        osNumber: data.os_number,
        technicianId: data.technician_id,
        usedParts: data.used_parts,
        laborItems: data.labor_items,
      } as ServiceOrder;
      setOrders(prevOrders => [newFormattedOrder, ...prevOrders]);
      return newFormattedOrder;
    }
    return null;
  };
  
  const updateOrder = async (order: ServiceOrder) => {
    const dataToUpdate = {
      os_number: order.osNumber,
      client: order.client,
      technician_id: order.technicianId,
      type: order.type,
      priority: order.priority,
      status: order.status,
      date: order.date,
      value: order.value,
      description: order.description,
      attachments: order.attachments,
      used_parts: order.usedParts,
      labor_items: order.laborItems,
      finalization: order.finalization,
      waitingClientValidation: order.waitingClientValidation,
    };
    const { data, error } = await supabase.from('service_orders').update(dataToUpdate).eq('id', order.id).select().single();
    if (error) {
      console.error('Error updating service order:', error);
      alert(`Erro ao atualizar OS: ${error.message}`);
    } else if (data) {
      const updatedFormattedOrder = {
        ...data,
        osNumber: data.os_number,
        technicianId: data.technician_id,
        usedParts: data.used_parts,
        laborItems: data.labor_items,
      } as ServiceOrder;
      setOrders(prevOrders => prevOrders.map(o => o.id === order.id ? updatedFormattedOrder : o));
    }
  };

  const deleteOrder = async (id: string) => {
    const { error } = await supabase.from('service_orders').delete().eq('id', id);
    if (error) {
      console.error('Error deleting service order:', error);
      alert(`Erro ao deletar OS: ${error.message}`);
    } else {
      setOrders(prevOrders => prevOrders.filter(o => o.id !== id));
    }
  };
  const reorderOrders = (newOrders: ServiceOrder[]) => setOrders(newOrders);

  const addClient = async (client: Partial<Client>): Promise<Client | null> => {
    if (!authUser) return null;
    const { zipCode, street, number, neighborhood, city, state, photoUrl, ...clientData } = client;
    const dataToInsert = {
      ...clientData,
      user_id: authUser.id,
      photo_url: photoUrl
    };
    const { data, error } = await supabase.from('clients').insert([dataToInsert]).select().single();
    if (error) {
      console.error('Error adding client:', error);
      alert(`Erro ao adicionar cliente: ${error.message}`);
      return null;
    } else {
      await fetchClients();
      return data as Client;
    }
  };
  const updateClient = async (client: Client) => {
    const { id, zipCode, street, number, neighborhood, city, state, photoUrl, ...clientData } = client;
    const dataToUpdate = {
      ...clientData,
      photo_url: photoUrl
    };
    const { error } = await supabase.from('clients').update(dataToUpdate).eq('id', id);
    if (error) {
      console.error('Error updating client:', error);
      alert(`Erro ao atualizar cliente: ${error.message}`);
    } else {
      await fetchClients();
    }
  };
  const deleteClient = async (id: string) => {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) {
      console.error('Error deleting client:', error);
      alert(`Erro ao deletar cliente: ${error.message}`);
    } else {
      await fetchClients();
    }
  };

  const addTechnician = (tech: User) => setTechnicians(prev => [tech, ...prev]);
  const updateTechnician = (tech: User) => setTechnicians(prev => prev.map(t => t.id === tech.id ? tech : t));
  const deleteTechnician = (id: string) => setTechnicians(prev => prev.filter(t => t.id !== id));

  const updateSettings = (newSettings: AppSettings) => setSettings(newSettings);
  
  const updateWebsiteData = async (newData: WebsiteData) => {
    if (!authUser) {
      toast.error("Você precisa estar logado para salvar.");
      return;
    }
    // Find the existing record to get its ID for upsert
    const { data: existing, error: fetchError } = await supabase
      .from('website_data')
      .select('id')
      .limit(1)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') { // Ignore "no rows" error
      toast.error("Erro ao verificar dados do site.");
      console.error(fetchError);
      return;
    }

    const recordId = existing ? existing.id : undefined;

    const { error } = await supabase.from('website_data').upsert({
      id: recordId, // Use existing ID or let Supabase generate one
      user_id: authUser.id,
      data: newData,
    });

    if (error) {
      toast.error("Erro ao salvar os dados do site.");
      console.error(error);
    } else {
      setWebsiteData(newData);
      // No success toast here, it's handled in the component
    }
  };

  const addPost = async (post: Partial<BlogPost>) => {
    if (!authUser) return;
    let imageUrl = post.imageUrl || '';

    if (imageUrl && imageUrl.startsWith('data:image')) {
      const file = dataURLtoFile(imageUrl, `post-image-${Date.now()}.png`);
      const filePath = `public/${file.name}`;
      const { error: uploadError } = await supabase.storage.from('blog_images').upload(filePath, file);
      if (uploadError) {
        toast.error('Erro ao enviar imagem.');
        console.error(uploadError);
        return;
      }
      const { data: urlData } = supabase.storage.from('blog_images').getPublicUrl(filePath);
      imageUrl = urlData.publicUrl;
    }

    const { error } = await supabase.from('blog_posts').insert([{
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      image_url: imageUrl,
      author: post.author,
      date: post.date,
      category: post.category,
      user_id: authUser.id,
    }]);

    if (error) {
      toast.error('Erro ao criar post.');
      console.error(error);
    } else {
      toast.success('Post criado com sucesso!');
      await fetchPosts();
    }
  };

  const updatePost = async (post: BlogPost) => {
    let imageUrl = post.imageUrl || '';

    if (imageUrl && imageUrl.startsWith('data:image')) {
      const file = dataURLtoFile(imageUrl, `post-image-${Date.now()}.png`);
      const filePath = `public/${file.name}`;
      const { error: uploadError } = await supabase.storage.from('blog_images').upload(filePath, file, { upsert: true });
      if (uploadError) {
        toast.error('Erro ao enviar nova imagem.');
        console.error(uploadError);
        return;
      }
      const { data: urlData } = supabase.storage.from('blog_images').getPublicUrl(filePath);
      imageUrl = urlData.publicUrl;
    }

    const { error } = await supabase.from('blog_posts').update({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      image_url: imageUrl,
      author: post.author,
      date: post.date,
      category: post.category,
    }).eq('id', post.id);

    if (error) {
      toast.error('Erro ao atualizar post.');
      console.error(error);
    } else {
      toast.success('Post atualizado com sucesso!');
      await fetchPosts();
    }
  };

  const deletePost = async (id: string) => {
    const { error } = await supabase.from('blog_posts').delete().eq('id', id);
    if (error) {
      toast.error('Erro ao deletar post.');
      console.error(error);
    } else {
      toast.success('Post deletado com sucesso!');
      setPosts(prev => prev.filter(p => p.id !== id));
    }
  };

  const addProduct = async (product: Partial<Product>) => {
    if (!authUser) return;
    const productForDb = {
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price,
      cost_price: product.costPrice,
      total_quantity: product.totalQuantity,
      unit: product.unit,
      photo_url: product.photoUrl,
      supplier_id: product.supplierId,
      user_id: authUser.id
    };
    const { error } = await supabase.from('products').insert([productForDb]);
    if (error) {
      alert(`Erro ao adicionar produto: ${error.message}`);
    } else {
      await fetchProducts();
    }
  };

  const updateProduct = async (product: Product) => {
    const productForDb = {
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price,
      cost_price: product.costPrice,
      total_quantity: product.totalQuantity,
      unit: product.unit,
      photo_url: product.photoUrl,
      supplier_id: product.supplierId,
    };
    const { error } = await supabase.from('products').update(productForDb).eq('id', product.id);
    if (error) {
      alert(`Erro ao atualizar produto: ${error.message}`);
    } else {
      await fetchProducts();
    }
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert(`Erro ao deletar produto: ${error.message}`);
    } else {
      await fetchProducts();
    }
  };

  const transferStockToTechnician = async (technicianId: string, productId: string, quantity: number) => {
    const tech = technicians.find(t => t.id === technicianId);
    const product = products.find(p => p.id === productId);
    if (!tech || !product) return;

    // Optimistic UI update
    const newProductQuantity = product.totalQuantity - quantity;
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, totalQuantity: newProductQuantity } : p));

    const currentInventory = tech.vehicleInventory || [];
    const itemIndex = currentInventory.findIndex(i => i.productId === productId);
    let newInventory;
    if (itemIndex >= 0) {
        newInventory = [...currentInventory];
        newInventory[itemIndex].quantity += quantity;
    } else {
        newInventory = [...currentInventory, { productId, quantity }];
    }
    setTechnicians(prev => prev.map(t => t.id === technicianId ? { ...t, vehicleInventory: newInventory } : t));

    // Database update
    const { error: techError } = await supabase.from('profiles').update({ vehicle_inventory: newInventory }).eq('id', technicianId);
    const { error: productError } = await supabase.from('products').update({ total_quantity: newProductQuantity }).eq('id', productId);

    if (techError || productError) {
        alert('Erro ao sincronizar com o banco de dados. A página será recarregada.');
        await fetchUsers();
        await fetchProducts();
    }
  };

  const removeStockFromTechnician = (technicianId: string, productId: string, quantity: number) => {
    setTechnicians(prev => prev.map(tech => {
        if (tech.id === technicianId) {
            const currentInventory = tech.vehicleInventory || [];
            const newInventory = currentInventory.map(item => {
                if (item.productId === productId) {
                    return { ...item, quantity: item.quantity - quantity };
                }
                return item;
            }).filter(item => item.quantity > 0);
            
            return { ...tech, vehicleInventory: newInventory };
        }
        return tech;
    }));
  };

  const returnStockFromTechnicianToWarehouse = async (technicianId: string, productId: string, quantity: number) => {
    const tech = technicians.find(t => t.id === technicianId);
    const product = products.find(p => p.id === productId);
    if (!tech || !product) return;

    // Optimistic UI update
    const newProductQuantity = product.totalQuantity + quantity;
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, totalQuantity: newProductQuantity } : p));

    const currentInventory = tech.vehicleInventory || [];
    const newInventory = currentInventory
        .map(item => item.productId === productId ? { ...item, quantity: item.quantity - quantity } : item)
        .filter(item => item.quantity > 0);
    setTechnicians(prev => prev.map(t => t.id === technicianId ? { ...t, vehicleInventory: newInventory } : t));

    // Database update
    const { error: techError } = await supabase.from('profiles').update({ vehicle_inventory: newInventory }).eq('id', technicianId);
    const { error: productError } = await supabase.from('products').update({ total_quantity: newProductQuantity }).eq('id', productId);

    if (techError || productError) {
        alert('Erro ao sincronizar com o banco de dados. A página será recarregada.');
        await fetchUsers();
        await fetchProducts();
    }
  };

  const addVehicle = async (vehicle: Partial<Vehicle>) => {
    if (!authUser) {
      alert("Erro: Usuário não autenticado.");
      return;
    }
    const { error } = await supabase.from('vehicles').insert([{ ...vehicle, user_id: authUser.id }]);
    if (error) {
      console.error('Error adding vehicle:', error);
      alert(`Erro ao adicionar veículo: ${error.message}`);
    } else {
      await fetchVehicles();
      alert("Veículo adicionado com sucesso!");
    }
  };
  const updateVehicle = async (vehicle: Partial<Vehicle>) => {
    const { error } = await supabase.from('vehicles').update(vehicle).eq('id', vehicle.id);
    if (error) {
      console.error('Error updating vehicle:', error);
      alert(`Erro ao atualizar veículo: ${error.message}`);
    } else {
      await fetchVehicles();
      alert("Veículo atualizado com sucesso!");
    }
  };
  const deleteVehicle = async (id: string) => {
    const { error } = await supabase.from('vehicles').delete().eq('id', id);
    if (error) {
      console.error('Error deleting vehicle:', error);
      alert(`Erro ao deletar veículo: ${error.message}`);
    } else {
      await fetchVehicles();
      alert("Veículo removido com sucesso!");
    }
  };

  const addChecklist = async (checklist: DailyChecklist): Promise<boolean> => {
    if (!authUser) {
        alert("Erro: Usuário não autenticado.");
        return false;
    }

    // Step 1: Insert the new checklist
    const { error: checklistError } = await supabase
        .from('daily_checklists')
        .insert([{ ...checklist, user_id: authUser.id }]);

    if (checklistError) {
        console.error('Error adding checklist:', checklistError);
        alert(`Erro ao salvar o checklist: ${checklistError.message}`);
        return false;
    }

    // Step 2: Update the vehicle's KM
    const { error: vehicleError } = await supabase
        .from('vehicles')
        .update({ current_km: checklist.odometer })
        .eq('id', checklist.vehicle_id);

    if (vehicleError) {
        console.error('Error updating vehicle KM:', vehicleError);
        // Don't block success, just warn the user
        alert(`Checklist salvo, mas houve um erro ao atualizar o KM do veículo: ${vehicleError.message}`);
    }

    // Step 3: Re-fetch ALL data to ensure UI consistency. This is the most robust way.
    await fetchChecklists();
    await fetchVehicles(); // Also re-fetch vehicles to show updated KM

    return true;
};

  const addTransaction = async (transaction: Partial<FinancialTransaction>) => {
    if (!authUser) return;
    const { dueDate, paymentDate, entityType, entityId, paymentMethod, originOsId, ...rest } = transaction;
    const dataToInsert = {
      ...rest,
      user_id: authUser.id,
      due_date: dueDate,
      payment_date: paymentDate,
      entity_type: entityType,
      entity_id: entityId,
      payment_method: paymentMethod,
      origin_os_id: originOsId,
    };
    const { error } = await supabase.from('financial_transactions').insert([dataToInsert]);
    if (error) {
      console.error('Error adding transaction:', error);
      alert(`Erro ao adicionar transação: ${error.message}`);
    } else {
      await fetchTransactions();
    }
  };
  const updateTransaction = async (transaction: FinancialTransaction) => {
    const { id, dueDate, paymentDate, entityType, entityId, paymentMethod, originOsId, ...rest } = transaction;
    const dataToUpdate = {
      ...rest,
      due_date: dueDate,
      payment_date: paymentDate,
      entity_type: entityType,
      entity_id: entityId,
      payment_method: paymentMethod,
      origin_os_id: originOsId,
    };
    const { error } = await supabase.from('financial_transactions').update(dataToUpdate).eq('id', id);
    if (error) {
      console.error('Error updating transaction:', error);
      alert(`Erro ao atualizar transação: ${error.message}`);
    } else {
      await fetchTransactions();
    }
  };
  const deleteTransaction = async (id: string) => {
    const { error } = await supabase.from('financial_transactions').delete().eq('id', id);
    if (error) {
      console.error('Error deleting transaction:', error);
      alert(`Erro ao deletar transação: ${error.message}`);
    } else {
      await fetchTransactions();
    }
  };
  
  const addSupplier = async (supplier: Partial<Supplier>) => {
    if (!authUser) return;
    const { tradeName, ...rest } = supplier;
    const dataToInsert = { ...rest, trade_name: tradeName, user_id: authUser.id };
    const { error } = await supabase.from('suppliers').insert([dataToInsert]);
    if (error) {
      console.error('Error adding supplier:', error);
      alert(`Erro ao adicionar fornecedor: ${error.message}`);
    } else {
      await fetchSuppliers();
    }
  };
  const updateSupplier = async (supplier: Supplier) => {
    const { id, tradeName, ...rest } = supplier;
    const dataToUpdate = { ...rest, trade_name: tradeName };
    const { error } = await supabase.from('suppliers').update(dataToUpdate).eq('id', id);
    if (error) {
      console.error('Error updating supplier:', error);
      alert(`Erro ao atualizar fornecedor: ${error.message}`);
    } else {
      await fetchSuppliers();
    }
  };
  const deleteSupplier = async (id: string) => {
    const { error } = await supabase.from('suppliers').delete().eq('id', id);
    if (error) {
      console.error('Error deleting supplier:', error);
      alert(`Erro ao deletar fornecedor: ${error.message}`);
    } else {
      await fetchSuppliers();
    }
  };

  const addBudget = async (budget: Partial<Budget>) => {
    if (!authUser) return;
    const { id, technicianId, validUntil, totalValue, ...budgetData } = budget;
    const dataToInsert = {
      ...budgetData,
      user_id: authUser.id,
      technician_id: technicianId,
      valid_until: validUntil,
      total_value: totalValue,
    };
    const { data, error } = await supabase.from('budgets').insert([dataToInsert]).select().single();
    if (error) {
      console.error('Error adding budget:', error);
      alert(`Erro ao adicionar orçamento: ${error.message}`);
    } else if (data) {
      const formattedData = {
        ...data,
        technicianId: data.technician_id,
        validUntil: data.valid_until,
        totalValue: data.total_value,
      } as Budget;
      setBudgets(prev => [formattedData, ...prev]);
    }
  };

  const updateBudget = async (budget: Budget) => {
    const { id, technicianId, validUntil, totalValue, ...budgetData } = budget;
    const dataToUpdate = {
      ...budgetData,
      technician_id: technicianId,
      valid_until: validUntil,
      total_value: totalValue,
    };
    const { data, error } = await supabase.from('budgets').update(dataToUpdate).eq('id', id).select().single();
    if (error) {
      console.error('Error updating budget:', error);
      alert(`Erro ao atualizar orçamento: ${error.message}`);
    } else if (data) {
      const formattedData = {
        ...data,
        technicianId: data.technician_id,
        validUntil: data.valid_until,
        totalValue: data.total_value,
      } as Budget;
      setBudgets(prev => prev.map(b => b.id === id ? formattedData : b));
    }
  };

  const deleteBudget = async (id: string) => {
    const { error } = await supabase.from('budgets').delete().eq('id', id);
    if (error) {
      console.error('Error deleting budget:', error);
      alert(`Erro ao deletar orçamento: ${error.message}`);
    } else {
      setBudgets(prev => prev.filter(b => b.id !== id));
    }
  };
  
  const approveBudget = async (id: string): Promise<ServiceOrder | null> => {
    const budget = budgets.find(b => b.id === id);
    if (budget && budget.status !== 'approved') {
      const { data: updatedBudgetData, error: updateError } = await supabase
        .from('budgets')
        .update({ status: 'approved' })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        console.error('Error approving budget:', updateError);
        alert(`Erro ao aprovar orçamento: ${updateError.message}`);
        return null;
      }

      const newOrderData: Partial<ServiceOrder> = {
        osNumber: `${new Date().getFullYear()}-${orders.length + 100}`,
        client: budget.client,
        technicianId: budget.technicianId,
        type: ServiceType.INSTALLATION,
        priority: OSPriority.NORMAL,
        status: OSStatus.PENDING,
        date: new Date().toISOString(),
        value: budget.totalValue,
        description: `Origem: Orçamento Aprovado. \n${budget.description}`,
        attachments: budget.attachments,
        usedParts: [],
        laborItems: [], 
        originBudgetId: budget.id
      };
      
      const newOrder = await addOrder(newOrderData);

      const formattedData = {
        ...updatedBudgetData,
        technicianId: updatedBudgetData.technician_id,
        validUntil: updatedBudgetData.valid_until,
        totalValue: updatedBudgetData.total_value,
      } as Budget;
      setBudgets(prev => prev.map(b => b.id === id ? formattedData : b));
      return newOrder;
    }
    return null;
  };

  const updateCurrentUser = async (userToUpdate: Partial<User>) => {
    if (!authUser) return;

    const nameParts = userToUpdate.name?.split(' ') || [''];
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ');

    const { error } = await supabase
        .from('profiles')
        .update({
            first_name: firstName,
            last_name: lastName,
            phone: userToUpdate.phone,
            avatar_url: userToUpdate.avatarUrl
        })
        .eq('id', authUser.id);

    if (error) {
        console.error("Error updating user profile:", error);
        alert("Erro ao atualizar o perfil.");
    }
  };

  return (
    <DataContext.Provider value={{
      orders, clients, technicians, products, settings, currentUser: authUser, vehicles, checklists, transactions, suppliers, budgets, websiteData, posts, loadingVehicles, loadingProducts, loadingClients, loadingOrders, loadingBudgets, loadingSuppliers, loadingPosts,
      addOrder, updateOrder, deleteOrder, reorderOrders,
      addClient, updateClient, deleteClient,
      addTechnician, updateTechnician, deleteTechnician,
      updateSettings, updateWebsiteData,
      addProduct, updateProduct, deleteProduct,
      transferStockToTechnician, removeStockFromTechnician, returnStockFromTechnicianToWarehouse,
      addVehicle, updateVehicle, deleteVehicle, addChecklist,
      addTransaction, updateTransaction, deleteTransaction,
      addSupplier, updateSupplier, deleteSupplier,
      addBudget, updateBudget, deleteBudget, approveBudget,
      addPost, updatePost, deletePost,
      updateCurrentUser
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