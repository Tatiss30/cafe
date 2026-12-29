import { ReactNode } from 'react';

type Tone = 'success' | 'warning' | 'danger' | 'neutral';

const TONE_CLASSES: Record<Tone, string> = {
  success: 'bg-light-secondary-container text-light-on-secondary-container',
  warning: 'bg-light-surface-container-high text-light-tertiary',
  danger: 'bg-light-error-container text-light-on-error-container',
  neutral: 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant',
};

interface StatusPillProps {
  tone: Tone;
  children: ReactNode;
  className?: string;
}

export function StatusPill({ tone, children, className = '' }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-[12px] leading-4 tracking-[0.25px] font-semibold whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
