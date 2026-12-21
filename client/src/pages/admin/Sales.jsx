import { Receipt, IndianRupee } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { PageHeader, StatCard } from '../../components/DashboardShell';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { dateFmt, inr } from '../../utils/format';

export default function Sales() {
  const { data, loading, error, reload } = useAsync(() => api.admin.payments(), []);
  const payments = data?.payments || [];
  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <PageHeader title="Sales and revenue" text="Every row is a payment verified by the backend." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard icon={IndianRupee} label="Total revenue" value={inr(total)} tone="green" />
        <StatCard icon={Receipt} label="Paid orders" value={payments.length} />
      </div>
      {loading && <Spinner />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && payments.length === 0 && <EmptyState icon={Receipt} title="No paid sales yet" text="Verified Razorpay payments will be listed here." />}
      {payments.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-navy-100 bg-navy-50/60 text-xs font-extrabold uppercase tracking-wider text-navy-400">
              <tr><th className="px-5 py-3">Date</th><th className="px-3 py-3">Student</th><th className="px-3 py-3">Course</th><th className="px-3 py-3">Payment ID</th><th className="px-5 py-3 text-right">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {payments.map((p) => (
                <tr key={p._id} className="hover:bg-navy-50/40">
                  <td className="px-5 py-3 text-navy-600">{dateFmt(p.paidAt)}</td>
                  <td className="px-3 py-3"><p className="font-bold">{p.user?.name || 'Deleted user'}</p><p className="text-xs text-navy-400">{p.user?.email}</p></td>
                  <td className="max-w-[220px] truncate px-3 py-3">{p.course?.title || 'Deleted course'}</td>
                  <td className="px-3 py-3 font-mono text-xs text-navy-500">{p.razorpayPaymentId || '-'}</td>
                  <td className="px-5 py-3 text-right font-bold">{inr(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
