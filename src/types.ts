export type NavModule =
  | 'inicio'
  | 'bodega'
  | 'tostion'
  | 'ventas'
  | 'finanzas'
  | 'usuarios';

export type UserRole =
  | 'Admin · Dueña'
  | 'Operador Bodega'
  | 'Comercializador';

export type AccountColorKey =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'espresso'
  | 'arcilla';

export type AccountType = 'Banco' | 'Efectivo' | 'Billetera';

export type WarehouseLocation = 'Ed. Ara' | 'La Joya';

export type ActivityModule = 'Venta' | 'Bodega' | 'Tostión' | 'Finanzas';

export type PriceListType = 'Detal' | 'Frecuente' | 'Revendedor';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  ref: string;
  color: AccountColorKey;
}

export interface ProductPresentation {
  id: string;
  sku: string;
  name: string;
  category: 'Grano' | 'Molido' | 'Drips';
  weightLabel: string;
  ara: number;
  joya: number;
  minStock: number;
  realCost: number;
  priceDetal: number;
  priceFrecuente: number;
  priceRevendedor: number;
}

export interface ActivityItem {
  id: string;
  date: string; // e.g. '10 dic'
  isoDate: string; // for sorting
  module: ActivityModule;
  typeLabel: string; // 'Tostión' | 'Gasto' | 'Traslado' | 'Abono' | 'Venta' | 'Entrada'
  detail: string;
  locationOrAccount: string;
  valueLabel: string;
  valueTone?: 'neutral' | 'positive' | 'negative';
  status: string;
  statusTone: 'success' | 'warning' | 'danger' | 'neutral';
}

export interface RoastBatch {
  id: string;
  code: string;
  roaster: string;
  origin: string;
  sendDate: string; // ISO YYYY-MM-DD
  etaDate: string; // ISO YYYY-MM-DD
  receivedDate?: string;
  greenKg: number;
  roastedKg?: number;
  lossPct?: number;
  costPerKg?: number;
  maquilaCost?: number;
  status: 'Enviada' | 'Recibida' | 'En proceso';
  notes?: string;
}

export interface SaleItemLine {
  sku: string;
  productName: string;
  qty: number;
  unitPrice: number;
}

export interface SaleRecord {
  id: string;
  date: string; // ISO YYYY-MM-DD
  displayDate: string; // e.g. '24 nov'
  customer: string;
  priceList: PriceListType;
  warehouse: WarehouseLocation;
  items: SaleItemLine[];
  total: number;
  paidAmount: number;
  paymentMethod: string; // e.g. 'Bancolombia', 'Caja (efectivo)', 'Nequi', 'Crédito 30d'
  status: 'Pagada' | 'Saldo pendiente';
}

export interface FinancialEntry {
  id: string;
  date: string; // ISO YYYY-MM-DD
  displayDate: string;
  kind: 'Gasto' | 'Abono' | 'Ingreso';
  concept: string;
  accountId: string;
  accountName: string;
  amount: number;
  status: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  location: 'Ed. Ara' | 'La Joya' | 'Ambas';
  active: boolean;
  lastAccess: string;
}

export interface AppState {
  activeRole: UserRole;
  accounts: Account[];
  activeAccountIdx: number;
  products: ProductPresentation[];
  extraGlobalStock: number; // Historical/unlisted presentation units so initial sum aligns with 71 und
  roastBatches: RoastBatch[];
  sales: SaleRecord[];
  baseSalesCount: number;
  baseSalesAmount: number;
  financialEntries: FinancialEntry[];
  activities: ActivityItem[];
  teamMembers: TeamMember[];
  weeklySalesBars: { day: string; value: number }[];
}
