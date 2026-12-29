import {
  ChevronLeft,
  ChevronRight,
  Flame,
  LayoutDashboard,
  Menu,
  Package,
  Store,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { NavModule, UserRole } from '../types';
import { LOGO_URL } from '../utils/format';

interface SidebarProps {
  activeModule: NavModule;
  onSelectModule: (module: NavModule) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
}

const NAV_ITEMS: { id: NavModule; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'inicio', label: 'Inicio', icon: LayoutDashboard },
  { id: 'bodega', label: 'Bodega', icon: Package },
  { id: 'tostion', label: 'Tostión', icon: Flame },
  { id: 'ventas', label: 'Ventas', icon: Store },
  { id: 'finanzas', label: 'Finanzas', icon: Wallet },
  { id: 'usuarios', label: 'Usuarios', icon: Users },
];

const ROLES: UserRole[] = [
  'Admin · Dueña',
  'Operador Bodega',
  'Comercializador',
];

export function Sidebar({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onToggleMobile,
  activeRole,
  onChangeRole,
}: SidebarProps) {
  return (
    <aside
      data-collapsed={String(collapsed)}
      className={`relative bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant shrink-0 flex flex-col justify-between transition-all duration-150 ${
        collapsed ? 'lg:w-20' : 'lg:w-72'
      }`}
    >
      {/* Desktop Collapse Button on Sidebar Edge */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expandir panel lateral' : 'Contraer panel lateral'}
        aria-expanded={!collapsed}
        title="Contraer o expandir menú"
        className="hidden lg:inline-flex absolute -right-3.5 top-6 z-30 w-7 h-7 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface-variant items-center justify-center shadow-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        ) : (
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      <div className="p-4 flex flex-col gap-5">
        {/* Brand Row */}
        <div
          className={`flex items-center gap-3 ${
            collapsed ? 'lg:justify-center justify-between' : 'justify-between lg:justify-start'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectModule('inicio')}
            className="flex items-center gap-3 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg"
          >
            <div className="w-11 h-11 rounded-full overflow-hidden border border-light-outline-variant bg-light-surface shrink-0 flex items-center justify-center">
              <img
                src={LOGO_URL}
                alt="Logo Confines de la Tierra"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.6]"
              />
            </div>
            <div className={`flex flex-col gap-0.5 min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="font-headline text-[16px] leading-[1.2] font-bold text-light-on-surface whitespace-nowrap">
                Confines de la Tierra
              </span>
              <span className="font-body text-[12px] leading-4 text-light-on-surface-variant whitespace-nowrap">
                Bucaramanga · Tostadora
              </span>
            </div>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={onToggleMobile}
            aria-label={mobileOpen ? 'Ocultar menú' : 'Mostrar menú'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Vertical Module Navigation */}
        <nav
          aria-label="Módulos del sistema"
          className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-1.5`}
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectModule(id);
                  if (mobileOpen) onToggleMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                title={label}
                className={`flex items-center gap-3 py-2.5 rounded-full font-label text-[12px] leading-4 tracking-[0.25px] font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  collapsed ? 'lg:justify-center lg:px-0 px-3.5' : 'px-3.5'
                } ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                <span className={collapsed ? 'lg:hidden' : ''}>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Role Selector */}
      <div className="hidden lg:flex p-4 border-t border-light-outline-variant">
        <div
          className={`w-full flex items-center gap-1.5 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant ${
            collapsed ? 'justify-center px-0' : 'px-3'
          }`}
        >
          <User
            className="w-4 h-4 text-light-on-surface-variant shrink-0"
            aria-hidden="true"
          />
          <select
            aria-label="Rol activo"
            value={activeRole}
            onChange={(e) => onChangeRole(e.target.value as UserRole)}
            className={`w-full bg-transparent border-0 p-0 pr-1 font-label text-[12px] font-semibold text-light-on-surface focus:outline-none cursor-pointer ${
              collapsed ? 'hidden' : ''
            }`}
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>
      </div>
    </aside>
  );
}
