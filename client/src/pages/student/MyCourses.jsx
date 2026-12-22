import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Compass, Video } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, StatCard } from '../../components/DashboardShell';
import CourseThumb from '../../components/CourseThumb';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { dateFmt, formatNextClassIst } from '../../utils/format';

export default function MyCourses() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => api.myEnrollments(), []);
  const items = data?.enrollments || [];
  const upcomingCount = items.filter((e) => e.nextClass).length;

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]} 👋`}
        text="Check your upcoming live classes and join on time."
        action={<Link to="/courses" className="btn-primary"><Compass className="h-4 w-4" /> Browse courses</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={BookOpen} label="Enrolled courses" value={items.length} />
        <StatCard icon={Calendar} label="Upcoming live classes" value={upcomingCount} tone="green" />
      </div>

      <h2 className="mb-4 mt-10 text-xl font-bold">My courses</h2>
      {loading && <Spinner label="Loading your courses…" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="You haven't enrolled in any course yet"
          text="Find a course that matches your goals and join live classes."
          action={<Link to="/courses" className="btn-primary">Explore courses</Link>}
        />
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {items.map((e) => (
          <article key={e._id} className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
            <CourseThumb course={e.course} className="aspect-[16/9] w-full" />
            <div className="flex flex-1 flex-col p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{e.course.category}</p>
              <h3 className="mt-1 text-lg font-bold leading-snug">{e.course.title}</h3>
              <p className="mt-1 text-xs text-navy-400">Instructor: {e.course.instructor?.name} · Enrolled {dateFmt(e.enrolledAt)}</p>
              <div className="mt-4 rounded-xl bg-navy-50/70 px-3.5 py-2.5 text-xs font-semibold text-navy-700">
                {e.nextClass ? (
                  <p className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                    <span>Next class: {formatNextClassIst(e.nextClass.startsAt)}</span>
                  </p>
                ) : (
                  <p className="text-navy-400">Class schedule will be shared soon.</p>
                )}
              </div>
              <Link to={`/dashboard/learn/${e.course._id}`} className="btn-primary mt-5">
                <Video className="h-4 w-4" /> View live classes
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
