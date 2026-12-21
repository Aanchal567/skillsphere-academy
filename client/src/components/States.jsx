import { AlertTriangle, Inbox, Loader2, RotateCcw } from 'lucide-react';

export function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-16 text-navy-500 ${className}`} role="status">
      <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Spinner />
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-red-100 bg-red-50/60 p-8 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-1 text-sm text-navy-600">{error?.message || 'Please try again.'}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline mt-5">
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-navy-200 bg-navy-50/40 p-10 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      {text && <p className="mt-1 text-sm text-navy-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[16/10]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="skeleton h-5 w-5/6 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-10 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}
