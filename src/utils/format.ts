export const LOGO_URL = '/src/assets/images/confines_logo_1798551966159.jpg';

const MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function formatCOP(amount: number): string {
  const rounded = Math.round(Math.abs(amount));
  const formatted = rounded.toLocaleString('es-CO');
  return amount < 0 ? `−$ ${formatted}` : `$ ${formatted}`;
}

export function formatNumberCO(value: number, decimals = 0): string {
  return value.toLocaleString('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const monthIdx = parseInt(parts[1], 10) - 1;
  return `${parts[2]} ${MONTHS_ES[monthIdx] || parts[1]}`;
}

export function addDaysISO(iso: string, days: number): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function calcMarginPct(price: number, cost: number): number {
  if (price <= 0) return 0;
  return Math.round(((price - cost) / price) * 100);
}

export function todayISO(): string {
  return '2026-12-10';
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
