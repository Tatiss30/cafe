import { useState } from 'react';
import {
  ActivityModule,
  AppState,
  NavModule,
} from '../types';
import {
  calcMarginPct,
  formatCOP,
  formatNumberCO,
  formatShortDate,
} from '../utils/format';
import { AccountCardDeck } from './AccountCardDeck';
import { StatusPill } from './StatusPill';

interface DashboardViewProps {
  state: AppState;
  onSelectAccountIdx: (idx: number) => void;
  onCycleAccount: () => void;
  onOpenAddAccount: () => void;
  onOpenTransfer: () => void;
  onNavigate: (module: NavModule) => void;
}

const FILTER_OPTIONS: { id: 'todos' | ActivityModule; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'Venta', label: 'Ventas' },
  { id: 'Bodega', label: 'Bodega' },
  { id: 'Tostión', label: 'Tostión' },
  { id: 'Finanzas', label: 'Finanzas' },
];

export function DashboardView({
  state,
  onSelectAccountIdx,
  onCycleAccount,
  onOpenAddAccount,
  onOpenTransfer,
  onNavigate,
}: DashboardViewProps) {
  const [activityFilter, setActivityFilter] = useState<'todos' | ActivityModule>('todos');

  // KPI calculations synced to real state
  const totalSalesCount = state.baseSalesCount + state.sales.length;
  const totalSalesAmount =
    state.baseSalesAmount + state.sales.reduce((sum, s) => sum + s.total, 0);

  const receivables = state.sales
    .map((s) => ({ customer: s.customer, pending: Math.max(0, s.total - s.paidAmount) }))
    .filter((r) => r.pending > 0);
  const totalReceivable = receivables.reduce((sum, r) => sum + r.pending, 0);
  const primaryDebtor = receivables[0];
  const primaryDebtorShort = primaryDebtor
    ? `${primaryDebtor.customer.split(' ')[0]} ${primaryDebtor.customer.split(' ')[1]?.charAt(0) || ''}.`.trim()
    : '';

  const totalAra = state.products.reduce((sum, p) => sum + p.ara, 0);
  const totalJoya = state.products.reduce((sum, p) => sum + p.joya, 0);
  const totalGlobal = totalAra + totalJoya + state.extraGlobalStock;

  const activeRoast =
    state.roastBatches.find((b) => b.status === 'Enviada' || b.status === 'En proceso') ||
    state.roastBatches[0];

  const lastReceivedRoast =
    state.roastBatches.find((b) => b.status === 'Recibida') || state.roastBatches[0];

  // Primary 4 SKUs shown in the Inicio dashboard table matching Stitch layout
  const featuredSkus = ['ACLGRA', 'ACLMOL', 'ACMLMOL', 'TAD'];
  const featuredProducts = featuredSkus
    .map((sku) => state.products.find((p) => p.sku === sku))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Costos & precios showcase (Libra 500g, ½ libra 250g, Caja 12 drips)
  const costCards = [
    {
      title: 'Libra (500 g)',
      product: state.products.find((p) => p.sku === 'ACLGRA'),
      secondaryLabel: 'Revendedor',
      secondaryPrice: state.products.find((p) => p.sku === 'ACLGRA')?.priceRevendedor ?? 36000,
    },
    {
      title: '½ libra (250 g)',
      product: state.products.find((p) => p.sku === 'ACMLMOL'),
      secondaryLabel: 'Frecuente',
      secondaryPrice: state.products.find((p) => p.sku === 'ACMLMOL')?.priceFrecuente ?? 20000,
    },
    {
      title: 'Caja 12 drips',
      product: state.products.find((p) => p.sku === 'TAD'),
      secondaryLabel: 'Todas las listas',
      secondaryPrice: null,
    },
  ];

  const filteredActivities = state.activities.filter(
    (act) => activityFilter === 'todos' || act.module === activityFilter
  );

  // Sparkline bars normalization
  const maxBar = Math.max(...state.weeklySalesBars.map((b) => b.value), 1);

  return (
    <div className="flex flex-col gap-6">
      {/* Asymmetric Bento Grid: Left 7 cols (Panorama + Bodega) / Right 5 cols (Cuentas + Costos) */}
      <section
        aria-label="Resumen operativo, cuentas y bodega"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 min-w-0 flex flex-col gap-6">
          {/* Operational Hero Card */}
          <article className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <header className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-headline text-[24px] leading-8 tracking-[-0.25px] font-bold text-light-on-surface">
                  Panorama del negocio
                </h1>
                <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                  Corte acumulado noviembre – diciembre 2026 · 2 localidades activas
                </p>
              </div>
              {activeRoast && (
                <button
                  type="button"
                  onClick={() => onNavigate('tostion')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] leading-4 font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
                >
                  <span
                    className="w-2 h-2 rounded-full bg-light-secondary shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Tostión {activeRoast.code} · Entrega aprox.{' '}
                    {formatShortDate(activeRoast.etaDate)}
                  </span>
                </button>
              )}
            </header>

            {/* 3 Clean Tabular Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-light-outline-variant">
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                    Ventas totales ({totalSalesCount})
                  </span>
                  <svg
                    viewBox="0 0 64 20"
                    className="w-16 h-5 shrink-0"
                    role="img"
                    aria-label="Tendencia de ventas últimos 7 días"
                  >
                    {state.weeklySalesBars.map((bar, idx) => {
                      const height = Math.max(4, Math.round((bar.value / maxBar) * 18));
                      const y = 20 - height;
                      const fill =
                        idx < 3 ? '#DBC1BB' : idx < 5 ? '#9E4733' : '#7F301E';
                      return (
                        <rect
                          key={bar.day}
                          x={2 + idx * 9}
                          y={y}
                          width="6"
                          height={height}
                          rx="2"
                          fill={fill}
                        />
                      );
                    })}
                  </svg>
                </div>
                <span className="font-headline text-[24px] leading-8 tracking-[-0.25px] font-bold text-light-on-surface tabular-nums whitespace-nowrap">
                  {formatCOP(totalSalesAmount)}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('ventas')}
                  className="text-left font-body text-[12px] leading-4 text-light-tertiary tabular-nums hover:underline"
                >
                  {totalReceivable > 0
                    ? `Por cobrar: ${formatCOP(totalReceivable)}${
                        primaryDebtorShort ? ` (${primaryDebtorShort})` : ''
                      }`
                    : 'Cartera al día'}
                </button>
              </div>

              <div className="min-w-0 flex flex-col gap-1">
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                  Inventario global
                </span>
                <span className="font-headline text-[24px] leading-8 tracking-[-0.25px] font-bold text-light-on-surface tabular-nums whitespace-nowrap">
                  {totalGlobal} und
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('bodega')}
                  className="text-left font-body text-[12px] leading-4 text-light-on-surface-variant tabular-nums hover:underline"
                >
                  Ed. Ara: {totalAra} und · La Joya: {totalJoya} und
                </button>
              </div>

              <div className="min-w-0 flex flex-col gap-1">
                <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                  Última tostada recibida
                </span>
                <span className="font-headline text-[24px] leading-8 tracking-[-0.25px] font-bold text-light-on-surface tabular-nums whitespace-nowrap">
                  {lastReceivedRoast?.roastedKg !== undefined
                    ? `${formatNumberCO(lastReceivedRoast.roastedKg, 2)} kg`
                    : '—'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('tostion')}
                  className="text-left font-body text-[12px] leading-4 text-light-on-surface-variant tabular-nums hover:underline"
                >
                  {lastReceivedRoast
                    ? `${lastReceivedRoast.code} · ${lastReceivedRoast.greenKg} kg verde (${
                        lastReceivedRoast.lossPct ?? 25
                      }% merma)`
                    : 'Sin lotes recibidos'}
                </button>
              </div>
            </div>
          </article>

          {/* Stock por presentación y localidad */}
          <article className="flex-1 min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface">
                  Bodega por presentación
                </h2>
                <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                  Existencias en Edificio Ara, La Joya y total global
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenTransfer}
                className="px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-[12px] leading-4 font-semibold text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                Trasladar entre bodegas
              </button>
            </header>

            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-light-surface-container-lowest">
                  <tr className="border-b border-light-outline-variant">
                    <th
                      scope="col"
                      className="py-2.5 pr-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                    >
                      Producto
                    </th>
                    <th
                      scope="col"
                      className="py-2.5 px-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right"
                    >
                      Ed. Ara
                    </th>
                    <th
                      scope="col"
                      className="py-2.5 px-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right"
                    >
                      La Joya
                    </th>
                    <th
                      scope="col"
                      className="py-2.5 px-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right"
                    >
                      Global
                    </th>
                    <th
                      scope="col"
                      className="py-2.5 pl-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                    >
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {featuredProducts.map((product) => {
                    const globalQty = product.ara + product.joya;
                    const tone =
                      globalQty < product.minStock
                        ? 'danger'
                        : globalQty === product.minStock
                        ? 'warning'
                        : 'success';
                    const statusLabel =
                      globalQty < product.minStock
                        ? 'Bajo mínimo'
                        : globalQty === product.minStock
                        ? 'En mínimo'
                        : 'Óptimo';
                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-light-surface-container-low/60 transition-colors"
                      >
                        <td className="py-3 pr-3">
                          <div className="flex flex-col">
                            <span className="font-label text-[14px] leading-5 font-semibold text-light-on-surface">
                              {product.name}
                            </span>
                            <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant">
                              {product.sku} · Mín {product.minStock}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-[12px] text-light-on-surface text-right tabular-nums whitespace-nowrap">
                          {product.ara} und
                        </td>
                        <td className="py-3 px-3 font-mono text-[12px] text-light-on-surface text-right tabular-nums whitespace-nowrap">
                          {product.joya} und
                        </td>
                        <td className="py-3 px-3 font-mono text-[12px] text-light-on-surface text-right tabular-nums whitespace-nowrap font-semibold">
                          {globalQty} und
                        </td>
                        <td className="py-3 pl-3">
                          <StatusPill tone={tone}>{statusLabel}</StatusPill>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        </div>

        {/* Right Column (5 cols) */}
        <div className="lg:col-span-5 min-w-0 flex flex-col gap-6">
          <AccountCardDeck
            accounts={state.accounts}
            activeIdx={state.activeAccountIdx}
            onSelectIdx={onSelectAccountIdx}
            onCycle={onCycleAccount}
            onOpenAddModal={onOpenAddAccount}
          />

          {/* Costos y Precios por Presentación */}
          <article className="flex-1 min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface">
                  Costos y precios
                </h2>
                <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                  Base lote {lastReceivedRoast?.code || 'LARE112026'} (con merma{' '}
                  {lastReceivedRoast?.lossPct ?? 25}%)
                </p>
              </div>
              <span className="font-mono text-[12px] font-medium text-light-primary bg-light-surface-container-low px-2.5 py-1 rounded-full tabular-nums shrink-0">
                {lastReceivedRoast?.roaster || 'ALMACAFE'}
              </span>
            </header>

            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {costCards.map((item) => {
                if (!item.product) return null;
                const margin = calcMarginPct(
                  item.product.priceDetal,
                  item.product.realCost
                );
                return (
                  <div
                    key={item.title}
                    className="p-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex flex-col">
                      <span className="font-label text-[14px] leading-5 font-semibold text-light-on-surface">
                        {item.title}
                      </span>
                      <span className="font-body text-[12px] leading-4 text-light-on-surface-variant tabular-nums">
                        Costo real: {formatCOP(item.product.realCost)} · Margen{' '}
                        {margin}%
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-[14px] leading-5 font-medium text-light-on-surface tabular-nums block whitespace-nowrap">
                        {formatCOP(item.product.priceDetal)}
                      </span>
                      <span className="font-body text-[12px] leading-4 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {item.secondaryPrice !== null
                          ? `${item.secondaryLabel} ${formatCOP(item.secondaryPrice)}`
                          : item.secondaryLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>

      {/* Bottom Row: Unified Activity Table */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-headline text-[20px] leading-7 font-semibold text-light-on-surface">
              Movimientos recientes
            </h2>
            <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
              Ventas, entradas de tostión, traslados entre bodegas y gastos registrados
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar movimientos"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activityFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActivityFilter(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10">
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th
                    scope="col"
                    className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Fecha
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Tipo
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Detalle
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Localidad / Cuenta
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right"
                  >
                    Valor / Cant.
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant"
                  >
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredActivities.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center font-body text-[14px] text-light-on-surface-variant"
                    >
                      No hay movimientos registrados para este filtro.
                    </td>
                  </tr>
                ) : (
                  filteredActivities.map((act) => (
                    <tr
                      key={act.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-150"
                    >
                      <td className="px-6 py-3.5 font-mono text-[12px] text-light-on-surface-variant whitespace-nowrap tabular-nums">
                        {act.date}
                      </td>
                      <td className="px-6 py-3.5 font-label text-[12px] font-semibold text-light-on-surface whitespace-nowrap">
                        {act.typeLabel}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                        {act.detail}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[12px] text-light-on-surface-variant whitespace-nowrap">
                        {act.locationOrAccount}
                      </td>
                      <td
                        className={`px-6 py-3.5 font-mono text-[12px] text-right whitespace-nowrap tabular-nums font-medium ${
                          act.valueTone === 'negative'
                            ? 'text-light-error'
                            : act.valueTone === 'positive'
                            ? 'text-light-secondary'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {act.valueLabel}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusPill tone={act.statusTone}>{act.status}</StatusPill>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
