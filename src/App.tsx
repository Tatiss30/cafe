import { useEffect, useState } from 'react';
import { BodegaView } from './components/BodegaView';
import { DashboardView } from './components/DashboardView';
import { FinanzasView } from './components/FinanzasView';
import {
  AddAccountModal,
  FinanceEntryModal,
  NewSaleModal,
  QuickRegisterModal,
  SendRoastModal,
  TransferStockModal,
} from './components/Modals';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TostionView } from './components/TostionView';
import { UsuariosView } from './components/UsuariosView';
import { VentasView } from './components/VentasView';
import { INITIAL_STATE, loadState, saveState } from './data/seed';
import {
  Account,
  AppState,
  NavModule,
  PriceListType,
  SaleRecord,
  TeamMember,
  UserRole,
  WarehouseLocation,
} from './types';
import {
  formatCOP,
  formatNumberCO,
  formatShortDate,
  generateId,
  todayISO,
} from './utils/format';

type ActiveModal =
  | null
  | { type: 'quick' }
  | { type: 'account' }
  | { type: 'roast' }
  | { type: 'transfer'; mode: 'traslado' | 'entrada' }
  | { type: 'sale' }
  | {
      type: 'finance';
      kind: 'Gasto' | 'Abono' | 'Ingreso';
      saleId?: string;
      concept?: string;
      amount?: string;
    };

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeModule, setActiveModule] = useState<NavModule>('inicio');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Close active modal on Escape
  useEffect(() => {
    if (!modal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modal]);

  const showToast = (message: string) => setToast(message);

  // Handlers
  const handleSelectAccountIdx = (idx: number) => {
    setState((prev) => ({ ...prev, activeAccountIdx: idx }));
  };

  const handleCycleAccount = () => {
    setState((prev) => ({
      ...prev,
      activeAccountIdx: (prev.activeAccountIdx + 1) % prev.accounts.length,
    }));
  };

  const handleChangeRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
    showToast(`Rol activo: ${role}`);
  };

  const handleAddAccount = (newAcc: Omit<Account, 'id' | 'ref'>) => {
    const created: Account = {
      ...newAcc,
      id: generateId('acc'),
      ref: 'Nueva cuenta · Confines',
    };
    setState((prev) => ({
      ...prev,
      accounts: [...prev.accounts, created],
      activeAccountIdx: prev.accounts.length,
    }));
    showToast(`Cuenta ${created.name} agregada`);
  };

  const handleAddRoast = (payload: {
    code: string;
    greenKg: number;
    roaster: string;
    origin: string;
    sendDate: string;
    etaDate: string;
  }) => {
    const batchId = generateId('batch');
    const shortSend = formatShortDate(payload.sendDate);
    const shortEta = formatShortDate(payload.etaDate);

    setState((prev) => ({
      ...prev,
      roastBatches: [
        {
          id: batchId,
          code: payload.code,
          roaster: payload.roaster,
          origin: payload.origin,
          sendDate: payload.sendDate,
          etaDate: payload.etaDate,
          greenKg: payload.greenKg,
          status: 'Enviada',
        },
        ...prev.roastBatches,
      ],
      activities: [
        {
          id: generateId('act'),
          date: shortSend,
          isoDate: payload.sendDate,
          module: 'Tostión',
          typeLabel: 'Tostión',
          detail: `Envío lote ${payload.code} a ${payload.roaster} (${payload.greenKg} kg verde)`,
          locationOrAccount: `Maquila externa · Entrega aprox. ${shortEta}`,
          valueLabel: `${payload.greenKg} kg`,
          valueTone: 'neutral',
          status: 'Enviada',
          statusTone: 'warning',
        },
        ...prev.activities,
      ],
    }));
    showToast(`Lote ${payload.code} enviado a tostión`);
  };

  const handleReceiveBatch = (batchId: string, roastedKg: number) => {
    const iso = todayISO();
    const short = formatShortDate(iso);

    setState((prev) => {
      const target = prev.roastBatches.find((b) => b.id === batchId);
      if (!target) return prev;
      const lossPct = Math.max(
        0,
        Math.round(((target.greenKg - roastedKg) / target.greenKg) * 100)
      );
      return {
        ...prev,
        roastBatches: prev.roastBatches.map((b) =>
          b.id === batchId
            ? {
                ...b,
                roastedKg,
                lossPct,
                receivedDate: iso,
                status: 'Recibida',
              }
            : b
        ),
        activities: [
          {
            id: generateId('act'),
            date: short,
            isoDate: iso,
            module: 'Tostión',
            typeLabel: 'Recepción',
            detail: `Recepción lote ${target.code} · ${formatNumberCO(roastedKg, 2)} kg tostado (${lossPct}% merma)`,
            locationOrAccount: target.roaster,
            valueLabel: `${formatNumberCO(roastedKg, 2)} kg`,
            valueTone: 'positive',
            status: 'Recibida',
            statusTone: 'success',
          },
          ...prev.activities,
        ],
      };
    });
    showToast('Recepción de lote registrada');
  };

  const handleTransferStock = (payload: {
    mode: 'traslado' | 'entrada';
    sku: string;
    from: WarehouseLocation;
    to: WarehouseLocation;
    qty: number;
    note: string;
  }) => {
    const iso = todayISO();
    const short = formatShortDate(iso);

    setState((prev) => {
      const prod = prev.products.find((p) => p.sku === payload.sku);
      if (!prod) return prev;

      const updatedProducts = prev.products.map((p) => {
        if (p.sku !== payload.sku) return p;
        if (payload.mode === 'entrada') {
          return {
            ...p,
            ara: payload.to === 'Ed. Ara' ? p.ara + payload.qty : p.ara,
            joya: payload.to === 'La Joya' ? p.joya + payload.qty : p.joya,
          };
        }
        return {
          ...p,
          ara:
            payload.from === 'Ed. Ara'
              ? p.ara - payload.qty
              : payload.to === 'Ed. Ara'
              ? p.ara + payload.qty
              : p.ara,
          joya:
            payload.from === 'La Joya'
              ? p.joya - payload.qty
              : payload.to === 'La Joya'
              ? p.joya + payload.qty
              : p.joya,
        };
      });

      const detail =
        payload.mode === 'entrada'
          ? `${prod.name} (${prod.sku})${payload.note ? ` · ${payload.note}` : ''}`
          : `${prod.name} (${prod.sku})${payload.note ? ` · ${payload.note}` : ''}`;

      return {
        ...prev,
        products: updatedProducts,
        activities: [
          {
            id: generateId('act'),
            date: short,
            isoDate: iso,
            module: 'Bodega',
            typeLabel: payload.mode === 'entrada' ? 'Entrada' : 'Traslado',
            detail,
            locationOrAccount:
              payload.mode === 'entrada'
                ? `Ingreso → ${payload.to}`
                : `${payload.from} → ${payload.to}`,
            valueLabel: `${payload.qty} und`,
            valueTone: payload.mode === 'entrada' ? 'positive' : 'neutral',
            status: 'Completado',
            statusTone: 'success',
          },
          ...prev.activities,
        ],
      };
    });

    showToast(
      payload.mode === 'entrada'
        ? `Entrada de ${payload.qty} und registrada`
        : `Traslado de ${payload.qty} und completado`
    );
  };

  const handleCreateSale = (payload: {
    customer: string;
    priceList: PriceListType;
    warehouse: WarehouseLocation;
    sku: string;
    qty: number;
    paymentAccountId: string;
    initialPaid: number;
  }) => {
    const iso = todayISO();
    const short = formatShortDate(iso);

    setState((prev) => {
      const prod = prev.products.find((p) => p.sku === payload.sku);
      if (!prod) return prev;

      const unitPrice =
        payload.priceList === 'Revendedor'
          ? prod.priceRevendedor
          : payload.priceList === 'Frecuente'
          ? prod.priceFrecuente
          : prod.priceDetal;
      const total = unitPrice * payload.qty;
      const isCredit = payload.paymentAccountId === 'credito';
      const acc = prev.accounts.find((a) => a.id === payload.paymentAccountId);
      const paymentLabel = isCredit ? 'Crédito 30d' : acc?.name || 'Efectivo';

      const newSale: SaleRecord = {
        id: generateId('sale'),
        date: iso,
        displayDate: short,
        customer: payload.customer,
        priceList: payload.priceList,
        warehouse: payload.warehouse,
        items: [
          {
            sku: prod.sku,
            productName: prod.name,
            qty: payload.qty,
            unitPrice,
          },
        ],
        total,
        paidAmount: isCredit ? 0 : total,
        paymentMethod: paymentLabel,
        status: isCredit ? 'Saldo pendiente' : 'Pagada',
      };

      return {
        ...prev,
        products: prev.products.map((p) =>
          p.sku !== payload.sku
            ? p
            : {
                ...p,
                ara:
                  payload.warehouse === 'Ed. Ara'
                    ? Math.max(0, p.ara - payload.qty)
                    : p.ara,
                joya:
                  payload.warehouse === 'La Joya'
                    ? Math.max(0, p.joya - payload.qty)
                    : p.joya,
              }
        ),
        accounts: isCredit
          ? prev.accounts
          : prev.accounts.map((a) =>
              a.id === payload.paymentAccountId
                ? { ...a, balance: a.balance + total }
                : a
            ),
        sales: [newSale, ...prev.sales],
        weeklySalesBars: prev.weeklySalesBars.map((b, i, arr) =>
          i === arr.length - 1 ? { ...b, value: b.value + Math.max(1, payload.qty) } : b
        ),
        activities: [
          {
            id: generateId('act'),
            date: short,
            isoDate: iso,
            module: 'Venta',
            typeLabel: 'Venta',
            detail: `${payload.customer} · ${payload.qty} und ${prod.sku}`,
            locationOrAccount: `${payload.warehouse} · ${paymentLabel}`,
            valueLabel: formatCOP(total),
            valueTone: isCredit ? 'neutral' : 'positive',
            status: isCredit ? `Saldo ${formatCOP(total)}` : 'Pagada',
            statusTone: isCredit ? 'danger' : 'success',
          },
          ...prev.activities,
        ],
      };
    });
    showToast(`Venta a ${payload.customer} registrada`);
  };

  const handleFinanceEntry = (
    payload: {
      kind: 'Gasto' | 'Abono' | 'Ingreso';
      concept: string;
      accountId: string;
      amount: number;
    },
    saleId?: string
  ) => {
    const iso = todayISO();
    const short = formatShortDate(iso);

    setState((prev) => {
      const acc = prev.accounts.find((a) => a.id === payload.accountId);
      if (!acc) return prev;
      const delta = payload.kind === 'Gasto' ? -payload.amount : payload.amount;

      const updatedSales = saleId
        ? prev.sales.map((s) => {
            if (s.id !== saleId) return s;
            const nextPaid = Math.min(s.total, s.paidAmount + payload.amount);
            return {
              ...s,
              paidAmount: nextPaid,
              status: nextPaid >= s.total ? ('Pagada' as const) : ('Saldo pendiente' as const),
            };
          })
        : prev.sales;

      return {
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === payload.accountId
            ? { ...a, balance: Math.max(0, a.balance + delta) }
            : a
        ),
        sales: updatedSales,
        financialEntries: [
          {
            id: generateId('fin'),
            date: iso,
            displayDate: short,
            kind: payload.kind,
            concept: payload.concept,
            accountId: acc.id,
            accountName: acc.name,
            amount: payload.amount,
            status: payload.kind === 'Gasto' ? 'Registrado' : 'Conciliado',
          },
          ...prev.financialEntries,
        ],
        activities: [
          {
            id: generateId('act'),
            date: short,
            isoDate: iso,
            module: 'Finanzas',
            typeLabel: payload.kind,
            detail: payload.concept,
            locationOrAccount: acc.name,
            valueLabel:
              payload.kind === 'Gasto'
                ? `−${formatCOP(payload.amount)}`
                : `+${formatCOP(payload.amount)}`,
            valueTone: payload.kind === 'Gasto' ? 'negative' : 'positive',
            status: payload.kind === 'Gasto' ? 'Registrado' : 'Conciliado',
            statusTone: 'success',
          },
          ...prev.activities,
        ],
      };
    });
    showToast(`${payload.kind} registrado en movimientos`);
  };

  const handleAddMember = (member: Omit<TeamMember, 'id' | 'active' | 'lastAccess'>) => {
    const created: TeamMember = {
      ...member,
      id: generateId('usr'),
      active: true,
      lastAccess: 'Pendiente de ingreso',
    };
    setState((prev) => ({
      ...prev,
      teamMembers: [created, ...prev.teamMembers],
    }));
    showToast(`${created.name} agregado al equipo`);
  };

  const handleToggleMemberActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m) =>
        m.id === id ? { ...m, active: !m.active } : m
      ),
    }));
  };

  const handleResetDemoData = () => {
    setState(INITIAL_STATE);
    showToast('Datos iniciales restablecidos');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface font-body">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileNavOpen}
        onToggleMobile={() => setMobileNavOpen((o) => !o)}
        activeRole={state.activeRole}
        onChangeRole={handleChangeRole}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeModule={activeModule}
          onOpenQuickModal={() => setModal({ type: 'quick' })}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6">
          {activeModule === 'inicio' && (
            <DashboardView
              state={state}
              onSelectAccountIdx={handleSelectAccountIdx}
              onCycleAccount={handleCycleAccount}
              onOpenAddAccount={() => setModal({ type: 'account' })}
              onOpenTransfer={() => setModal({ type: 'transfer', mode: 'traslado' })}
              onNavigate={setActiveModule}
            />
          )}

          {activeModule === 'bodega' && (
            <BodegaView
              state={state}
              onOpenTransfer={(mode) => setModal({ type: 'transfer', mode })}
            />
          )}

          {activeModule === 'tostion' && (
            <TostionView
              state={state}
              onOpenNewRoast={() => setModal({ type: 'roast' })}
              onReceiveBatch={handleReceiveBatch}
            />
          )}

          {activeModule === 'ventas' && (
            <VentasView
              state={state}
              onOpenNewSale={() => setModal({ type: 'sale' })}
              onRegisterPayment={(sale) =>
                setModal({
                  type: 'finance',
                  kind: 'Abono',
                  saleId: sale.id,
                  concept: `Abono deuda · ${sale.customer} (${sale.priceList})`,
                  amount: String(Math.max(0, sale.total - sale.paidAmount)),
                })
              }
            />
          )}

          {activeModule === 'finanzas' && (
            <FinanzasView
              state={state}
              onSelectAccountIdx={handleSelectAccountIdx}
              onCycleAccount={handleCycleAccount}
              onOpenAddAccount={() => setModal({ type: 'account' })}
              onOpenFinanceEntry={(kind) => setModal({ type: 'finance', kind })}
            />
          )}

          {activeModule === 'usuarios' && (
            <UsuariosView
              state={state}
              onAddMember={handleAddMember}
              onToggleMemberActive={handleToggleMemberActive}
              onChangeActiveRole={handleChangeRole}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {modal?.type === 'quick' && (
        <QuickRegisterModal
          onClose={() => setModal(null)}
          onChooseSale={() => setModal({ type: 'sale' })}
          onChooseTransfer={() => setModal({ type: 'transfer', mode: 'traslado' })}
          onChooseRoast={() => setModal({ type: 'roast' })}
          onChooseFinance={() => setModal({ type: 'finance', kind: 'Gasto' })}
        />
      )}

      {modal?.type === 'account' && (
        <AddAccountModal
          onClose={() => setModal(null)}
          onSubmit={handleAddAccount}
        />
      )}

      {modal?.type === 'roast' && (
        <SendRoastModal
          onClose={() => setModal(null)}
          onSubmit={handleAddRoast}
        />
      )}

      {modal?.type === 'transfer' && (
        <TransferStockModal
          products={state.products}
          initialMode={modal.mode}
          onClose={() => setModal(null)}
          onSubmit={handleTransferStock}
        />
      )}

      {modal?.type === 'sale' && (
        <NewSaleModal
          products={state.products}
          accounts={state.accounts}
          onClose={() => setModal(null)}
          onSubmit={handleCreateSale}
        />
      )}

      {modal?.type === 'finance' && (
        <FinanceEntryModal
          accounts={state.accounts}
          defaultKind={modal.kind}
          defaultConcept={modal.concept}
          defaultAmount={modal.amount}
          onClose={() => setModal(null)}
          onSubmit={(payload) => handleFinanceEntry(payload, modal.saleId)}
        />
      )}

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-[12px] font-semibold shadow-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
