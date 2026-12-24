import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-[#176B4D] text-white hover:bg-[#104B38]',
    secondary: 'bg-[#E7F4ED] text-[#104B38] hover:bg-[#d7ebdf]',
    outline: 'border border-[#E1E9E3] bg-white text-[#192820] hover:bg-[#EEF3EF]',
    ghost: 'text-[#58665E] hover:bg-[#EEF3EF] hover:text-[#192820]',
    danger: 'bg-[#FDF2F2] text-[#B83E3E] border border-[#F3D1D1] hover:bg-[#fae4e4]',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm font-semibold',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-[#E1E9E3] bg-white ${className}`}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'primary' | 'neutral' | 'warning' | 'error' | 'info' | 'demo' | 'accent';
  className?: string;
}) {
  const styles = {
    primary: 'bg-[#E7F4ED] text-[#104B38]',
    neutral: 'bg-[#EEF3EF] text-[#58665E]',
    warning: 'bg-[#FDF5E7] text-[#8E5B0C]',
    error: 'bg-[#FDECEC] text-[#B83E3E]',
    info: 'bg-[#EAF3F8] text-[#1F5A7A]',
    demo: 'bg-[#FCF3E1] text-[#8C5B0B]',
    accent: 'bg-[#C7E98B]/50 text-[#192820]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${styles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Alert({
  tone = 'info',
  title,
  children,
  className = '',
}: {
  tone?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    info: { box: 'bg-[#EDF4F8] border-[#D3E3EC] text-[#1E4F6B]', icon: <Info className="h-4 w-4 shrink-0 text-[#2D7398]" /> },
    warning: { box: 'bg-[#FDF6E8] border-[#F0DEC0] text-[#7D4F09]', icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#C88924]" /> },
    error: { box: 'bg-[#FDF0F0] border-[#F2CCCC] text-[#942F2F]', icon: <AlertCircle className="h-4 w-4 shrink-0 text-[#B83E3E]" /> },
    success: { box: 'bg-[#E7F4ED] border-[#CBE5D6] text-[#104B38]', icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1A7A56]" /> },
  };
  const s = styles[tone];
  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${s.box} ${className}`}>
      <div className="mt-0.5">{s.icon}</div>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="text-[13px] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D3DED6] bg-white px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3EF] text-[#176B4D]">
        {icon}
      </div>
      <h3 className="font-display text-base font-semibold text-[#192820]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#58665E]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#192820]/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E1E9E3] bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <h3 id="confirm-dialog-title" className="font-display text-lg font-bold text-[#192820]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-[#58665E] hover:bg-[#EEF3EF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#58665E]">{description}</p>
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="animate-pulse flex items-center gap-3 rounded-xl border border-[#E1E9E3] bg-white p-4">
      <div className="h-10 w-10 rounded-xl bg-[#EEF3EF]" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-1/3 rounded bg-[#EEF3EF]" />
        <div className="h-3 w-2/3 rounded bg-[#EEF3EF]" />
      </div>
    </div>
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8F6] p-6">
          <Card className="max-w-md p-6 text-center">
            <h2 className="font-display text-xl font-bold text-[#192820]">Something went wrong</h2>
            <p className="mt-2 text-sm text-[#58665E]">
              {this.state.message || 'An unexpected rendering error occurred.'}
            </p>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              Reload Page
            </Button>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}
