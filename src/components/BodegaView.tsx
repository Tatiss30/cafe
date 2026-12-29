import { useState } from 'react';
import { ArrowLeftRight, Plus, Search } from 'lucide-react';
import { AppState } from '../types';
import { formatCOP } from '../utils/format';
import { StatusPill } from './StatusPill';

interface BodegaViewProps {
  state: AppState;
  onOpenTransfer: (mode: 'traslado' | 'entrada') => void;
}

export function BodegaView({ state, onOpenTransfer }: BodegaViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Todas' | 'Grano' | 'Molido' | 'Drips'>('Todas');

  const totalAra = state.products.reduce((sum, p) => sum + p.ara, 0);
  const totalJoya = state.products.reduce((sum, p) => sum + p.joya, 0);
  const totalGlobal = totalAra + totalJoya + state.extraGlobalStock;
  const lowCount = state.products.filter((p) => p.ara + p.joya <= p.minStock).length;
  const inventoryValue = state.products.reduce(
    (sum, p) => sum + (p.ara + p.joya) * p.realCost,
    0
  );

  const filteredProducts = state.products.filter((p) => {
    const matchesCat = category === 'Todas' || p.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const warehouseMoves = state.activities.filter((a) => a.module === 'Bodega');

  return (
    <div className="flex flex-col gap-6">
      {/* Header Summary Card */}
      <section className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[24px] leading-8 font-bold text-light-on-surface">
              Bodega e inventario
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              Control de existencias por presentación en Edificio Ara y La Joya
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenTransfer('entrada')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Entrada</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenTransfer('traslado')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              <span>Trasladar</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-light-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Inventario global
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {totalGlobal} und
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              {state.products.length} presentaciones activas
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Edificio Ara
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {totalAra} und
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Bodega principal despacho
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              La Joya
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {totalJoya} und
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              Reserva y punto de apoyo
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Valor a costo real
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {formatCOP(inventoryValue)}
            </span>
            <span className="font-body text-[12px] text-light-tertiary tabular-nums">
              {lowCount} {lowCount === 1 ? 'SKU en mínimo' : 'SKUs en mínimo'}
            </span>
          </div>
        </div>
      </section>

      {/* Filter & Full Inventory Table */}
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
              placeholder="Buscar por nombre o SKU..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-body text-[13px] text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['Todas', 'Grano', 'Molido', 'Drips'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors ${
                  category === cat
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {cat}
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
                    Producto / SKU
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Línea
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Ed. Ara
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    La Joya
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Global
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Costo real
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredProducts.map((p) => {
                  const global = p.ara + p.joya;
                  const tone =
                    global < p.minStock ? 'danger' : global === p.minStock ? 'warning' : 'success';
                  const label =
                    global < p.minStock
                      ? 'Bajo mínimo'
                      : global === p.minStock
                      ? 'En mínimo'
                      : 'Óptimo';
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-label text-[14px] font-semibold text-light-on-surface">
                            {p.name}
                          </span>
                          <span className="font-mono text-[12px] text-light-on-surface-variant">
                            {p.sku} · Mín {p.minStock}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 font-body text-[13px] text-light-on-surface-variant">
                        {p.category}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface">
                        {p.ara} und
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface">
                        {p.joya} und
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums font-semibold text-light-on-surface">
                        {global} und
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface-variant">
                        {formatCOP(p.realCost)}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusPill tone={tone}>{label}</StatusPill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Warehouse Movement History */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
          Historial de bodega
        </h2>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Fecha
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Tipo
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Detalle
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Ruta
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Cant.
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {warehouseMoves.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center font-body text-[14px] text-light-on-surface-variant"
                    >
                      Aún no hay movimientos de bodega registrados.
                    </td>
                  </tr>
                ) : (
                  warehouseMoves.map((m) => (
                    <tr key={m.id} className="hover:bg-light-surface-container-low/60">
                      <td className="px-6 py-3 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                        {m.date}
                      </td>
                      <td className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface">
                        {m.typeLabel}
                      </td>
                      <td className="px-6 py-3 font-body text-[13px] text-light-on-surface">
                        {m.detail}
                      </td>
                      <td className="px-6 py-3 font-body text-[12px] text-light-on-surface-variant">
                        {m.locationOrAccount}
                      </td>
                      <td className="px-6 py-3 font-mono text-[12px] text-right tabular-nums text-light-on-surface">
                        {m.valueLabel}
                      </td>
                      <td className="px-6 py-3">
                        <StatusPill tone={m.statusTone}>{m.status}</StatusPill>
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
