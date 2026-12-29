import { Plus } from 'lucide-react';
import { NavModule } from '../types';

interface TopBarProps {
  activeModule: NavModule;
  onOpenQuickModal: () => void;
}

const SUBTITLES: Record<NavModule, string> = {
  inicio: 'Panel administrativo · Mayorista & Tostadora',
  bodega: 'Bodega · Edificio Ara & La Joya',
  tostion: 'Tostión · Control de maquila y mermas',
  ventas: 'Ventas · Listas de precios y cartera',
  finanzas: 'Finanzas · Cuentas, flujo y costos',
  usuarios: 'Usuarios · Equipo y permisos por rol',
};

export function TopBar({ activeModule, onOpenQuickModal }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-label text-[12px] leading-4 tracking-[0.25px] font-semibold text-light-on-surface-variant truncate">
            {SUBTITLES[activeModule]}
          </span>
        </div>

        {activeModule === 'inicio' && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenQuickModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-label text-[12px] leading-4 tracking-[0.25px] font-semibold">
                Registrar
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
