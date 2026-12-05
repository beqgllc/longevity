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
      className={`rounded-2xl border border-[#E4DDD0] shadow-[0_1px_2px_rgba(26,29,27,0.03)] dark:border-[#28332E] dark:shadow-none ${
        muted
          ? 'bg-[#F2EDE4]/75 dark:bg-[#1B221F]'
          : 'bg-white dark:bg-[#141917]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <hr
      className={`border-0 border-t border-[#E4DDD0] dark:border-[#28332E] ${className}`}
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
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] dark:focus-visible:outline-[#58B894] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:translate-y-[0.5px]';

  const sizes =
    size === 'lg'
      ? 'min-h-[48px] px-6 py-3 text-sm sm:text-base'
      : 'min-h-[44px] px-4 py-2 text-sm';

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[#1B4D3E] text-[#FAF7F2] hover:bg-[#143B2F] shadow-[0_1px_2px_rgba(27,77,62,0.18)] dark:bg-[#58B894] dark:text-[#0A1410] dark:font-semibold dark:hover:bg-[#6EC7A5]',
    secondary:
      'border border-[#D5CCBC] bg-white text-[#1A1D1B] hover:bg-[#F7F4EE] hover:border-[#BEB3A0] dark:border-[#2E3B35] dark:bg-[#1B221F] dark:text-[#F3F1EB] dark:hover:bg-[#222B27]',
    ghost:
      'text-[#464C48] hover:bg-[#F2EDE4]/80 hover:text-[#1A1D1B] dark:text-[#C9CEC8] dark:hover:bg-[#1B221F] dark:hover:text-[#F3F1EB]',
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
      className={`text-xs font-semibold uppercase tracking-[0.11em] text-[#1B4D3E] dark:text-[#58B894] ${className}`}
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
      className={`rounded-2xl border p-4 sm:p-5 ${
        tone === 'caution'
          ? 'border-[#DFC39D] bg-[#FBF4E9] text-[#3F2A12] dark:border-[#634828] dark:bg-[#231B12] dark:text-[#F3DFC6]'
          : 'border-[#E4DDD0] bg-[#F2EDE4]/60 text-[#1A1D1B] dark:border-[#28332E] dark:bg-[#141917] dark:text-[#F3F1EB]'
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            tone === 'caution'
              ? 'text-[#9A6324] dark:text-[#E0A96D]'
              : 'text-[#1B4D3E] dark:text-[#58B894]'
          }`}
          aria-hidden="true"
        />
        <div className="space-y-1 text-sm leading-relaxed">
          <p className="font-semibold">{title}</p>
          <p
            className={
              tone === 'caution'
                ? 'text-[#5A3F1F] dark:text-[#DFCBB2]'
                : 'text-[#464C48] dark:text-[#C9CEC8]'
            }
          >
            {body}
          </p>
        </div>
      </div>
    </div>
  );
}
