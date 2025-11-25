export enum OSStatus {
  PENDING = 'Aguardando',
  IN_PROGRESS = 'Em Execução',
  FINISHED = 'Finalizada',
  RESCHEDULED = 'Reagendada',
  NEXT = 'Próxima',
  CANCELLED = 'Cancelada',
}

export enum ServiceType {
  INSTALLATION = 'Instalação',
  MAINTENANCE = 'Manutenção',
  REPAIR = 'Reparo',
  VISIT = 'Visita Técnica',
  EMERGENCY = 'Emergência',
}

export enum OSPriority {
  LOW = 'Baixa',
  NORMAL = 'Normal',
  HIGH = 'Alta',
  URGENT = 'Urgente',
}

export enum UserRole {
  ADMIN = 'Administrador',
  TECHNICIAN = 'technician',
  CLIENT = 'Cliente',
}

export interface Product {
  id: string;
  name: string;
  sku: string; // Código
  category: string;
  price: number; // Preço de venda/cobrança
  costPrice?: number; // Preço de custo
  totalQuantity: number; // Quantidade no Estoque Central (Galpão)
  minQuantity?: number; // Estoque mínimo para alerta
  unit: string; // un, mt, kg
  photoUrl?: string; // Foto do produto
  supplierId?: string;
}

export interface StockItem {
  productId: string;
  quantity: number;
}

export interface LaborItem {
  id: string;
  description: string;
  value: number;
}

export interface CommissionGoal {
  id: string;
  targetAmount: number; // Meta em R$ (Receita gerada)
  bonusType: 'percentage_plus' | 'fixed_bonus';
  bonusValue: number; // Ex: +5% ou +R$500
}

export interface CommissionConfig {
  serviceCommissionRate: number; // % sobre Mão de Obra (0-100)
  productCommissionRate: number; // % sobre Produtos (0-100)
  goals: CommissionGoal[];
}

export interface User {
  id: string;
  name: string;
  email?: string;
  role: UserRole;
  avatarUrl: string;
  phone: string;
  active?: boolean;
  password?: string;
  vehicleInventory?: StockItem[]; // Estoque dentro do carro do técnico
  is_approved: boolean; // Status de aprovação
  
  // Configurações de Comissão
  commissionConfig?: CommissionConfig;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone: string;
  photoUrl?: string;
  // Endereço Estruturado (para UI)
  zipCode?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  address: string;
  
  lat: number;
  lng: number;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  tradeName?: string; // Nome Fantasia
  cnpj?: string;
  email?: string;
  phone: string;
  category: string; // Ex: Peças, Serviços, Utilidades
  address?: string;
  website?: string;
  notes?: string;
}

export interface OSFinalizationData {
  finishedAt: string;
  finalDescription: string;
  checklistItems: { label: string; checked: boolean }[];
  servicePhotos: string[]; // Fotos obrigatórias do serviço
  clientSignatureUrl?: string; // Assinatura digital (Opcional se enviado para cliente)
  clientPhotoUrl?: string; // Foto do rosto do cliente (Opcional se enviado para cliente)
  clientValidated?: boolean; // Se o cliente validou pelo app dele
  clientRating?: number; // Avaliação do cliente (1-5)
}

export interface ServiceOrder {
  id: string;
  osNumber: string;
  client: Client;
  technicianId: string | null;
  type: ServiceType;
  priority: OSPriority;
  status: OSStatus;
  date: string; // ISO String
  
  // Valores Financeiros
  value: number; // Valor TOTAL (Serviço + Peças)
  laborItems?: LaborItem[]; // Lista de serviços executados (Mão de Obra)
  
  description: string;
  attachments: string[]; // URLs iniciais (problema)
  usedParts?: StockItem[]; // Peças consumidas nesta OS
  originBudgetId?: string; // Se veio de um orçamento
  
  // Dados de Finalização
  finalization?: OSFinalizationData;
  waitingClientValidation?: boolean; // Flag para indicar que o técnico enviou para o cliente
}

// --- ORÇAMENTOS ---

export type BudgetStatus = 'draft' | 'sent' | 'approved' | 'rejected';

export interface BudgetItem {
  productId?: string; // Se for produto do estoque
  customName?: string; // Se for serviço ou item avulso
  quantity: number;
  unitPrice: number;
}

export interface Budget {
  id: string;
  client: Client;
  technicianId: string | null;
  date: string;
  validUntil: string;
  status: BudgetStatus;
  description: string;
  items: BudgetItem[];
  totalValue: number;
  attachments: string[]; // Fotos do local/orçamento
  notes?: string;
}

export interface ChatMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: 'text' | 'image' | 'file';
  attachment_url?: string;
  created_at: string;
  is_read: boolean;
}

export interface AppSettings {
  companyName: string;
  companyLogo: string;
  primaryColor: string;
  googleMapsKey: string;
  pixKey: string;
  // Google Drive Integration
  googleDriveFolderId: string;
  googleDriveToken: string;
  incomeCategories: string[];
  expenseCategories: string[];
}

// --- TIPOS PARA FROTA ---

export interface Vehicle {
  id: string;
  model: string;
  plate: string;
  year: string;
  photo_url?: string;
  current_km: number;
  fuel_price: number; // Valor médio do litro
  technician_id?: string; // Vinculado a um técnico
  status: 'active' | 'maintenance' | 'inactive';
  last_lat?: number; // Localização simulada
  last_lng?: number; // Localização simulada
}

export interface ChecklistItem {
  name: string;
  status: 'ok' | 'issue' | 'unchecked';
  photoUrl?: string;
  notes?: string;
}

export interface DailyChecklist {
  id?: string;
  vehicle_id: string;
  technician_id: string;
  date: string; // ISO String
  odometer: number;
  items: ChecklistItem[];
  created_at?: string;
}

// --- NOVOS TIPOS PARA FINANCEIRO ---

export type TransactionType = 'income' | 'expense';
export type TransactionStatus = 'pending' | 'paid' | 'overdue';
export type PaymentMethod = 'boleto' | 'pix' | 'credit_card' | 'cash' | 'transfer';
export type EntityType = 'client' | 'supplier' | 'technician' | 'other';

export interface FinancialTransaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string; // Ex: 'Serviços', 'Produtos', 'Combustível', 'Salários', 'Impostos'
  status: TransactionStatus;
  dueDate: string; // Data de Vencimento
  paymentDate?: string; // Data do Pagamento (Realizado)
  
  // Entity Linking
  entityType?: EntityType;
  entityId?: string; // ID do Cliente, Fornecedor ou Técnico

  paymentMethod: PaymentMethod;
  notes?: string;
  attachmentUrl?: string; // Comprovante ou Boleto PDF
  originOsId?: string; // Se veio de uma OS finalizada
}

export interface DRELine {
    label: string;
    value: number;
    type: 'revenue' | 'cost' | 'expense' | 'result';
    indent?: boolean;
    bold?: boolean;
    color?: string;
}

// --- TIPOS PARA O EDITOR DE SITE ---

export interface Partner {
    id: string;
    name: string;
    logoUrl?: string;
}

export interface HeroSlide {
    id: string;
    title: string;
    subtitle: string;
    bgImage: string;
}

export interface Plan {
  id: string;
  name: string;
  price: string;
  features: string[];
  recommended: boolean;
}

export interface WebsiteData {
    hero: {
        slides: HeroSlide[];
    };
    partners: Partner[]; // Lista de Parceiros
    about: {
        title: string;
        description: string;
        imageUrl: string;
    };
    services: {
        title: string;
        subtitle: string;
        items: Array<{
            id: string;
            title: string;
            description: string;
            imageUrl: string;
        }>;
    };
    contact: {
        phone: string;
        email: string;
        address: string;
    };
    plans: Plan[];
}

// --- TIPOS PARA O BLOG ---

export interface BlogPost {
    id: string;
    title: string;
    excerpt: string;
    content: string; // HTML simples ou texto
    imageUrl: string;
    author: string;
    date: string;
    category: string;
}