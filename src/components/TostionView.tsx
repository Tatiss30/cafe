import { useState } from 'react';
import { CheckCircle2, Flame, Plus } from 'lucide-react';
import { AppState, RoastBatch } from '../types';
import { formatCOP, formatNumberCO, formatShortDate } from '../utils/format';
import { StatusPill } from './StatusPill';

interface TostionViewProps {
  state: AppState;
  onOpenNewRoast: () => void;
  onReceiveBatch: (batchId: string, roastedKg: number) => void;
}

export function TostionView({
  state,
  onOpenNewRoast,
  onReceiveBatch,
}: TostionViewProps) {
  const [receivingBatch, setReceivingBatch] = useState<RoastBatch | null>(null);
  const [roastedInput, setRoastedInput] = useState('');

  const sentBatches = state.roastBatches.filter((b) => b.status !== 'Recibida');
  const receivedBatches = state.roastBatches.filter((b) => b.status === 'Recibida');
  const totalGreenSent = state.roastBatches.reduce((sum, b) => sum + b.greenKg, 0);
  const totalRoasted = receivedBatches.reduce((sum, b) => sum + (b.roastedKg || 0), 0);
  const avgLoss =
    receivedBatches.length > 0
      ? Math.round(
          receivedBatches.reduce((sum, b) => sum + (b.lossPct || 0), 0) /
            receivedBatches.length
        )
      : 0;

  const openReceive = (batch: RoastBatch) => {
    setReceivingBatch(batch);
    setRoastedInput(String(Math.round(batch.greenKg * 0.75 * 100) / 100));
  };

  const confirmReceive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingBatch) return;
    const val = parseFloat(roastedInput);
    if (Number.isNaN(val) || val <= 0) return;
    onReceiveBatch(receivingBatch.id, val);
    setReceivingBatch(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Summary Card */}
      <section className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[24px] leading-8 font-bold text-light-on-surface">
              Tostión y maquila
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              Seguimiento de lotes enviados a ALMACAFE, mermas y rendimiento en café tostado
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewRoast}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Enviar lote</span>
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-light-outline-variant">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Lotes en curso
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {sentBatches.length}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
              {sentBatches.reduce((s, b) => s + b.greenKg, 0)} kg verde en maquila
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Café tostado recibido
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {formatNumberCO(totalRoasted, 2)} kg
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
              De {totalGreenSent} kg verde acumulados
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Merma promedio
            </span>
            <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
              {avgLoss}%
            </span>
            <span className="font-body text-[12px] text-light-secondary">
              Rango objetivo: 20% – 25%
            </span>
          </div>
        </div>
      </section>

      {/* Active Batches Cards */}
      {sentBatches.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
            Lotes en maquila
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sentBatches.map((batch) => (
              <article
                key={batch.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center shrink-0">
                      <Flame className="w-4 h-4 text-light-tertiary" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-mono text-[15px] font-semibold text-light-on-surface">
                        {batch.code}
                      </h3>
                      <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                        {batch.origin}
                      </p>
                    </div>
                  </div>
                  <StatusPill tone="warning">{batch.status}</StatusPill>
                </div>

                <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-light-outline-variant">
                  <div>
                    <span className="block font-body text-[11px] text-light-on-surface-variant">
                      Café verde
                    </span>
                    <span className="font-mono text-[13px] font-semibold tabular-nums text-light-on-surface">
                      {batch.greenKg} kg
                    </span>
                  </div>
                  <div>
                    <span className="block font-body text-[11px] text-light-on-surface-variant">
                      Envío
                    </span>
                    <span className="font-mono text-[13px] tabular-nums text-light-on-surface">
                      {formatShortDate(batch.sendDate)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-body text-[11px] text-light-on-surface-variant">
                      Entrega aprox.
                    </span>
                    <span className="font-mono text-[13px] font-semibold tabular-nums text-light-secondary">
                      {formatShortDate(batch.etaDate)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Tostadora: <strong className="text-light-on-surface">{batch.roaster}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => openReceive(batch)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-[12px] font-semibold hover:opacity-90 transition-opacity"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Registrar recepción</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Receive Batch Inline Panel */}
      {receivingBatch && (
        <form
          onSubmit={confirmReceive}
          className="bg-light-surface-container-low border border-light-primary/40 rounded-2xl p-5 flex flex-wrap items-end gap-4"
        >
          <div className="flex-1 min-w-[200px]">
            <p className="font-headline text-[15px] font-bold text-light-on-surface">
              Recibir lote {receivingBatch.code}
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Café verde enviado: {receivingBatch.greenKg} kg · Se calculará la merma real.
            </p>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-on-surface">
              Kg tostado recibido
            </span>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={roastedInput}
              onChange={(e) => setRoastedInput(e.target.value)}
              className="w-36 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest font-mono text-[13px] px-3 py-2 text-right tabular-nums"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReceivingBatch(null)}
              className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
            >
              Confirmar
            </button>
          </div>
        </form>
      )}

      {/* Historical Batches Table */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
          Historial de lotes
        </h2>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Lote / Origen
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Tostadora
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Verde (kg)
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Tostado (kg)
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Merma
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Costo maquila
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {state.roastBatches.map((b) => (
                  <tr
                    key={b.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-mono text-[13px] font-semibold text-light-on-surface">
                          {b.code}
                        </span>
                        <span className="font-body text-[12px] text-light-on-surface-variant">
                          {b.origin}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 font-body text-[13px] text-light-on-surface">
                      {b.roaster}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface">
                      {formatNumberCO(b.greenKg, 0)} kg
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface">
                      {b.roastedKg !== undefined ? `${formatNumberCO(b.roastedKg, 2)} kg` : '—'}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface-variant">
                      {b.lossPct !== undefined ? `${b.lossPct}%` : '—'}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[13px] text-right tabular-nums text-light-on-surface-variant">
                      {b.maquilaCost ? formatCOP(b.maquilaCost) : '—'}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusPill tone={b.status === 'Recibida' ? 'success' : 'warning'}>
                        {b.status}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
