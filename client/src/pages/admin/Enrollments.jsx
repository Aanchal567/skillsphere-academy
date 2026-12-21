import { useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { PageHeader } from '../../components/DashboardShell';
import { ProgressBar } from '../../components/ui';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { dateFmt, inr } from '../../utils/format';

export default function Enrollments() {
  const [course, setCourse] = useState('');
  const courses = useAsync(() => api.admin.courses(), []);
  const { data, loading, error, reload } = useAsync(() => api.admin.enrollments(course), [course]);
  const items = data?.enrollments || [];

  return (
    <>
      <PageHeader
        title="Enrollments"
        text={`${data?.count ?? 0} enrollment${data?.count === 1 ? '' : 's'}`}
        action={
          <select value={course} onChange={(e) => setCourse(e.target.value)} className="input !w-auto font-semibold" aria-label="Filter by course">
            <option value="">All courses</option>
            {courses.data?.courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
          </select>
        }
      />
      {loading && <Spinner />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && items.length === 0 && <EmptyState icon={ClipboardList} title="No enrollments yet" text="Enrollments are created only after a payment is verified." />}
      {items.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-navy-100 bg-navy-50/60 text-xs font-extrabold uppercase tracking-wider text-navy-400">
              <tr><th className="px-5 py-3">Student</th><th className="px-3 py-3">Course</th><th className="px-3 py-3">Paid</th><th className="px-3 py-3">Progress</th><th className="px-5 py-3">Enrolled</th></tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {items.map((e) => (
                <tr key={e._id} className="hover:bg-navy-50/40">
                  <td className="px-5 py-3"><p className="font-bold">{e.user.name}</p><p className="text-xs text-navy-400">{e.user.email}</p></td>
                  <td className="max-w-[240px] truncate px-3 py-3 text-navy-700">{e.course.title}</td>
                  <td className="px-3 py-3 font-bold">{e.amountPaid ? inr(e.amountPaid) : 'Free'}</td>
                  <td className="px-3 py-3"><div className="flex w-36 items-center gap-2"><ProgressBar value={e.progress} /><span className="text-xs font-bold text-navy-500">{e.progress}%</span></div></td>
                  <td className="px-5 py-3 text-navy-600">{dateFmt(e.enrolledAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
