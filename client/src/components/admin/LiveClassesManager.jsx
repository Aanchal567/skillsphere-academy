import { useEffect, useState } from 'react';
import { Calendar, Clock, ExternalLink, Loader2, Pencil, Plus, Repeat, Trash2, Video, X } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../ui';
import { Field } from '../ui';
import { formatIstDateTime, fromIstInputValue, toIstInputValue } from '../../utils/format';
import { isValidHttpUrl } from '../../utils/validate';

const PLATFORMS = ['Google Meet', 'Zoom', 'Other'];
const WEEKDAYS = [
  { day: 1, label: 'Mon' },
  { day: 2, label: 'Tue' },
  { day: 3, label: 'Wed' },
  { day: 4, label: 'Thu' },
  { day: 5, label: 'Fri' },
  { day: 6, label: 'Sat' },
  { day: 0, label: 'Sun' },
];

const emptyClass = {
  title: '',
  description: '',
  startsAt: '',
  durationMinutes: 60,
  platform: 'Google Meet',
  joinUrl: '',
  recordingUrl: '',
  notes: '',
};

const sortClasses = (list = []) => {
  const now = Date.now();
  const upcoming = list
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 >= now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const past = list
    .filter((lc) => new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 < now)
    .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));
  return [...upcoming, ...past];
};

// Generates UTC ISO timestamps for weekly recurring sessions in IST.
const buildWeeklyOccurrences = (istLocalStr, weeks, selectedDays) => {
  const startIso = fromIstInputValue(istLocalStr);
  if (!startIso) return [];
  const [datePart, timePart] = istLocalStr.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const startDateUtc = Date.UTC(y, m - 1, d);
  const totalDays = Math.max(1, Number(weeks) || 1) * 7;
  const daySet = new Set(selectedDays);
  const results = [];

  for (let offset = 0; offset < totalDays; offset += 1) {
    const dt = new Date(startDateUtc + offset * 86400000);
    if (daySet.has(dt.getUTCDay())) {
      const yyyy = dt.getUTCFullYear();
      const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(dt.getUTCDate()).padStart(2, '0');
      const iso = fromIstInputValue(`${yyyy}-${mm}-${dd}T${timePart}`);
      if (iso) results.push(iso);
    }
  }
  return results;
};

export default function LiveClassesManager({ courseId, initialClasses = [] }) {
  const toast = useToast();
  const [classes, setClasses] = useState(() => sortClasses(initialClasses));
  const [form, setForm] = useState(emptyClass);
  const [editingId, setEditingId] = useState(null);
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [weeks, setWeeks] = useState(4);
  const [weekdays, setWeekdays] = useState([1, 3, 5]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setClasses(sortClasses(initialClasses));
  }, [initialClasses]);

  const toggleWeekday = (day) => {
    setWeekdays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const resetForm = () => {
    setForm(emptyClass);
    setEditingId(null);
    setRepeatWeekly(false);
    setWeeks(4);
    setErrors({});
  };

  const startEdit = (lc) => {
    setEditingId(lc._id);
    setRepeatWeekly(false);
    setErrors({});
    setForm({
      title: lc.title || '',
      description: lc.description || '',
      startsAt: toIstInputValue(lc.startsAt),
      durationMinutes: lc.durationMinutes || 60,
      platform: lc.platform || 'Google Meet',
      joinUrl: lc.joinUrl || '',
      recordingUrl: lc.recordingUrl || '',
      notes: lc.notes || '',
    });
    document.getElementById('live-classes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const validateForm = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Class title is required.';
    const startsAtIso = fromIstInputValue(form.startsAt);
    if (!startsAtIso) next.startsAt = 'Please enter a valid date and time in IST.';
    const dur = Number(form.durationMinutes);
    if (!Number.isFinite(dur) || dur < 1 || dur > 600) next.durationMinutes = 'Duration must be between 1 and 600 minutes.';
    if (!form.joinUrl.trim()) next.joinUrl = 'Join URL is required.';
    else if (!isValidHttpUrl(form.joinUrl)) next.joinUrl = 'Join URL must be a valid http(s) URL.';
    if (form.recordingUrl.trim() && !isValidHttpUrl(form.recordingUrl)) {
      next.recordingUrl = 'Recording URL must be a valid http(s) URL.';
    }
    if (!editingId && repeatWeekly) {
      const w = Number(weeks);
      if (!Number.isFinite(w) || w < 1 || w > 52) next.weeks = 'Weeks must be between 1 and 52.';
      if (weekdays.length === 0) next.weekdays = 'Select at least one weekday.';
    }
    setErrors(next);
    return { valid: Object.keys(next).length === 0, startsAtIso };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, startsAtIso } = validateForm();
    if (!valid) {
      toast.error('Please fix the highlighted live class fields.');
      return;
    }

    const basePayload = {
      title: form.title.trim(),
      description: form.description.trim(),
      durationMinutes: Number(form.durationMinutes) || 60,
      platform: form.platform,
      joinUrl: form.joinUrl.trim(),
      recordingUrl: form.recordingUrl.trim(),
      notes: form.notes.trim(),
    };

    setSaving(true);
    try {
      if (editingId) {
        const res = await api.admin.updateLiveClass(courseId, editingId, {
          ...basePayload,
          startsAt: startsAtIso,
        });
        setClasses(res.classes);
        toast.success(res.message || 'Live class updated');
        resetForm();
      } else if (repeatWeekly) {
        if (weekdays.length === 0) {
          toast.error('Select at least one weekday for Repeat weekly.');
          setSaving(false);
          return;
        }
        const occurrences = buildWeeklyOccurrences(form.startsAt, weeks, weekdays);
        if (occurrences.length === 0) {
          toast.error('No matching class dates found in the selected range.');
          setSaving(false);
          return;
        }
        const payload = {
          classes: occurrences.map((iso, idx) => ({
            ...basePayload,
            title: occurrences.length > 1 ? `${basePayload.title} (Session ${idx + 1})` : basePayload.title,
            startsAt: iso,
          })),
        };
        const res = await api.admin.addLiveClasses(courseId, payload);
        setClasses(res.classes);
        toast.success(res.message || `${occurrences.length} live classes added`);
        resetForm();
      } else {
        const res = await api.admin.addLiveClasses(courseId, {
          ...basePayload,
          startsAt: startsAtIso,
        });
        setClasses(res.classes);
        toast.success(res.message || 'Live class added');
        resetForm();
      }
    } catch (err) {
      toast.error(err.message || 'Could not save live class');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await api.admin.deleteLiveClass(courseId, toDelete._id);
      setClasses(res.classes);
      toast.success(res.message || 'Live class deleted');
      if (editingId === toDelete._id) resetForm();
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete live class');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const now = Date.now();

  return (
    <section id="live-classes" className="card space-y-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Video className="h-5 w-5 text-brand-600" /> Live classes (IST)
          </h2>
          <p className="text-xs text-navy-400">
            Schedule Google Meet / Zoom classes. Join and recording links are only shown to enrolled students and admins.
          </p>
        </div>
        <span className="chip !bg-brand-50 !text-brand-700">
          {classes.length} {classes.length === 1 ? 'class' : 'classes'}
        </span>
      </div>

      {/* Add / Edit live class form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl border border-navy-100 bg-navy-50/40 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-navy-700">
            {editingId ? 'Edit live class' : 'Add live class'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-ghost !px-2.5 !py-1 text-xs text-navy-500">
              <X className="h-3.5 w-3.5" /> Cancel edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Class title" error={errors.title}>
            <input
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: '' });
              }}
              className={`input ${errors.title ? '!border-red-400' : ''}`}
              placeholder="e.g. React Hooks & State Deep Dive"
            />
          </Field>
          <Field label="Meeting platform">
            <select
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className="input"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date & time (IST)" error={errors.startsAt}>
            <input
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => {
                setForm({ ...form, startsAt: e.target.value });
                if (errors.startsAt) setErrors({ ...errors, startsAt: '' });
              }}
              className={`input ${errors.startsAt ? '!border-red-400' : ''}`}
            />
          </Field>
          <Field label="Duration (minutes)" error={errors.durationMinutes}>
            <input
              type="number"
              value={form.durationMinutes}
              onChange={(e) => {
                setForm({ ...form, durationMinutes: e.target.value });
                if (errors.durationMinutes) setErrors({ ...errors, durationMinutes: '' });
              }}
              className={`input ${errors.durationMinutes ? '!border-red-400' : ''}`}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Join URL (meeting link)" error={errors.joinUrl}>
            <input
              type="text"
              value={form.joinUrl}
              onChange={(e) => {
                setForm({ ...form, joinUrl: e.target.value });
                if (errors.joinUrl) setErrors({ ...errors, joinUrl: '' });
              }}
              className={`input ${errors.joinUrl ? '!border-red-400' : ''}`}
              placeholder="https://meet.google.com/..."
            />
          </Field>
          <Field label="Recording URL (optional, add after class)" error={errors.recordingUrl}>
            <input
              type="text"
              value={form.recordingUrl}
              onChange={(e) => {
                setForm({ ...form, recordingUrl: e.target.value });
                if (errors.recordingUrl) setErrors({ ...errors, recordingUrl: '' });
              }}
              className={`input ${errors.recordingUrl ? '!border-red-400' : ''}`}
              placeholder="https://..."
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Description (optional)">
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input resize-y"
              placeholder="Topics covered in this session"
            />
          </Field>
          <Field label="Notes / prep instructions (optional)">
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input resize-y"
              placeholder="Slides, repo link, or prep steps"
            />
          </Field>
        </div>

        {!editingId && (
          <div className="rounded-xl border border-navy-100 bg-white p-3.5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-navy-700">
              <input
                type="checkbox"
                checked={repeatWeekly}
                onChange={(e) => setRepeatWeekly(e.target.checked)}
                className="h-4 w-4 rounded border-navy-300 text-brand-600"
              />
              <Repeat className="h-4 w-4 text-brand-600" />
              Repeat weekly
            </label>

            {repeatWeekly && (
              <div className="mt-3 space-y-3 border-t border-navy-100 pt-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-xs font-bold text-navy-600">
                    Number of weeks:
                    <input
                      type="number"
                      min="1"
                      max="52"
                      value={weeks}
                      onChange={(e) => setWeeks(e.target.value)}
                      className="input ml-2 !inline-block !w-20 !py-1.5"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-navy-600">Weekdays:</span>
                  {WEEKDAYS.map((w) => {
                    const active = weekdays.includes(w.day);
                    return (
                      <button
                        key={w.day}
                        type="button"
                        onClick={() => toggleWeekday(w.day)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                          active
                            ? 'border-brand-600 bg-brand-600 text-white'
                            : 'border-navy-200 bg-white text-navy-600 hover:bg-navy-50'
                        }`}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary !px-5">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingId ? (
              'Update live class'
            ) : (
              <><Plus className="h-4 w-4" /> {repeatWeekly ? 'Add weekly classes' : 'Add live class'}</>
            )}
          </button>
        </div>
      </form>

      {/* Scheduled classes list (upcoming first, then past) */}
      <div className="space-y-3">
        {classes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-navy-200 p-6 text-center text-sm text-navy-400">
            No live classes scheduled for this course yet.
          </p>
        ) : (
          classes.map((lc) => {
            const isPast = new Date(lc.startsAt).getTime() + (lc.durationMinutes || 60) * 60000 < now;
            return (
              <div
                key={lc._id}
                className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  isPast ? 'border-navy-100 bg-white' : 'border-brand-100 bg-brand-50/30'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`chip ${isPast ? '!bg-navy-100 !text-navy-600' : '!bg-emerald-50 !text-emerald-700'}`}>
                      {isPast ? 'Past' : 'Upcoming'}
                    </span>
                    <span className="chip !bg-brand-50 !text-brand-700">{lc.platform || 'Google Meet'}</span>
                    <p className="font-bold text-navy-950">{lc.title}</p>
                  </div>
                  <p className="flex flex-wrap items-center gap-3 text-xs font-semibold text-navy-500">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatIstDateTime(lc.startsAt)}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{lc.durationMinutes} min</span>
                    <a href={lc.joinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                      Join link <ExternalLink className="h-3 w-3" />
                    </a>
                    {lc.recordingUrl && (
                      <a href={lc.recordingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                        Recording <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </p>
                  {lc.description && <p className="text-xs text-navy-600">{lc.description}</p>}
                  {lc.notes && <p className="whitespace-pre-line text-xs text-navy-400">{lc.notes}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(lc)}
                    className="btn-outline !px-3 !py-1.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(lc)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-navy-100 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${lc.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        danger
        busy={deleting}
        title="Delete this live class?"
        text={`"${toDelete?.title}" will be permanently removed from this course.`}
        confirmLabel="Delete class"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
