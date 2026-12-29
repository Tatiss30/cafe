import { Plus, RefreshCw } from 'lucide-react';
import { Account, AccountColorKey } from '../types';
import { formatCOP } from '../utils/format';

export const ACCOUNT_CARD_THEMES: Record<
  AccountColorKey,
  { bg: string; text: string; peek: string; swatchBg: string; label: string }
> = {
  primary: {
    bg: 'bg-light-primary',
    text: 'text-light-on-primary',
    peek: 'bg-light-secondary-container',
    swatchBg: 'bg-light-primary',
    label: 'Terracota',
  },
  secondary: {
    bg: 'bg-light-secondary',
    text: 'text-light-on-secondary',
    peek: 'bg-light-surface-container-high',
    swatchBg: 'bg-light-secondary',
    label: 'Oliva',
  },
  tertiary: {
    bg: 'bg-light-tertiary',
    text: 'text-light-on-tertiary',
    peek: 'bg-light-surface-container',
    swatchBg: 'bg-light-tertiary',
    label: 'Ámbar',
  },
  espresso: {
    bg: 'bg-light-inverse-surface',
    text: 'text-light-inverse-on-surface',
    peek: 'bg-light-surface-container-highest',
    swatchBg: 'bg-light-inverse-surface',
    label: 'Espresso',
  },
  arcilla: {
    bg: 'bg-light-primary-container',
    text: 'text-light-on-primary-container',
    peek: 'bg-light-surface-variant',
    swatchBg: 'bg-light-primary-container',
    label: 'Arcilla',
  },
};

interface AccountCardDeckProps {
  accounts: Account[];
  activeIdx: number;
  onSelectIdx: (idx: number) => void;
  onCycle: () => void;
  onOpenAddModal: () => void;
}

export function AccountCardDeck({
  accounts,
  activeIdx,
  onSelectIdx,
  onCycle,
  onOpenAddModal,
}: AccountCardDeckProps) {
  const safeIdx = activeIdx < accounts.length ? activeIdx : 0;
  const activeAccount = accounts[safeIdx] || accounts[0];
  const theme = ACCOUNT_CARD_THEMES[activeAccount?.color || 'primary'];
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
      <header className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-headline text-[16px] leading-6 font-bold text-light-on-surface">
            Cuentas activas
          </h2>
          <p className="font-body text-[12px] leading-4 text-light-on-surface-variant tabular-nums">
            Total:{' '}
            <strong className="text-light-on-surface font-semibold">
              {formatCOP(totalBalance)}
            </strong>
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Cuenta</span>
        </button>
      </header>

      {/* Stacked Card Visual */}
      <div className="relative pt-3">
        {/* Back Card Peek */}
        <div
          className={`mx-3 h-6 rounded-t-2xl ${theme.peek} border border-b-0 border-light-outline-variant transition-colors duration-150`}
        />

        {/* Cycle Button */}
        <button
          type="button"
          onClick={onCycle}
          aria-label="Cambiar tarjeta activa"
          title="Cambiar cuenta"
          className="absolute top-0 left-1/2 -translate-x-1/2 z-10 w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Active Account Card */}
        {activeAccount && (
          <div
            className={`relative rounded-2xl p-5 ${theme.bg} ${theme.text} flex flex-col justify-between gap-4 transition-colors duration-150`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-[16px] leading-6 font-bold truncate">
                {activeAccount.name}
              </span>
              <span className="font-mono text-[12px] leading-4 font-medium opacity-90 shrink-0">
                {activeAccount.type}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="font-body text-[12px] leading-4 opacity-80">
                Saldo disponible
              </span>
              <span className="font-headline text-[24px] leading-8 tracking-[-0.25px] font-bold tabular-nums">
                {formatCOP(activeAccount.balance)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="font-mono text-[12px] leading-4 opacity-90 tabular-nums truncate">
                {activeAccount.ref}
              </span>
              <span className="inline-flex items-center shrink-0" aria-hidden="true">
                <span className="w-4 h-4 rounded-full bg-light-tertiary-container opacity-90" />
                <span className="w-4 h-4 rounded-full bg-light-on-primary opacity-75 -ml-1.5" />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Account Switcher Pills */}
      <div
        className="flex flex-wrap items-center gap-1.5 max-h-20 overflow-y-auto"
        role="tablist"
        aria-label="Seleccionar cuenta"
      >
        {accounts.map((acc, idx) => {
          const isActive = idx === safeIdx;
          return (
            <button
              key={acc.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectIdx(idx)}
              className={`px-3 py-1 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                isActive
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container'
              }`}
            >
              {acc.name.split(' ')[0]}
            </button>
          );
        })}
      </div>
    </article>
  );
}
