import React from 'react';
import { AlertCircle, Info } from 'lucide-react';

export function Container({
  children,
  className = '',
  narrow = false,
}: {
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
}) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${
        narrow ? 'max-w-3xl' : 'max-w-6xl'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Section({
  children,
  className = '',
  id,
  ariaLabelledBy,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  ariaLabelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={`py-12 sm:py-16 lg:py-20 ${className}`}
    >
      {children}
    </section>
  );
}

export function Surface({
  children,
  className = '',
  muted = false,
}: {
  children: React.ReactNode;
  className?: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 ${
        muted
          ? 'bg-slate-50 dark:bg-[#10141D]'
          : 'bg-white dark:bg-[#10141D]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <hr
      className={`border-0 border-t border-slate-200 dark:border-slate-800 ${className}`}
    />
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizes =
    size === 'lg'
      ? 'min-h-[48px] px-6 py-3 text-sm sm:text-base'
      : 'min-h-[44px] px-4 py-2 text-sm';

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-slate-900 text-white hover:bg-slate-800 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500',
    secondary:
      'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#161C28] dark:text-slate-100 dark:hover:bg-slate-800',
    ghost:
      'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Eyebrow({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-xs font-medium tracking-wide text-blue-700 dark:text-blue-400 ${className}`}
    >
      {children}
    </p>
  );
}

export function DisclosureNotice({
  title,
  body,
  tone = 'neutral',
  className = '',
}: {
  title: string;
  body: string;
  tone?: 'neutral' | 'caution';
  className?: string;
}) {
  const Icon = tone === 'caution' ? AlertCircle : Info;
  return (
    <div
      role="note"
      className={`rounded-xl border p-4 sm:p-5 ${
        tone === 'caution'
          ? 'border-amber-300/80 bg-amber-50/70 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/25 dark:text-amber-100'
          : 'border-slate-200 bg-slate-50/80 text-slate-800 dark:border-slate-800 dark:bg-[#10141D] dark:text-slate-200'
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            tone === 'caution'
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-blue-700 dark:text-blue-400'
          }`}
          aria-hidden="true"
        />
        <div className="space-y-1 text-sm leading-relaxed">
          <p className="font-semibold">{title}</p>
          <p className="text-slate-600 dark:text-slate-300">{body}</p>
        </div>
      </div>
    </div>
  );
}
