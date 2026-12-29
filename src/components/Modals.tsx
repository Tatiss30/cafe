import { FormEvent, useState } from 'react';
import { Flame, Package, Store, Wallet, X } from 'lucide-react';
import {
  Account,
  AccountColorKey,
  AccountType,
  PriceListType,
  ProductPresentation,
  WarehouseLocation,
} from '../types';
import { addDaysISO, formatCOP, todayISO } from '../utils/format';
import { ACCOUNT_CARD_THEMES } from './AccountCardDeck';

function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl max-w-md w-full p-6 flex flex-col gap-4 shadow-lg max-h-[90vh] overflow-y-auto">
        <header className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

/* 1. Quick Register Modal */
export function QuickRegisterModal({
  onClose,
  onChooseSale,
  onChooseTransfer,
  onChooseRoast,
  onChooseFinance,
}: {
  onClose: () => void;
  onChooseSale: () => void;
  onChooseTransfer: () => void;
  onChooseRoast: () => void;
  onChooseFinance: () => void;
}) {
  return (
    <ModalFrame title="Registrar operación" onClose={onClose}>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onChooseSale}
          className="p-3.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-left flex flex-col gap-1.5 transition-colors"
        >
          <Store className="w-5 h-5 text-light-primary" aria-hidden="true" />
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Nueva venta
          </span>
        </button>
        <button
          type="button"
          onClick={onChooseTransfer}
          className="p-3.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-left flex flex-col gap-1.5 transition-colors"
        >
          <Package className="w-5 h-5 text-light-secondary" aria-hidden="true" />
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Entrada / Traslado
          </span>
        </button>
        <button
          type="button"
          onClick={onChooseRoast}
          className="p-3.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-left flex flex-col gap-1.5 transition-colors"
        >
          <Flame className="w-5 h-5 text-light-tertiary" aria-hidden="true" />
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Lote de tostión
          </span>
        </button>
        <button
          type="button"
          onClick={onChooseFinance}
          className="p-3.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-left flex flex-col gap-1.5 transition-colors"
        >
          <Wallet className="w-5 h-5 text-light-primary" aria-hidden="true" />
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Gasto o abono
          </span>
        </button>
      </div>
    </ModalFrame>
  );
}

/* 2. Add Financial Account Modal */
export function AddAccountModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (acc: Omit<Account, 'id' | 'ref'>) => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('Banco');
  const [balance, setBalance] = useState('0');
  const [color, setColor] = useState<AccountColorKey>('primary');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit({
      name: trimmed,
      type,
      balance: Math.max(0, parseInt(balance || '0', 10) || 0),
      color,
    });
    onClose();
  };

  return (
    <ModalFrame title="Agregar cuenta financiera" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Nombre de la cuenta
          </span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Davivienda o Caja Bodega"
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Tipo
            </span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="Banco">Banco</option>
              <option value="Efectivo">Efectivo</option>
              <option value="Billetera">Billetera</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Saldo inicial (COP)
            </span>
            <input
              type="number"
              min="0"
              step="1000"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] px-3 py-2 text-right tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>

        <div className="flex flex-col gap-1.5 pt-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Color de la tarjeta
          </span>
          <div className="flex items-center gap-2.5">
            {(Object.keys(ACCOUNT_CARD_THEMES) as AccountColorKey[]).map((key) => {
              const info = ACCOUNT_CARD_THEMES[key];
              const selected = color === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={info.label}
                  onClick={() => setColor(key)}
                  className={`w-8 h-8 rounded-full ${info.swatchBg} transition-transform ${
                    selected ? 'ring-2 ring-offset-2 ring-light-primary scale-105' : 'opacity-85 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
          >
            Agregar cuenta
          </button>
        </footer>
      </form>
    </ModalFrame>
  );
}

/* 3. Send Roast Batch Modal */
export function SendRoastModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (payload: {
    code: string;
    greenKg: number;
    roaster: string;
    origin: string;
    sendDate: string;
    etaDate: string;
  }) => void;
}) {
  const [code, setCode] = useState('LARE132026');
  const [greenKg, setGreenKg] = useState('150');
  const [roaster, setRoaster] = useState('ALMACAFE');
  const [origin, setOrigin] = useState('Mesa de los Santos · Castillo');
  const [sendDate, setSendDate] = useState(todayISO());
  const [etaDate, setEtaDate] = useState(addDaysISO(todayISO(), 6));

  const handleSendDateChange = (nextDate: string) => {
    setSendDate(nextDate);
    if (nextDate) {
      setEtaDate(addDaysISO(nextDate, 6));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !greenKg) return;
    onSubmit({
      code: code.trim().toUpperCase(),
      greenKg: Math.max(1, Number(greenKg)),
      roaster: roaster.trim() || 'ALMACAFE',
      origin: origin.trim() || 'Santander · Especial',
      sendDate,
      etaDate,
    });
    onClose();
  };

  return (
    <ModalFrame title="Enviar lote a tostión" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Código de lote
            </span>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Café verde (kg)
            </span>
            <input
              type="number"
              min="1"
              step="0.5"
              required
              value={greenKg}
              onChange={(e) => setGreenKg(e.target.value)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] px-3 py-2 text-right tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Maquila / Tostadora
          </span>
          <input
            type="text"
            required
            value={roaster}
            onChange={(e) => setRoaster(e.target.value)}
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Origen / Varietal
          </span>
          <input
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Fecha de envío
            </span>
            <input
              type="date"
              required
              value={sendDate}
              onChange={(e) => handleSendDateChange(e.target.value)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[12px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Entrega aproximada
            </span>
            <input
              type="date"
              required
              value={etaDate}
              onChange={(e) => setEtaDate(e.target.value)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[12px] px-3 py-2 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>
        <p className="font-body text-[12px] text-light-on-surface-variant">
          Se calcula automáticamente a +6 días desde el envío (editable).
        </p>

        <footer className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
          >
            Registrar envío
          </button>
        </footer>
      </form>
    </ModalFrame>
  );
}

/* 4. Warehouse Entry / Transfer Modal */
export function TransferStockModal({
  products,
  initialMode = 'traslado',
  onClose,
  onSubmit,
}: {
  products: ProductPresentation[];
  initialMode?: 'traslado' | 'entrada';
  onClose: () => void;
  onSubmit: (payload: {
    mode: 'traslado' | 'entrada';
    sku: string;
    from: WarehouseLocation;
    to: WarehouseLocation;
    qty: number;
    note: string;
  }) => void;
}) {
  const [mode, setMode] = useState<'traslado' | 'entrada'>(initialMode);
  const [sku, setSku] = useState(products[0]?.sku || 'ACMLMOL');
  const [from, setFrom] = useState<WarehouseLocation>('La Joya');
  const [to, setTo] = useState<WarehouseLocation>('Ed. Ara');
  const [qty, setQty] = useState('2');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const selectedProduct = products.find((p) => p.sku === sku);
  const maxAvailable =
    mode === 'traslado'
      ? from === 'Ed. Ara'
        ? selectedProduct?.ara ?? 0
        : selectedProduct?.joya ?? 0
      : 999;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericQty = Math.max(1, parseInt(qty || '0', 10) || 0);
    if (mode === 'traslado' && from === to) {
      setError('Selecciona una bodega de destino distinta.');
      return;
    }
    if (mode === 'traslado' && numericQty > maxAvailable) {
      setError(`Solo hay ${maxAvailable} und disponibles en ${from}.`);
      return;
    }
    onSubmit({
      mode,
      sku,
      from,
      to,
      qty: numericQty,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <ModalFrame
      title={mode === 'traslado' ? 'Trasladar entre bodegas' : 'Entrada de inventario'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-1 p-1 bg-light-surface-container-low rounded-full border border-light-outline-variant">
          <button
            type="button"
            onClick={() => {
              setMode('traslado');
              setError('');
            }}
            className={`py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
              mode === 'traslado'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Traslado
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('entrada');
              setError('');
            }}
            className={`py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
              mode === 'entrada'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Entrada nueva
          </button>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Presentación
          </span>
          <select
            value={sku}
            onChange={(e) => {
              setSku(e.target.value);
              setError('');
            }}
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
          >
            {products.map((p) => (
              <option key={p.sku} value={p.sku}>
                {p.name} ({p.sku}) — Ara: {p.ara} / Joya: {p.joya}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          {mode === 'traslado' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface">
                Origen
              </span>
              <select
                value={from}
                onChange={(e) => {
                  const next = e.target.value as WarehouseLocation;
                  setFrom(next);
                  setTo(next === 'Ed. Ara' ? 'La Joya' : 'Ed. Ara');
                  setError('');
                }}
                className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
              >
                <option value="La Joya">La Joya</option>
                <option value="Ed. Ara">Ed. Ara</option>
              </select>
            </label>
          )}
          <label className={`flex flex-col gap-1 ${mode === 'entrada' ? 'col-span-2' : ''}`}>
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              {mode === 'traslado' ? 'Destino' : 'Bodega destino'}
            </span>
            <select
              value={to}
              onChange={(e) => {
                setTo(e.target.value as WarehouseLocation);
                setError('');
              }}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
            >
              <option value="Ed. Ara">Ed. Ara</option>
              <option value="La Joya">La Joya</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Cantidad (und)
            </span>
            <input
              type="number"
              min="1"
              required
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
                setError('');
              }}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] px-3 py-2 text-right tabular-nums focus:outline-none focus:border-light-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Motivo / nota
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej. Reposición despacho"
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[13px] px-3 py-2 focus:outline-none focus:border-light-primary"
            />
          </label>
        </div>

        {mode === 'traslado' && (
          <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            Disponible en {from}: {maxAvailable} und
          </p>
        )}
        {error && (
          <p className="font-body text-[12px] text-light-error font-semibold">{error}</p>
        )}

        <footer className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
          >
            Confirmar movimiento
          </button>
        </footer>
      </form>
    </ModalFrame>
  );
}

/* 5. New Sale Modal */
export function NewSaleModal({
  products,
  accounts,
  onClose,
  onSubmit,
}: {
  products: ProductPresentation[];
  accounts: Account[];
  onClose: () => void;
  onSubmit: (payload: {
    customer: string;
    priceList: PriceListType;
    warehouse: WarehouseLocation;
    sku: string;
    qty: number;
    paymentAccountId: string; // 'credito' or account.id
    initialPaid: number;
  }) => void;
}) {
  const [customer, setCustomer] = useState('');
  const [priceList, setPriceList] = useState<PriceListType>('Detal');
  const [warehouse, setWarehouse] = useState<WarehouseLocation>('Ed. Ara');
  const [sku, setSku] = useState(products[0]?.sku || 'ACLGRA');
  const [qty, setQty] = useState('1');
  const [paymentMethod, setPaymentMethod] = useState(accounts[0]?.id || 'credito');
  const [error, setError] = useState('');

  const product = products.find((p) => p.sku === sku);
  const unitPrice = !product
    ? 0
    : priceList === 'Revendedor'
    ? product.priceRevendedor
    : priceList === 'Frecuente'
    ? product.priceFrecuente
    : product.priceDetal;
  const numericQty = Math.max(1, parseInt(qty || '1', 10) || 1);
  const total = unitPrice * numericQty;
  const availableStock = product
    ? warehouse === 'Ed. Ara'
      ? product.ara
      : product.joya
    : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customer.trim()) return;
    if (numericQty > availableStock) {
      setError(`Stock insuficiente en ${warehouse} (${availableStock} und disponibles).`);
      return;
    }
    onSubmit({
      customer: customer.trim(),
      priceList,
      warehouse,
      sku,
      qty: numericQty,
      paymentAccountId: paymentMethod,
      initialPaid: paymentMethod === 'credito' ? 0 : total,
    });
    onClose();
  };

  return (
    <ModalFrame title="Registrar nueva venta" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Cliente
          </span>
          <input
            type="text"
            required
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Ej. Café Origen o Juan Pérez"
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Lista de precios
            </span>
            <select
              value={priceList}
              onChange={(e) => setPriceList(e.target.value as PriceListType)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
            >
              <option value="Detal">Detal</option>
              <option value="Frecuente">Frecuente</option>
              <option value="Revendedor">Revendedor</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Bodega despacho
            </span>
            <select
              value={warehouse}
              onChange={(e) => {
                setWarehouse(e.target.value as WarehouseLocation);
                setError('');
              }}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
            >
              <option value="Ed. Ara">Ed. Ara</option>
              <option value="La Joya">La Joya</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <label className="flex flex-col gap-1 col-span-2">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Presentación
            </span>
            <select
              value={sku}
              onChange={(e) => {
                setSku(e.target.value);
                setError('');
              }}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[13px] px-3 py-2 focus:outline-none focus:border-light-primary"
            >
              {products.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.name} ({warehouse === 'Ed. Ara' ? p.ara : p.joya} und)
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Cant.
            </span>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
                setError('');
              }}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] px-3 py-2 text-right tabular-nums focus:outline-none focus:border-light-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Forma de pago / cuenta
          </span>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.type})
              </option>
            ))}
            <option value="credito">Crédito 30d (por cobrar)</option>
          </select>
        </label>

        <div className="p-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
            {formatCOP(unitPrice)} × {numericQty} und ({priceList})
          </span>
          <span className="font-headline text-[18px] font-bold text-light-on-surface tabular-nums">
            {formatCOP(total)}
          </span>
        </div>

        {error && (
          <p className="font-body text-[12px] text-light-error font-semibold">{error}</p>
        )}

        <footer className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
          >
            Registrar venta
          </button>
        </footer>
      </form>
    </ModalFrame>
  );
}

/* 6. Expense / Abono / Income Modal */
export function FinanceEntryModal({
  accounts,
  defaultKind = 'Gasto',
  defaultConcept = '',
  defaultAmount = '',
  onClose,
  onSubmit,
}: {
  accounts: Account[];
  defaultKind?: 'Gasto' | 'Abono' | 'Ingreso';
  defaultConcept?: string;
  defaultAmount?: string;
  onClose: () => void;
  onSubmit: (payload: {
    kind: 'Gasto' | 'Abono' | 'Ingreso';
    concept: string;
    accountId: string;
    amount: number;
  }) => void;
}) {
  const [kind, setKind] = useState<'Gasto' | 'Abono' | 'Ingreso'>(defaultKind);
  const [concept, setConcept] = useState(defaultConcept);
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [amount, setAmount] = useState(defaultAmount);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.max(1, parseInt(amount || '0', 10) || 0);
    if (!concept.trim() || !accountId) return;
    onSubmit({
      kind,
      concept: concept.trim(),
      accountId,
      amount: numericAmount,
    });
    onClose();
  };

  return (
    <ModalFrame title="Registrar movimiento financiero" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-1 p-1 bg-light-surface-container-low rounded-full border border-light-outline-variant">
          {(['Gasto', 'Abono', 'Ingreso'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setKind(opt)}
              className={`py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
                kind === opt
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface">
            Concepto
          </span>
          <input
            type="text"
            required
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder={
              kind === 'Gasto'
                ? 'Ej. Empaques, mensajería, servicios'
                : 'Ej. Abono deuda cliente'
            }
            className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Cuenta
            </span>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-[14px] px-3 py-2 focus:outline-none focus:border-light-primary"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Valor (COP)
            </span>
            <input
              type="number"
              min="1"
              step="500"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="50000"
              className="rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-[13px] px-3 py-2 text-right tabular-nums focus:outline-none focus:border-light-primary"
            />
          </label>
        </div>

        <footer className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
          >
            Guardar movimiento
          </button>
        </footer>
      </form>
    </ModalFrame>
  );
}
