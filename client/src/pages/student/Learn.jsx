import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, ChevronLeft, Clock, ExternalLink, Video } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { PageLoader, ErrorState } from '../../components/States';
import { formatCountdown, formatIstDateTime, formatNextClassIst, getNextClass, minutesFmt } from '../../utils/format';

const JOIN_WINDOW_MS = 15 * 60 * 1000; // Join button activates 15 minutes before startsAt

export default function Learn() {
  const { courseId } = useParams();
  const location = useLocation();
  const { data, loading, error, reload } = useAsync(() => api.courseContent(courseId), [courseId]);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  if (loading) return <PageLoader />;
  if (error)
    return (
      <div className="py-10">
        <ErrorState
          error={error}
          onRetry={error.status === 403 ? undefined : reload}
          title={error.status === 403 ? 'Enrollment required' : 'Could not load course'}
        />
        <div className="mt-6 text-center">
          <Link to="/dashboard" className="btn-outline"><ArrowLeft className="h-4 w-4" /> My courses</Link>
        </div>
      </div>
    );

  const { course } = data;
  const liveClasses = course.liveClasses || [];
  const upcomingClasses = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 >= nowMs)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const pastClasses = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 < nowMs)
    .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));

  const nextClass = getNextClass(liveClasses, nowMs);
  const canJoinNext = nextClass && nowMs >= new Date(nextClass.startsAt).getTime() - JOIN_WINDOW_MS;
  const justEnrolled = !!location.state?.justEnrolled;

  return (
    <div className="-m-4 sm:-m-6 lg:-m-10">
      <div className="flex items-center gap-3 border-b border-navy-100 bg-white px-4 py-3 sm:px-6">
        <Link to="/dashboard" className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 hover:bg-navy-50" aria-label="Back to my courses">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold text-navy-950 sm:text-lg">{course.title}</p>
          <p className="text-xs text-navy-400">Live online classes · {course.instructor?.name}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
        {justEnrolled && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <p className="font-bold">You are enrolled in {course.title}</p>
          </div>
        )}

        {/* Next upcoming class card */}
        <section className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50/70 to-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2 text-brand-700">
            <Video className="h-5 w-5" />
            <h2 className="font-display text-lg font-extrabold">Next live class</h2>
          </div>

          {!nextClass ? (
            <p className="mt-3 text-sm font-medium text-navy-600">
              Your class schedule will be shared soon. We will notify you by email.
            </p>
          ) : (
            <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="min-w-0 space-y-1.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">
                  Your next class: {formatNextClassIst(nextClass.startsAt)}
                </p>
                <h3 className="text-xl font-extrabold text-navy-950">{nextClass.title}</h3>
                <p className="flex flex-wrap items-center gap-3 text-xs font-bold text-navy-600">
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-brand-800">
                    {formatCountdown(nextClass.startsAt, nowMs)}
                  </span>
                  <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-navy-700">
                    {nextClass.platform || 'Google Meet'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {minutesFmt(nextClass.durationMinutes)}
                  </span>
                </p>
                {nextClass.description && <p className="pt-1 text-sm text-navy-600">{nextClass.description}</p>}
                {nextClass.notes && <p className="whitespace-pre-line text-xs text-navy-500">{nextClass.notes}</p>}
              </div>

              <div className="shrink-0">
                {canJoinNext ? (
                  <a href={nextClass.joinUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !px-5 !py-3">
                    Join class <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <button type="button" disabled className="btn-outline cursor-not-allowed opacity-60">
                    Join class (opens 15 min before {formatNextClassIst(nextClass.startsAt)})
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Upcoming classes */}
        <section className="rounded-2xl border border-navy-100 bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-extrabold text-navy-950">Upcoming classes</h2>
          {upcomingClasses.length === 0 ? (
            <p className="mt-3 text-sm text-navy-400">No upcoming classes scheduled right now.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {upcomingClasses.map((lc) => {
                const canJoin = nowMs >= new Date(lc.startsAt).getTime() - JOIN_WINDOW_MS;
                return (
                  <div key={lc._id} className="flex flex-col justify-between gap-4 rounded-xl border border-navy-100 bg-navy-50/40 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1">
                      <p className="font-bold text-navy-950">{lc.title}</p>
                      <p className="flex flex-wrap items-center gap-3 text-xs font-semibold text-navy-500">
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatIstDateTime(lc.startsAt)}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{minutesFmt(lc.durationMinutes)}</span>
                        <span className="chip !bg-brand-50 !text-brand-700">{lc.platform || 'Google Meet'}</span>
                      </p>
                      {lc.description && <p className="text-sm text-navy-600">{lc.description}</p>}
                      {lc.notes && <p className="whitespace-pre-line text-xs text-navy-500">{lc.notes}</p>}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {canJoin ? (
                        <a href={lc.joinUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2 !px-4 text-sm">
                          Join class <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : (
                        <button type="button" disabled className="btn-outline !py-2 !px-4 text-xs opacity-60 cursor-not-allowed">
                          Starts {formatIstDateTime(lc.startsAt)}
                        </button>
                      )}
                      {lc.recordingUrl && (
                        <a href={lc.recordingUrl} target="_blank" rel="noopener noreferrer" className="btn-outline !py-2 !px-4 text-sm">
                          Watch recording <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Past classes */}
        <section className="rounded-2xl border border-navy-100 bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-extrabold text-navy-950">Past classes</h2>
          {pastClasses.length === 0 ? (
            <p className="mt-3 text-sm text-navy-400">No past classes yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {pastClasses.map((lc) => (
                <div key={lc._id} className="flex flex-col justify-between gap-4 rounded-xl border border-navy-100 bg-white p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 space-y-1">
                    <p className="font-bold text-navy-900">{lc.title}</p>
                    <p className="flex flex-wrap items-center gap-3 text-xs font-semibold text-navy-400">
                      <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatIstDateTime(lc.startsAt)}</span>
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{minutesFmt(lc.durationMinutes)}</span>
                      <span className="chip !bg-navy-100 !text-navy-600">{lc.platform || 'Google Meet'}</span>
                    </p>
                    {lc.description && <p className="text-sm text-navy-500">{lc.description}</p>}
                    {lc.notes && <p className="whitespace-pre-line text-xs text-navy-400">{lc.notes}</p>}
                  </div>
                  <div className="shrink-0">
                    {lc.recordingUrl ? (
                      <a href={lc.recordingUrl} target="_blank" rel="noopener noreferrer" className="btn-outline !py-2 !px-4 text-sm">
                        Watch recording <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-navy-400">Recording not added yet</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Course notes / overview */}
        {course.description && (
          <section className="rounded-2xl border border-navy-100 bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-extrabold text-navy-950">Course notes</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-navy-600">{course.description}</p>
          </section>
        )}
      </div>
    </div>
  );
}
