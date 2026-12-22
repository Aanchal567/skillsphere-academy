import { Link, useParams } from 'react-router-dom';
import {
  Check, Clock, BarChart2, ListChecks, Loader2,
  ShieldCheck, Globe, ArrowLeft, Video, Calendar,
} from 'lucide-react';
import { api } from '../api/client';
import useAsync from '../hooks/useAsync';
import useEnroll from '../hooks/useEnroll';
import CourseThumb from '../components/CourseThumb';
import Rating from '../components/Rating';
import { PageLoader, ErrorState } from '../components/States';
import { inr, discountPct, minutesFmt, initials, formatIstDateTime, formatNextClassIst, getNextClass } from '../utils/format';

export default function CourseDetails() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useAsync(() => api.course(slug), [slug]);
  const { enroll, busyId } = useEnroll();

  if (loading) return <PageLoader />;
  if (error)
    return (
      <div className="container-x py-20">
        <ErrorState error={error} onRetry={error.status === 404 ? undefined : reload} title={error.status === 404 ? 'Course not found' : 'Could not load course'} />
        <div className="mt-6 text-center"><Link to="/courses" className="btn-outline"><ArrowLeft className="h-4 w-4" /> Back to courses</Link></div>
      </div>
    );

  const { course, enrolled } = data;
  const off = discountPct(course.price, course.originalPrice);
  const busy = busyId === course._id;
  const liveClasses = [...(course.liveClasses || [])].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const nextClass = getNextClass(liveClasses);

  const EnrollBlock = (
    enrolled ? (
      <Link to={`/dashboard/learn/${course._id}`} className="btn-dark w-full !py-3.5 !text-base">
        <Video className="h-5 w-5" /> Go to live classes
      </Link>
    ) : (
      <button onClick={() => enroll(course, { onEnrolled: reload })} disabled={busy} className="btn-primary w-full !py-3.5 !text-base">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : course.price === 0 ? 'Enroll for free' : 'Enroll Now'}
      </button>
    )
  );

  return (
    <>
      {/* header */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="container-x relative grid gap-8 py-12 lg:grid-cols-[1fr_380px] lg:py-16">
          <div>
            <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-200 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> All courses
            </Link>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-brand-600/30 px-3 py-1 text-xs font-bold text-brand-100">{course.category}</span>
              {!course.isPublished && <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200">Unpublished (admin preview)</span>}
            </div>
            <h1 className="mt-4 text-4xl font-extrabold !text-white sm:text-5xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-navy-200">{course.shortDescription}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-navy-200">
              <div className="[&_span]:!text-white [&_.text-navy-400]:!text-navy-300"><Rating value={course.rating} count={course.ratingCount} isDemo={course.isDemoRating} /></div>
              {course.duration && <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-brand-300" />{course.duration}</span>}
              <span className="inline-flex items-center gap-1.5"><BarChart2 className="h-4 w-4 text-brand-300" />{course.level}</span>
              <span className="inline-flex items-center gap-1.5">
                <Video className="h-4 w-4 text-brand-300" />
                {liveClasses.length > 0 ? `${liveClasses.length} scheduled live ${liveClasses.length === 1 ? 'class' : 'classes'}` : 'Live online classes (IST)'}
              </span>
            </div>
            <p className="mt-5 text-sm text-navy-300">Created by <span className="font-bold text-white">{course.instructor.name}</span></p>
          </div>

          {/* purchase card (desktop sits over the header) */}
          <aside className="lg:row-span-2 lg:-mb-40">
            <div className="sticky top-24 overflow-hidden rounded-2xl bg-white text-navy-800 shadow-lift">
              <CourseThumb course={course} className="aspect-video w-full" />
              <div className="p-6">
                <div className="flex items-end gap-3">
                  <p className="font-display text-4xl font-extrabold text-navy-950">{course.price === 0 ? 'Free' : inr(course.price)}</p>
                  {course.originalPrice > course.price && (
                    <>
                      <p className="pb-1 text-base font-semibold text-navy-300 line-through">{inr(course.originalPrice)}</p>
                      <span className="mb-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-extrabold text-emerald-700">{off}% off</span>
                    </>
                  )}
                </div>
                <div className="mt-5">{EnrollBlock}</div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-navy-400"><ShieldCheck className="h-4 w-4" /> Secure payment via Razorpay</p>
                <ul className="mt-5 space-y-3 border-t border-navy-100 pt-5 text-sm font-semibold text-navy-600">
                  {course.duration && <li className="flex items-center gap-3"><Clock className="h-4 w-4 text-brand-600" />{course.duration} live programme</li>}
                  <li className="flex items-center gap-3">
                    <Video className="h-4 w-4 text-brand-600" />
                    {liveClasses.length > 0 ? `${liveClasses.length} scheduled live ${liveClasses.length === 1 ? 'class' : 'classes'}` : 'Live Google Meet / Zoom classes'}
                  </li>
                  {nextClass && (
                    <li className="flex items-center gap-3"><Calendar className="h-4 w-4 shrink-0 text-brand-600" />Next: {formatNextClassIst(nextClass.startsAt)}</li>
                  )}
                  <li className="flex items-center gap-3"><Globe className="h-4 w-4 text-brand-600" />{course.language} · IST batch</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* body */}
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl font-extrabold">About this course</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-navy-600">{course.description}</p>
          </section>

          {course.learnOutcomes.length > 0 && (
            <section className="rounded-2xl border border-navy-100 bg-navy-50/50 p-6 sm:p-8">
              <h2 className="text-2xl font-extrabold">What you will learn</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {course.learnOutcomes.map((o) => (
                  <li key={o} className="flex gap-3 text-sm font-medium text-navy-700">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" strokeWidth={3} /></span>
                    {o}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-2xl font-extrabold">Live class schedule</h2>
              <p className="text-sm font-semibold text-navy-400">
                {liveClasses.length > 0 ? `${liveClasses.length} scheduled ${liveClasses.length === 1 ? 'class' : 'classes'} · ${course.duration}` : course.duration}
              </p>
            </div>
            <div className="mt-5 space-y-3">
              {liveClasses.length === 0 ? (
                <p className="rounded-xl border border-dashed border-navy-200 p-5 text-sm text-navy-400">
                  Live class schedule (IST) will be shared with enrolled students.
                </p>
              ) : (
                liveClasses.map((lc, i) => (
                  <div key={lc._id || i} className="flex flex-col justify-between gap-2 rounded-2xl border border-navy-100 bg-white p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-bold text-navy-900">{i + 1}. {lc.title}</p>
                      {lc.description && <p className="mt-0.5 text-sm text-navy-500">{lc.description}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-xs font-semibold text-navy-500">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-brand-600" />{formatIstDateTime(lc.startsAt)}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-brand-600" />{minutesFmt(lc.durationMinutes)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {course.requirements.length > 0 && (
            <section>
              <h2 className="text-2xl font-extrabold">Requirements</h2>
              <ul className="mt-4 space-y-2.5">
                {course.requirements.map((r) => (
                  <li key={r} className="flex gap-3 text-sm text-navy-600"><ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{r}</li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-2xl font-extrabold">Your instructor</h2>
            <div className="card mt-5 flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-navy-900 to-brand-600 font-display text-2xl font-extrabold text-white">
                {initials(course.instructor.name)}
              </span>
              <div>
                <h3 className="text-lg font-bold">{course.instructor.name}</h3>
                {course.instructor.title && <p className="text-sm font-bold text-brand-700">{course.instructor.title}</p>}
                {course.instructor.bio && <p className="mt-2 text-sm leading-relaxed text-navy-500">{course.instructor.bio}</p>}
              </div>
            </div>
          </section>

          {/* mobile purchase bar content */}
          <section className="lg:hidden">
            <div className="card flex items-center justify-between gap-4 p-5">
              <p className="font-display text-2xl font-extrabold">{course.price === 0 ? 'Free' : inr(course.price)}</p>
              <div className="w-44">{EnrollBlock}</div>
            </div>
          </section>
        </div>
        <div className="hidden lg:block" />
      </div>
    </>
  );
}
