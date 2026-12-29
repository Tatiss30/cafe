import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { AppState, SaleRecord } from '../types';
import { formatCOP } from '../utils/format';
import { StatusPill } from './StatusPill';

interface VentasViewProps {
  state: AppState;
  onOpenNewSale: () => void;
  onRegisterPayment: (sale: SaleRecord) => void;
}

export function VentasView({
  state,
  onOpenNewSale,
  onRegisterPayment,
}: VentasViewProps) {
  const [statusFilter, setStatusFilter] = useState<'Todas' | 'Pagada' | 'Saldo pendiente'>('Todas');
  const [query, setQuery] = useState('');

  const totalSalesCount = state.baseSalesCount + state.sales.length;
  const totalSalesAmount =
    state.baseSalesAmount + state.sales.reduce((sum, s) => sum + s.total, 0);
  const totalReceivable = state.sales.reduce(
    (sum, s) => sum + Math.max(0, s.total - s.paidAmount),
    0
  );
  const collected = totalSalesAmount - totalReceivable;

  const filteredSales = state.sales.filter((s) => {
    const matchesStatus = statusFilter === 'Todas' || s.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.customer.toLowerCase().includes(q) ||
      s.items.some((i) => i.sku.toLowerCase().includes(q));
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header Summary Card */}
      <section className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[24px] leading-8 font-bold text-light-on-surface">
              Ventas y cartera
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              Registro mayorista y detal con listas de precios y abonos de crédito
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewSale}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nueva venta</span>
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-light-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Ventas acumuladas ({totalSalesCount})
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {formatCOP(totalSalesAmount)}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Periodo nov – dic 2026
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Recaudado
            </span>
            <span className="font-headline text-[24px] font-bold text-light-secondary tabular-nums">
              {formatCOP(collected)}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Ingresado a cuentas activas
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Por cobrar
            </span>
            <span className="font-headline text-[24px] font-bold text-light-tertiary tabular-nums">
              {formatCOP(totalReceivable)}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              {state.sales.filter((s) => s.status === 'Saldo pendiente').length} pedidos a crédito
            </span>
          </div>
        </div>
      </section>

      {/* Filters & Sales Table */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar cliente o SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-[13px] text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Todas', 'Pagada', 'Saldo pendiente'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Fecha
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Cliente / Lista
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Productos
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Bodega / Pago
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Total
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredSales.map((s) => {
                  const pending = Math.max(0, s.total - s.paidAmount);
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono text-[12px] text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {s.displayDate}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-label text-[14px] font-semibold text-light-on-surface">
                            {s.customer}
                          </span>
                          <span className="font-body text-[12px] text-light-on-surface-variant">
                            {s.priceList}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 font-body text-[13px] text-light-on-surface">
                        {s.items.map((i) => `${i.qty} und ${i.sku}`).join(' + ')}
                      </td>
                      <td className="px-6 py-3.5 font-body text-[12px] text-light-on-surface-variant whitespace-nowrap">
                        {s.warehouse} · {s.paymentMethod}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums font-semibold text-light-on-surface whitespace-nowrap">
                        {formatCOP(s.total)}
                      </td>
                      <td className="px-6 py-3.5">
                        {pending > 0 ? (
                          <StatusPill tone="danger">
                            Saldo {formatCOP(pending)}
                          </StatusPill>
                        ) : (
                          <StatusPill tone="success">Pagada</StatusPill>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        {pending > 0 ? (
                          <button
                            type="button"
                            onClick={() => onRegisterPayment(s)}
                            className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-[12px] font-semibold text-light-primary hover:bg-light-surface-container"
                          >
                            Abonar
                          </button>
                        ) : (
                          <span className="font-body text-[12px] text-light-on-surface-variant">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
