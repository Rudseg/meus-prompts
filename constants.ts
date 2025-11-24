import { OSStatus, ServiceType, UserRole, User, ServiceOrder, OSPriority, Product, Vehicle, FinancialTransaction, Supplier, Budget } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Câmera Bullet IP 2MP',
    sku: 'CAM-IP-001',
    category: 'Câmeras',
    price: 250.00,
    costPrice: 150.00,
    totalQuantity: 50,
    unit: 'un',
    photoUrl: 'https://images.unsplash.com/photo-1557862921-37829c790f19?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'p2',
    name: 'Cabo Coaxial 4mm',
    sku: 'CAB-CX-002',
    category: 'Cabeamento',
    price: 2.50,
    costPrice: 1.20,
    totalQuantity: 500,
    unit: 'mt',
    photoUrl: 'https://images.unsplash.com/photo-1555617766-c9480497d537?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'p3',
    name: 'Conector BNC Mola',
    sku: 'CON-BNC-003',
    category: 'Conectores',
    price: 5.00,
    costPrice: 1.50,
    totalQuantity: 200,
    unit: 'un',
    photoUrl: 'https://images.unsplash.com/photo-1563770095-39d468f95a39?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'p4',
    name: 'Sensor Magnético s/ Fio',
    sku: 'SEN-MAG-004',
    category: 'Sensores',
    price: 45.00,
    costPrice: 25.00,
    totalQuantity: 30,
    unit: 'un'
  },
  {
    id: 'p5',
    name: 'Central de Alarme 4 Setores',
    sku: 'CEN-ALM-005',
    category: 'Centrais',
    price: 380.00,
    costPrice: 220.00,
    totalQuantity: 10,
    unit: 'un',
    photoUrl: 'https://images.unsplash.com/photo-1558002038-10915571e910?auto=format&fit=crop&q=80&w=200'
  }
];

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Roberto Almeida',
  email: 'admin@rudseg.com',
  role: UserRole.ADMIN,
  avatarUrl: 'https://picsum.photos/200/200?random=1',
  phone: '(11) 99999-8888'
};

// Usuário Cliente Mock para testes
export const MOCK_CLIENT_USER: User = {
    id: 'c1', // Mesmo ID do cliente c1
    name: 'Empresa Tech Solutions',
    email: 'cliente@tech.com',
    role: UserRole.CLIENT,
    avatarUrl: 'https://ui-avatars.com/api/?name=Tech+Solutions&background=0D8ABC&color=fff',
    phone: '(11) 3333-4444'
};

export const TECHNICIANS: User[] = [
  {
    id: 't1',
    name: 'Carlos Silva',
    email: 'carlos@rudseg.com',
    role: UserRole.TECHNICIAN,
    avatarUrl: 'https://picsum.photos/200/200?random=2',
    phone: '(11) 98888-7777',
    vehicleInventory: [
      { productId: 'p1', quantity: 2 }, // 2 Câmeras no carro
      { productId: 'p3', quantity: 20 }, // 20 Conectores no carro
    ],
    commissionConfig: {
        serviceCommissionRate: 30, // 30% na mão de obra
        productCommissionRate: 5,  // 5% nos produtos
        goals: [
            { id: 'g1', targetAmount: 5000, bonusType: 'percentage_plus', bonusValue: 2 }, // +2% se bater 5k
            { id: 'g2', targetAmount: 10000, bonusType: 'fixed_bonus', bonusValue: 500 } // +R$500 se bater 10k
        ]
    }
  },
  {
    id: 't2',
    name: 'Marcos Oliveira',
    email: 'marcos@rudseg.com',
    role: UserRole.TECHNICIAN,
    avatarUrl: 'https://picsum.photos/200/200?random=3',
    phone: '(11) 97777-6666',
    vehicleInventory: [
        { productId: 'p2', quantity: 100 }, // 100m de cabo
    ],
    commissionConfig: {
        serviceCommissionRate: 25,
        productCommissionRate: 5,
        goals: []
    }
  }
];

export const MOCK_SUPPLIERS: Supplier[] = [
    {
        id: 's1',
        name: 'Distribuidora SegTotal',
        tradeName: 'SegTotal',
        cnpj: '12.345.678/0001-90',
        email: 'vendas@segtotal.com.br',
        phone: '(11) 4002-8922',
        category: 'Equipamentos',
        address: 'Rua Santa Ifigênia, 300 - SP'
    },
    {
        id: 's2',
        name: 'Enel Distribuição SP',
        tradeName: 'Enel',
        cnpj: '00.000.000/0001-00',
        category: 'Utilidades',
        phone: '0800 7272 120'
    },
    {
        id: 's3',
        name: 'Auto Posto Esquina',
        tradeName: 'Posto Shell',
        category: 'Combustível',
        phone: '(11) 5555-1234'
    }
];

export const VEHICLES_MOCK: Vehicle[] = [
    {
        id: 'v1',
        model: 'Fiat Fiorino 1.4',
        plate: 'ABC-1234',
        year: '2022',
        current_km: 45200,
        fuel_price: 5.89,
        status: 'active',
        technician_id: 't1',
        photo_url: 'https://images.unsplash.com/photo-1626848261394-0260b9432f83?auto=format&fit=crop&q=80&w=300',
        last_lat: -23.5630, 
        last_lng: -46.6560 
    },
    {
        id: 'v2',
        model: 'Renault Kangoo',
        plate: 'XYZ-9876',
        year: '2021',
        current_km: 68150,
        fuel_price: 5.89,
        status: 'active',
        technician_id: 't2',
        photo_url: 'https://images.unsplash.com/photo-1533558701576-23c65e0272fb?auto=format&fit=crop&q=80&w=300',
        last_lat: -23.5510,
        last_lng: -46.6340
    }
];

export const MOCK_ORDERS: ServiceOrder[] = [
  {
    id: 'os1',
    osNumber: '2024-001',
    client: {
      id: 'c1',
      name: 'Empresa Tech Solutions',
      phone: '(11) 3333-4444',
      address: 'Av. Paulista, 1000, São Paulo - SP',
      lat: -23.561684,
      lng: -46.655981
    },
    technicianId: 't1',
    type: ServiceType.MAINTENANCE,
    priority: OSPriority.NORMAL,
    status: OSStatus.IN_PROGRESS,
    date: new Date().toISOString(),
    value: 450.00,
    description: 'Manutenção preventiva no sistema de câmeras CFTV.',
    attachments: [],
    usedParts: [
        { productId: 'p3', quantity: 2 } // Usou 2 conectores
    ],
    laborItems: [
        { id: 'l1', description: 'Visita Técnica', value: 150.00 },
        { id: 'l2', description: 'Reconfiguração DVR', value: 100.00 }
    ]
  },
  {
    id: 'os2',
    osNumber: '2024-002',
    client: {
      id: 'c2',
      name: 'Condomínio Jardins',
      phone: '(11) 3333-5555',
      address: 'Rua Augusta, 500, São Paulo - SP',
      lat: -23.550520,
      lng: -46.633308
    },
    technicianId: 't2',
    type: ServiceType.INSTALLATION,
    priority: OSPriority.HIGH,
    status: OSStatus.PENDING,
    date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    value: 1200.00,
    description: 'Instalação de cerca elétrica no perímetro.',
    attachments: [],
    laborItems: [
        { id: 'l1', description: 'Instalação Completa', value: 800.00 }
    ]
  },
  {
    id: 'os3',
    osNumber: '2024-003',
    client: {
      id: 'c3',
      name: 'Padaria Central',
      phone: '(11) 3333-6666',
      address: 'Rua da Consolação, 1200, São Paulo - SP',
      lat: -23.5489,
      lng: -46.6388
    },
    technicianId: null,
    type: ServiceType.EMERGENCY,
    priority: OSPriority.URGENT,
    status: OSStatus.NEXT,
    date: new Date().toISOString(),
    value: 350.00,
    description: 'Alarme disparando sem motivo aparente.',
    attachments: [],
    laborItems: [
        { id: 'l1', description: 'Atendimento Emergencial', value: 350.00 }
    ]
  }
];

export const STATUS_COLORS: Record<OSStatus, string> = {
  [OSStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [OSStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 border-blue-200',
  [OSStatus.FINISHED]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  [OSStatus.RESCHEDULED]: 'bg-orange-100 text-orange-800 border-orange-200',
  [OSStatus.NEXT]: 'bg-purple-100 text-purple-800 border-purple-200',
  [OSStatus.CANCELLED]: 'bg-gray-100 text-gray-800 border-gray-200',
};

export const PRIORITY_COLORS: Record<OSPriority, string> = {
  [OSPriority.LOW]: 'bg-gray-100 text-gray-600 border-gray-200',
  [OSPriority.NORMAL]: 'bg-blue-50 text-blue-600 border-blue-200',
  [OSPriority.HIGH]: 'bg-orange-50 text-orange-700 border-orange-200',
  [OSPriority.URGENT]: 'bg-red-50 text-red-700 border-red-200',
};

export const MAP_PIN_COLORS: Record<OSStatus, string> = {
  [OSStatus.PENDING]: '#fbbf24',
  [OSStatus.IN_PROGRESS]: '#3b82f6',
  [OSStatus.FINISHED]: '#10b981',
  [OSStatus.RESCHEDULED]: '#f97316',
  [OSStatus.NEXT]: '#a855f7',
  [OSStatus.CANCELLED]: '#6b7280',
};

// --- DADOS MOCK FINANCEIROS ---

const today = new Date();
const formatData = (d: Date) => d.toISOString().split('T')[0];

export const MOCK_TRANSACTIONS: FinancialTransaction[] = [
    // DESPESAS
    {
        id: 't1',
        description: 'Conta de Energia (Enel)',
        amount: 350.50,
        type: 'expense',
        category: 'Despesas Fixas',
        status: 'pending',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth(), 25)),
        paymentMethod: 'boleto',
        entityType: 'supplier',
        entityId: 's2'
    },
    {
        id: 't2',
        description: 'Combustível - Frota',
        amount: 850.00,
        type: 'expense',
        category: 'Combustível',
        status: 'paid',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth(), 5)),
        paymentDate: formatData(new Date(today.getFullYear(), today.getMonth(), 5)),
        paymentMethod: 'credit_card',
        entityType: 'supplier',
        entityId: 's3'
    },
    {
        id: 't3',
        description: 'Compra de Cabos e Conectores',
        amount: 1200.00,
        type: 'expense',
        category: 'Fornecedores (CMV)',
        status: 'paid',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth(), 10)),
        paymentDate: formatData(new Date(today.getFullYear(), today.getMonth(), 10)),
        paymentMethod: 'transfer',
        entityType: 'supplier',
        entityId: 's1'
    },
    {
        id: 't4',
        description: 'Folha de Pagamento - Carlos',
        amount: 4500.00,
        type: 'expense',
        category: 'Salários',
        status: 'pending',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth() + 1, 5)),
        paymentMethod: 'transfer',
        entityType: 'technician',
        entityId: 't1'
    },
    // RECEITAS
    {
        id: 't5',
        description: 'Manutenção Mensal - Cond. Jardins',
        amount: 1500.00,
        type: 'income',
        category: 'Contratos Mensais',
        status: 'paid',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth(), 1)),
        paymentDate: formatData(new Date(today.getFullYear(), today.getMonth(), 2)),
        entityId: 'c2',
        entityType: 'client',
        paymentMethod: 'boleto'
    },
    {
        id: 't6',
        description: 'Instalação Câmeras - Padaria Central',
        amount: 2800.00,
        type: 'income',
        category: 'Serviços Avulsos',
        status: 'pending',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth(), 20)),
        entityId: 'c3',
        entityType: 'client',
        paymentMethod: 'pix'
    },
    {
        id: 't7',
        description: 'OS #2024-001 - Empresa Tech',
        amount: 450.00,
        type: 'income',
        category: 'Serviços Avulsos',
        status: 'overdue',
        dueDate: formatData(new Date(today.getFullYear(), today.getMonth(), 10)),
        entityId: 'c1',
        entityType: 'client',
        paymentMethod: 'boleto'
    }
];

export const MOCK_BUDGETS: Budget[] = [
    {
        id: 'b1',
        client: MOCK_ORDERS[0].client,
        technicianId: 't1',
        date: new Date().toISOString(),
        validUntil: new Date(Date.now() + 7 * 86400000).toISOString(),
        status: 'sent',
        description: 'Orçamento para troca de DVR e cabeamento.',
        totalValue: 850.00,
        attachments: [],
        items: [
            { quantity: 1, unitPrice: 400, productId: 'dvr1', customName: 'DVR 4 Canais (Estoque)' },
            { quantity: 1, unitPrice: 450, customName: 'Mão de Obra e Instalação' }
        ]
    }
];