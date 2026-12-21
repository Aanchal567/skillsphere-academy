import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, TrendingUp, PlayCircle, Compass } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, StatCard } from '../../components/DashboardShell';
import CourseThumb from '../../components/CourseThumb';
import { ProgressBar } from '../../components/ui';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { dateFmt } from '../../utils/format';

export default function MyCourses() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => api.myEnrollments(), []);
  const items = data?.enrollments || [];
  const completed = items.filter((e) => e.progress === 100).length;
  const avg = items.length ? Math.round(items.reduce((s, e) => s + e.progress, 0) / items.length) : 0;

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]} 👋`}
        text="Pick up where you left off."
        action={<Link to="/courses" className="btn-primary"><Compass className="h-4 w-4" /> Browse courses</Link>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={BookOpen} label="Enrolled courses" value={items.length} />
        <StatCard icon={CheckCircle2} label="Completed" value={completed} tone="green" />
        <StatCard icon={TrendingUp} label="Average progress" value={`${avg}%`} tone="amber" />
      </div>

      <h2 className="mb-4 mt-10 text-xl font-bold">My courses</h2>
      {loading && <Spinner label="Loading your courses…" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="You haven't enrolled in any course yet"
          text="Find a course that matches your goals and start learning today."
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
              <p className="mt-1 text-xs text-navy-400">Enrolled {dateFmt(e.enrolledAt)} · {e.course.instructor?.name}</p>
              <div className="mt-5">
                <div className="mb-1.5 flex justify-between text-xs font-bold text-navy-600">
                  <span>{e.completedLessons}/{e.course.lessonCount} lessons</span>
                  <span>{e.progress}%</span>
                </div>
                <ProgressBar value={e.progress} />
              </div>
              <Link to={`/dashboard/learn/${e.course._id}`} className="btn-primary mt-5">
                <PlayCircle className="h-4 w-4" /> {e.progress === 0 ? 'Start learning' : e.progress === 100 ? 'Review course' : 'Continue learning'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
