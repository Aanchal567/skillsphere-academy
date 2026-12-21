import { Link } from 'react-router-dom';
import { IndianRupee, Users, BookOpen, ShoppingCart, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { PageHeader, StatCard } from '../../components/DashboardShell';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { inr, dateFmt } from '../../utils/format';

export function MonthlyChart({ data }) {
  const max = Math.max(...data.map((d) => d.revenue), 1);
  return (
    <div className="flex h-52 items-end gap-3 sm:gap-5" role="img" aria-label="Monthly revenue for the last six months">
      {data.map((d) => (
        <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
          <span className="text-[11px] font-bold text-navy-400 opacity-0 transition group-hover:opacity-100">{inr(d.revenue)}</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-lg bg-gradient-to-t from-brand-700 to-brand-400 transition-all group-hover:from-brand-800"
              style={{ height: `${Math.max((d.revenue / max) * 100, d.revenue ? 4 : 1.5)}%`, opacity: d.revenue ? 1 : 0.25 }}
            />
          </div>
          <span className="text-xs font-bold text-navy-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  const { data, loading, error, reload } = useAsync(() => api.admin.stats(), []);
  if (loading) return <Spinner label="Loading dashboard…" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const s = data.stats;

  return (
    <>
      <PageHeader title="Admin overview" text="A snapshot of your academy." action={<Link to="/admin/courses/new" className="btn-primary">+ New course</Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={IndianRupee} label="Total revenue" value={inr(s.totalRevenue)} tone="green" />
        <StatCard icon={ShoppingCart} label="Paid sales" value={s.totalSales} />
        <StatCard icon={Users} label="Students" value={s.totalStudents} tone="amber" />
        <StatCard icon={BookOpen} label="Courses" value={`${s.publishedCourses}/${s.totalCourses} live`} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="card p-6">
          <h2 className="text-lg font-bold">Revenue, last 6 months</h2>
          <p className="mb-6 text-xs text-navy-400">Based on verified payments only.</p>
          <MonthlyChart data={s.monthly} />
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Revenue by course</h2>
            <Link to="/admin/sales" className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline">All sales <ArrowRight className="h-3 w-3" /></Link>
          </div>
          {s.revenueByCourse.length === 0 ? (
            <p className="mt-6 text-sm text-navy-400">No paid sales yet.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {s.revenueByCourse.map((c) => (
                <li key={c.courseId}>
                  <div className="flex justify-between gap-3 text-sm"><span className="truncate font-bold">{c.title}</span><span className="shrink-0 font-bold text-navy-900">{inr(c.revenue)}</span></div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-navy-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(c.revenue / s.revenueByCourse[0].revenue) * 100}%` }} /></div>
                  <p className="mt-1 text-xs text-navy-400">{c.sales} sale{c.sales === 1 ? '' : 's'}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent enrollments</h2>
          <Link to="/admin/enrollments" className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline">View all <ArrowRight className="h-3 w-3" /></Link>
        </div>
        {s.recentEnrollments.length === 0 ? (
          <div className="mt-4"><EmptyState title="No enrollments yet" text="Enrollments appear here after a verified payment." /></div>
        ) : (
          <ul className="mt-4 divide-y divide-navy-100">
            {s.recentEnrollments.map((e) => (
              <li key={e._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div className="min-w-0"><p className="font-bold">{e.user.name}</p><p className="truncate text-xs text-navy-400">{e.user.email}</p></div>
                <p className="min-w-0 truncate text-navy-600">{e.course.title}</p>
                <p className="text-xs text-navy-400">{dateFmt(e.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
