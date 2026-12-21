import { Star } from 'lucide-react';

// isDemo=true marks sample ratings so nobody mistakes them for real reviews.
export default function Rating({ value = 0, count = 0, isDemo = false, size = 'sm' }) {
  const s = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Star className={`${s} fill-amber-400 text-amber-400`} />
      <span className="text-sm font-extrabold text-navy-900">{Number(value).toFixed(1)}</span>
      {count > 0 && <span className="text-xs text-navy-400">({count.toLocaleString('en-IN')})</span>}
      {isDemo && (
        <span className="rounded bg-navy-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-navy-400" title="Sample rating for demonstration">
          Demo
        </span>
      )}
    </div>
  );
}
