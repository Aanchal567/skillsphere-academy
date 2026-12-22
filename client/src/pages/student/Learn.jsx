import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Circle, ChevronLeft, Clock, ExternalLink, Menu, PlayCircle, Video, X, Loader2, Trophy } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { ProgressBar } from '../../components/ui';
import { PageLoader, ErrorState } from '../../components/States';
import { formatIstDateTime, minutesFmt, toEmbedUrl } from '../../utils/format';

export default function Learn() {
  const { courseId } = useParams();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.courseContent(courseId), [courseId]);
  const [completed, setCompleted] = useState(new Set());
  const [activeId, setActiveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [drawer, setDrawer] = useState(false);

  const lessons = useMemo(
    () => (data ? data.course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title }))) : []),
    [data]
  );

  // initialise progress + resume at the last lesson (or the first unfinished one)
  useEffect(() => {
    if (!data) return;
    const done = new Set(data.progress.completedLessons);
    setCompleted(done);
    const resume = data.progress.lastLesson && lessons.find((l) => l._id === String(data.progress.lastLesson));
    const firstTodo = lessons.find((l) => !done.has(l._id));
    setActiveId((resume || firstTodo || lessons[0])?._id || null);
  }, [data, lessons]);

  if (loading) return <PageLoader />;
  if (error)
    return (
      <div className="py-10">
        <ErrorState error={error} onRetry={error.status === 403 ? undefined : reload} title={error.status === 403 ? 'Enrollment required' : 'Could not load course'} />
        <div className="mt-6 text-center"><Link to="/dashboard" className="btn-outline"><ArrowLeft className="h-4 w-4" /> My courses</Link></div>
      </div>
    );

  const { course } = data;
  const idx = lessons.findIndex((l) => l._id === activeId);
  const lesson = lessons[idx];
  const percent = lessons.length ? Math.min(100, Math.round((completed.size / lessons.length) * 100)) : 0;
  const embed = lesson && toEmbedUrl(lesson.videoUrl);
  const isDone = lesson && completed.has(lesson._id);

  const now = Date.now();
  const liveClasses = course.liveClasses || [];
  const upcomingClasses = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 >= now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const pastClasses = liveClasses
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 < now)
    .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));

  const toggle = async () => {
    if (!lesson || saving) return;
    const next = !isDone;
    setSaving(true);
    try {
      const r = await api.setLesson(course._id, lesson._id, next);
      setCompleted(new Set(r.progress.completedLessons));
      if (next) {
        const wasLast = idx === lessons.length - 1;
        if (r.progress.percent === 100) toast.success('Course completed. Congratulations! 🎉');
        else if (!wasLast) setActiveId(lessons[idx + 1]._id);
      }
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-navy-100 p-5">
        <div className="flex justify-between text-xs font-bold text-navy-600"><span>Your progress</span><span>{percent}%</span></div>
        <ProgressBar value={percent} className="mt-2" />
        <p className="mt-2 text-xs text-navy-400">{completed.size} of {lessons.length} lessons completed</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {course.modules.map((m, mi) => (
          <div key={m._id}>
            <p className="bg-navy-50 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-navy-500">Module {mi + 1}: {m.title}</p>
            <ul>
              {m.lessons.map((l) => {
                const active = l._id === activeId;
                return (
                  <li key={l._id}>
                    <button
                      onClick={() => { setActiveId(l._id); setDrawer(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className={`flex w-full items-start gap-3 px-5 py-3 text-left text-sm transition ${active ? 'bg-brand-50 text-brand-800' : 'hover:bg-navy-50'}`}
                    >
                      {completed.has(l._id) ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> : active ? <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-navy-200" />}
                      <span className="flex-1 font-semibold">{l.title}</span>
                      <span className="shrink-0 text-xs text-navy-400">{minutesFmt(l.duration)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="-m-4 sm:-m-6 lg:-m-10">
      <div className="flex items-center gap-3 border-b border-navy-100 bg-white px-4 py-3 sm:px-6">
        <Link to="/dashboard" className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 hover:bg-navy-50" aria-label="Back to my courses"><ChevronLeft className="h-5 w-5" /></Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold text-navy-950 sm:text-lg">{course.title}</p>
          <p className="text-xs text-navy-400">{percent}% complete</p>
        </div>
        <button onClick={() => setDrawer(true)} className="btn-outline !px-3 lg:hidden"><Menu className="h-4 w-4" /> Lessons</button>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto mb-8 max-w-4xl space-y-6">
            <div className="rounded-2xl border border-navy-100 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-brand-600" />
                <h2 className="font-display text-lg font-extrabold text-navy-950">Live classes</h2>
              </div>

              {liveClasses.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-navy-200 p-5 text-center text-sm text-navy-400">
                  No live classes are scheduled for this course yet.
                </p>
              ) : (
                <div className="mt-4 space-y-6">
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Upcoming classes</h3>
                    {upcomingClasses.length === 0 ? (
                      <p className="mt-2 text-sm text-navy-400">No upcoming classes scheduled.</p>
                    ) : (
                      <div className="mt-2 space-y-3">
                        {upcomingClasses.map((lc) => (
                          <div key={lc._id} className="flex flex-col justify-between gap-4 rounded-xl border border-navy-100 bg-navy-50/40 p-4 sm:flex-row sm:items-center">
                            <div className="min-w-0 space-y-1">
                              <p className="font-bold text-navy-950">{lc.title}</p>
                              <p className="flex flex-wrap items-center gap-3 text-xs font-semibold text-navy-500">
                                <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatIstDateTime(lc.startsAt)}</span>
                                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{minutesFmt(lc.durationMinutes)}</span>
                              </p>
                              {lc.description && <p className="text-sm text-navy-600">{lc.description}</p>}
                              {lc.notes && <p className="whitespace-pre-line text-xs text-navy-500">{lc.notes}</p>}
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-2">
                              <a href={lc.joinUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2 !px-4 text-sm">
                                Join class <ExternalLink className="h-4 w-4" />
                              </a>
                              {lc.recordingUrl && (
                                <a href={lc.recordingUrl} target="_blank" rel="noopener noreferrer" className="btn-outline !py-2 !px-4 text-sm">
                                  Watch recording <ExternalLink className="h-4 w-4" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {pastClasses.length > 0 && (
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-400">Past classes</h3>
                      <div className="mt-2 space-y-3">
                        {pastClasses.map((lc) => (
                          <div key={lc._id} className="flex flex-col justify-between gap-4 rounded-xl border border-navy-100 bg-white p-4 sm:flex-row sm:items-center">
                            <div className="min-w-0 space-y-1">
                              <p className="font-bold text-navy-900">{lc.title}</p>
                              <p className="flex flex-wrap items-center gap-3 text-xs font-semibold text-navy-400">
                                <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatIstDateTime(lc.startsAt)}</span>
                                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{minutesFmt(lc.durationMinutes)}</span>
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
                                <span className="text-xs font-semibold text-navy-400">No recording yet</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {!lesson ? (
            <p className="py-20 text-center text-navy-400">This course has no lessons yet.</p>
          ) : (
            <div className="mx-auto max-w-4xl animate-rise" key={lesson._id}>
              {embed ? (
                <div className="aspect-video overflow-hidden rounded-2xl bg-navy-950 shadow-card">
                  <iframe src={embed} title={lesson.title} className="h-full w-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                </div>
              ) : lesson.videoUrl ? (
                <video src={lesson.videoUrl} controls className="aspect-video w-full rounded-2xl bg-navy-950 shadow-card" />
              ) : (
                <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 to-brand-800 text-center text-white shadow-card">
                  <div className="bg-grid absolute inset-0 opacity-20" />
                  <div className="relative px-6">
                    <PlayCircle className="mx-auto h-12 w-12 text-brand-200" strokeWidth={1.4} />
                    <p className="mt-3 font-display text-xl font-bold">Reading lesson</p>
                    <p className="mt-1 text-sm text-navy-200">No video has been added for this lesson yet. Read the notes below.</p>
                  </div>
                </div>
              )}

              <p className="mt-6 text-xs font-extrabold uppercase tracking-wider text-brand-600">{lesson.moduleTitle}</p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{lesson.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-navy-400"><Clock className="h-4 w-4" />{minutesFmt(lesson.duration)} · Lesson {idx + 1} of {lessons.length}</p>

              {lesson.content && <div className="mt-6 whitespace-pre-line rounded-2xl border border-navy-100 bg-white p-6 text-sm leading-relaxed text-navy-600">{lesson.content}</div>}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button onClick={() => setActiveId(lessons[idx - 1]._id)} disabled={idx <= 0} className="btn-outline"><ArrowLeft className="h-4 w-4" /> Previous</button>
                <button onClick={toggle} disabled={saving} className={isDone ? 'btn-outline !border-emerald-300 !text-emerald-700' : 'btn-primary'}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : isDone ? <><CheckCircle2 className="h-4 w-4" /> Completed (undo)</> : <>Mark as complete</>}
                </button>
                <button onClick={() => setActiveId(lessons[idx + 1]._id)} disabled={idx >= lessons.length - 1} className="btn-outline">Next <ArrowRight className="h-4 w-4" /></button>
              </div>

              {percent === 100 && (
                <div className="mt-8 flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <Trophy className="h-8 w-8 text-emerald-600" />
                  <div>
                    <p className="font-bold text-emerald-900">You've completed this course!</p>
                    <p className="text-sm text-emerald-700">Great work. <Link to="/courses" className="font-bold underline">Find your next course</Link></p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="hidden border-l border-navy-100 bg-white lg:sticky lg:top-0 lg:block lg:h-screen">{Sidebar}</aside>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 right-0 w-[88%] max-w-sm animate-rise bg-white shadow-lift">
            <button onClick={() => setDrawer(false)} className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg bg-navy-50" aria-label="Close"><X className="h-4 w-4" /></button>
            {Sidebar}
          </div>
        </div>
      )}
    </div>
  );
}
