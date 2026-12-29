import { FormEvent, useState } from 'react';
import { Plus, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { AppState, TeamMember, UserRole } from '../types';
import { StatusPill } from './StatusPill';

interface UsuariosViewProps {
  state: AppState;
  onAddMember: (member: Omit<TeamMember, 'id' | 'active' | 'lastAccess'>) => void;
  onToggleMemberActive: (id: string) => void;
  onChangeActiveRole: (role: UserRole) => void;
  onResetDemoData: () => void;
}

const ROLE_PERMISSIONS: { role: UserRole; scope: string; modules: string }[] = [
  {
    role: 'Admin · Dueña',
    scope: 'Acceso total y configuración',
    modules: 'Inicio, Bodega, Tostión, Ventas, Finanzas, Usuarios',
  },
  {
    role: 'Operador Bodega',
    scope: 'Entradas, traslados y recepción de lotes',
    modules: 'Inicio, Bodega, Tostión',
  },
  {
    role: 'Comercializador',
    scope: 'Ventas, listas de precios y abonos',
    modules: 'Inicio, Ventas, consulta de Bodega',
  },
];

export function UsuariosView({
  state,
  onAddMember,
  onToggleMemberActive,
  onChangeActiveRole,
  onResetDemoData,
}: UsuariosViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('Operador Bodega');
  const [location, setLocation] = useState<'Ed. Ara' | 'La Joya' | 'Ambas'>('Ed. Ara');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddMember({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '300 000 0000',
      role,
      location,
    });
    setName('');
    setEmail('');
    setPhone('');
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Summary Card */}
      <section className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[24px] leading-8 font-bold text-light-on-surface">
              Usuarios y roles
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant">
              Gestión del equipo operativo en Bucaramanga y permisos del sistema
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-[12px] font-semibold text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restablecer datos</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Invitar usuario</span>
            </button>
          </div>
        </header>

        {/* Permissions Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-light-outline-variant">
          {ROLE_PERMISSIONS.map((item) => {
            const isActive = state.activeRole === item.role;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => onChangeActiveRole(item.role)}
                className={`text-left p-4 rounded-xl border transition-colors flex flex-col gap-1.5 ${
                  isActive
                    ? 'bg-light-surface-container-lowest border-light-primary'
                    : 'bg-light-surface-container-lowest/60 border-light-outline-variant hover:bg-light-surface-container-lowest'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-light-on-surface">
                    <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    {item.role}
                  </span>
                  {isActive && <StatusPill tone="success">Activo</StatusPill>}
                </div>
                <span className="font-body text-[12px] text-light-on-surface-variant">
                  {item.scope}
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant/90">
                  {item.modules}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Add Member Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-primary/40 rounded-2xl p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[16px] font-bold text-light-on-surface">
              Nuevo integrante del equipo
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container-low"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre completo"
              className="rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-[13px]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@confinesdelatierra.co"
              className="rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-[13px]"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Teléfono"
              className="rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-[13px]"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-[13px]"
            >
              <option value="Admin · Dueña">Admin · Dueña</option>
              <option value="Operador Bodega">Operador Bodega</option>
              <option value="Comercializador">Comercializador</option>
            </select>
            <select
              value={location}
              onChange={(e) =>
                setLocation(e.target.value as 'Ed. Ara' | 'La Joya' | 'Ambas')
              }
              className="rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-[13px]"
            >
              <option value="Ed. Ara">Ed. Ara</option>
              <option value="La Joya">La Joya</option>
              <option value="Ambas">Ambas sedes</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container"
            >
              Guardar usuario
            </button>
          </div>
        </form>
      )}

      {/* Team Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Integrante
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Rol
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Localidad
                </th>
                <th className="px-6 py-3 font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Último acceso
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
              {state.teamMembers.map((member) => (
                <tr
                  key={member.id}
                  className="hover:bg-light-surface-container-low/60 transition-colors"
                >
                  <td className="px-6 py-3.5">
                    <div className="flex flex-col">
                      <span className="font-label text-[14px] font-semibold text-light-on-surface">
                        {member.name}
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {member.email} · {member.phone}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 font-body text-[13px] text-light-on-surface">
                    {member.role}
                  </td>
                  <td className="px-6 py-3.5 font-body text-[13px] text-light-on-surface-variant">
                    {member.location}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                    {member.lastAccess}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusPill tone={member.active ? 'success' : 'neutral'}>
                      {member.active ? 'Activo' : 'Inactivo'}
                    </StatusPill>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleMemberActive(member.id)}
                      className="px-3 py-1 rounded-full border border-light-outline-variant font-label text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
                    >
                      {member.active ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
