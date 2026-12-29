import { Plus } from 'lucide-react';
import { AppState } from '../types';
import { calcMarginPct, formatCOP } from '../utils/format';
import { AccountCardDeck } from './AccountCardDeck';
import { StatusPill } from './StatusPill';

interface FinanzasViewProps {
  state: AppState;
  onSelectAccountIdx: (idx: number) => void;
  onCycleAccount: () => void;
  onOpenAddAccount: () => void;
  onOpenFinanceEntry: (kind: 'Gasto' | 'Abono' | 'Ingreso') => void;
}

export function FinanzasView({
  state,
  onSelectAccountIdx,
  onCycleAccount,
  onOpenAddAccount,
  onOpenFinanceEntry,
}: FinanzasViewProps) {
  const totalBalance = state.accounts.reduce((s, a) => s + a.balance, 0);
  const totalExpenses = state.financialEntries
    .filter((e) => e.kind === 'Gasto')
    .reduce((s, e) => s + e.amount, 0);
  const totalIncome = state.financialEntries
    .filter((e) => e.kind === 'Ingreso' || e.kind === 'Abono')
    .reduce((s, e) => s + e.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <article className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-[24px] leading-8 font-bold text-light-on-surface">
                  Finanzas y tesorería
                </h1>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Saldos disponibles, gastos operativos, abonos y rentabilidad por presentación
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenFinanceEntry('Gasto')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Registrar gasto / abono</span>
              </button>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-light-outline-variant">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Liquidez total
                </span>
                <span className="font-headline text-[24px] font-bold text-light-on-surface tabular-nums">
                  {formatCOP(totalBalance)}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  {state.accounts.length} cuentas activas
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Ingresos / abonos
                </span>
                <span className="font-headline text-[24px] font-bold text-light-secondary tabular-nums">
                  {formatCOP(totalIncome)}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  Registros manuales
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Gastos operativos
                </span>
                <span className="font-headline text-[24px] font-bold text-light-error tabular-nums">
                  {formatCOP(totalExpenses)}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  Empaques, papelería, etc.
                </span>
              </div>
            </div>
          </article>

          {/* All accounts breakdown */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-3">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Distribución por cuenta
            </h2>
            <div className="flex flex-col gap-2.5">
              {state.accounts.map((acc, idx) => {
                const pct = totalBalance > 0 ? Math.round((acc.balance / totalBalance) * 100) : 0;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onSelectAccountIdx(idx)}
                    className="w-full text-left p-3.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary/50 transition-colors flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-label text-[14px] font-semibold text-light-on-surface">
                          {acc.name}
                        </span>
                        <span className="ml-2 font-body text-[12px] text-light-on-surface-variant">
                          {acc.type} · {acc.ref}
                        </span>
                      </div>
                      <span className="font-mono text-[14px] font-semibold text-light-on-surface tabular-nums">
                        {formatCOP(acc.balance)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </article>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <AccountCardDeck
            accounts={state.accounts}
            activeIdx={state.activeAccountIdx}
            onSelectIdx={onSelectAccountIdx}
            onCycle={onCycleAccount}
            onOpenAddModal={onOpenAddAccount}
          />

          <article className="flex-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-3">
            <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
              Márgenes por presentación
            </h2>
            <div className="flex flex-col gap-2">
              {state.products.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-label text-[13px] font-semibold text-light-on-surface block">
                      {p.name}
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                      Costo {formatCOP(p.realCost)} · Detal {formatCOP(p.priceDetal)}
                    </span>
                  </div>
                  <StatusPill tone="success">
                    {calcMarginPct(p.priceDetal, p.realCost)}%
                  </StatusPill>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* Financial Ledger */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-[18px] font-semibold text-light-on-surface">
          Libro de movimientos financieros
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
                    Concepto
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Cuenta
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant text-right">
                    Valor
                  </th>
                  <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {state.financialEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-light-surface-container-low/60">
                    <td className="px-6 py-3.5 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {entry.displayDate}
                    </td>
                    <td className="px-6 py-3.5 font-label text-[12px] font-semibold text-light-on-surface">
                      {entry.kind}
                    </td>
                    <td className="px-6 py-3.5 font-body text-[14px] text-light-on-surface">
                      {entry.concept}
                    </td>
                    <td className="px-6 py-3.5 font-body text-[12px] text-light-on-surface-variant">
                      {entry.accountName}
                    </td>
                    <td
                      className={`px-6 py-3.5 font-mono text-[13px] text-right tabular-nums font-medium ${
                        entry.kind === 'Gasto' ? 'text-light-error' : 'text-light-secondary'
                      }`}
                    >
                      {entry.kind === 'Gasto'
                        ? `−${formatCOP(entry.amount)}`
                        : `+${formatCOP(entry.amount)}`}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusPill tone="success">{entry.status}</StatusPill>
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
