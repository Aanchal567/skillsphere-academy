import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, ImagePlus, Loader2, Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import { api, assetUrl } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/DashboardShell';
import { PageLoader, ErrorState, FormError } from '../../components/States';
import { Field } from '../../components/ui';
import { fromIstInputValue, toIstInputValue } from '../../utils/format';

const blank = {
  title: '', shortDescription: '', description: '', category: 'Web Development', level: 'Beginner',
  price: 0, originalPrice: 0, thumbnail: '', duration: '', language: 'English',
  instructor: { name: '', title: '', bio: '' },
  learnOutcomes: [''], requirements: [''], modules: [], liveClasses: [],
  rating: 0, ratingCount: 0, isDemoRating: true, isPublished: true,
};

const CATEGORIES = ['Web Development', 'Marketing', 'Design', 'Programming', 'Data Science', 'Database'];

function ListEditor({ label, items, onChange, placeholder }) {
  const update = (i, v) => onChange(items.map((x, idx) => (idx === i ? v : x)));
  return (
    <Field label={label}>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input value={it} onChange={(e) => update(i, e.target.value)} className="input" placeholder={placeholder} />
            <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-navy-100 text-red-500 hover:bg-red-50" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...items, ''])} className="btn-ghost !px-3 !py-2 text-brand-700"><Plus className="h-4 w-4" /> Add</button>
      </div>
    </Field>
  );
}

export default function CourseForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const toast = useToast();
  const fileRef = useRef(null);

  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api.admin.course(id)
      .then((r) => {
        const c = r.course;
        setForm({
          ...blank, ...c,
          learnOutcomes: c.learnOutcomes.length ? c.learnOutcomes : [''],
          requirements: c.requirements.length ? c.requirements : [''],
          liveClasses: (c.liveClasses || []).map((lc) => ({
            ...lc,
            startsAt: toIstInputValue(lc.startsAt),
          })),
        });
      })
      .catch(setLoadError)
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setInstructor = (k) => (e) => setForm({ ...form, instructor: { ...form.instructor, [k]: e.target.value } });

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const r = await api.admin.upload(file);
      setForm((f) => ({ ...f, thumbnail: r.url }));
      toast.success('Thumbnail uploaded');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  /* modules / lessons */
  const setModules = (modules) => setForm({ ...form, modules });
  const addModule = () => setModules([...form.modules, { title: '', lessons: [] }]);
  const updateModule = (mi, patch) => setModules(form.modules.map((m, i) => (i === mi ? { ...m, ...patch } : m)));
  const removeModule = (mi) => setModules(form.modules.filter((_, i) => i !== mi));
  const addLesson = (mi) => updateModule(mi, { lessons: [...form.modules[mi].lessons, { title: '', duration: 10, videoUrl: '', content: '', isPreview: false }] });
  const updateLesson = (mi, li, patch) => updateModule(mi, { lessons: form.modules[mi].lessons.map((l, i) => (i === li ? { ...l, ...patch } : l)) });
  const removeLesson = (mi, li) => updateModule(mi, { lessons: form.modules[mi].lessons.filter((_, i) => i !== li) });

  /* live classes */
  const setLiveClasses = (liveClasses) => setForm({ ...form, liveClasses });
  const addLiveClass = () =>
    setLiveClasses([
      ...form.liveClasses,
      { title: '', description: '', startsAt: '', durationMinutes: 60, joinUrl: '', recordingUrl: '', notes: '' },
    ]);
  const updateLiveClass = (i, patch) =>
    setLiveClasses(form.liveClasses.map((lc, idx) => (idx === i ? { ...lc, ...patch } : lc)));
  const removeLiveClass = (i) => setLiveClasses(form.liveClasses.filter((_, idx) => idx !== i));
  const moveLiveClass = (i, dir) => {
    const target = i + dir;
    if (target < 0 || target >= form.liveClasses.length) return;
    const next = [...form.liveClasses];
    [next[i], next[target]] = [next[target], next[i]];
    setLiveClasses(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      price: Number(form.price) || 0,
      originalPrice: Number(form.originalPrice) || 0,
      rating: Number(form.rating) || 0,
      ratingCount: Number(form.ratingCount) || 0,
      learnOutcomes: form.learnOutcomes.filter((s) => s.trim()),
      requirements: form.requirements.filter((s) => s.trim()),
      // strip server-generated fields
      modules: form.modules.map((m) => ({
        ...(m._id ? { _id: m._id } : {}),
        title: m.title,
        lessons: m.lessons.map((l) => ({ ...(l._id ? { _id: l._id } : {}), title: l.title, duration: Number(l.duration) || 0, videoUrl: l.videoUrl, content: l.content, isPreview: !!l.isPreview })),
      })),
      liveClasses: form.liveClasses.map((lc) => ({
        ...(lc._id ? { _id: lc._id } : {}),
        title: lc.title,
        description: lc.description || '',
        startsAt: fromIstInputValue(lc.startsAt),
        durationMinutes: Number(lc.durationMinutes) || 60,
        joinUrl: lc.joinUrl,
        recordingUrl: lc.recordingUrl || '',
        notes: lc.notes || '',
      })),
    };
    ['_id', 'slug', 'lessonCount', 'enrolledCount', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete payload[k]);

    setSaving(true);
    try {
      if (isEdit) await api.admin.updateCourse(id, payload);
      else await api.admin.createCourse(payload);
      toast.success(isEdit ? 'Course updated' : 'Course created');
      navigate('/admin/courses');
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (loadError) return <ErrorState error={loadError} title="Could not load course" />;

  const section = 'card space-y-5 p-6 sm:p-8';

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
      <Link to="/admin/courses" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4" /> All courses</Link>
      <PageHeader title={isEdit ? 'Edit course' : 'Add new course'} text="Fill in the details students will see on the course page." />
      <FormError message={error} />

      <section className={section}>
        <h2 className="text-lg font-bold">Basics</h2>
        <Field label="Title"><input required value={form.title} onChange={set('title')} className="input" placeholder="e.g. Full Stack MERN Development" /></Field>
        <Field label="Short description" hint="Shown on course cards (max 260 characters)."><textarea required rows={2} maxLength={260} value={form.shortDescription} onChange={set('shortDescription')} className="input resize-none" /></Field>
        <Field label="Full description"><textarea required rows={6} value={form.description} onChange={set('description')} className="input resize-y" /></Field>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Category">
            <input list="cats" required value={form.category} onChange={set('category')} className="input" />
            <datalist id="cats">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Level">
            <select value={form.level} onChange={set('level')} className="input"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
          </Field>
          <Field label="Duration"><input value={form.duration} onChange={set('duration')} className="input" placeholder="e.g. 40 hours" /></Field>
          <Field label="Language"><input value={form.language} onChange={set('language')} className="input" /></Field>
        </div>
      </section>

      <section className={section}>
        <h2 className="text-lg font-bold">Pricing (INR)</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Selling price (₹)" hint="Use 0 for a free course."><input type="number" min="0" required value={form.price} onChange={set('price')} className="input" /></Field>
          <Field label="Original price (₹)" hint="Optional. Shown struck-through for a discount."><input type="number" min="0" value={form.originalPrice} onChange={set('originalPrice')} className="input" /></Field>
        </div>
      </section>

      <section className={section}>
        <h2 className="text-lg font-bold">Thumbnail</h2>
        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="grid aspect-video w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-navy-200 bg-navy-50 sm:w-60">
            {form.thumbnail ? <img src={assetUrl(form.thumbnail)} alt="Thumbnail preview" className="h-full w-full object-cover" /> : <ImagePlus className="h-8 w-8 text-navy-300" />}
          </div>
          <div className="flex-1 space-y-3">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => upload(e.target.files[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-outline">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Upload image
            </button>
            <p className="text-xs text-navy-400">JPG, PNG or WEBP, up to 3 MB. 16:10 images look best.</p>
            <Field label="…or paste an image URL"><input value={form.thumbnail} onChange={set('thumbnail')} className="input" placeholder="https://" /></Field>
          </div>
        </div>
      </section>

      <section className={section}>
        <h2 className="text-lg font-bold">Instructor</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name"><input required value={form.instructor.name} onChange={setInstructor('name')} className="input" /></Field>
          <Field label="Title"><input value={form.instructor.title} onChange={setInstructor('title')} className="input" placeholder="e.g. Senior Engineer" /></Field>
        </div>
        <Field label="Bio"><textarea rows={3} value={form.instructor.bio} onChange={setInstructor('bio')} className="input resize-y" /></Field>
      </section>

      <section className={section}>
        <h2 className="text-lg font-bold">Learning outcomes and requirements</h2>
        <ListEditor label="What you will learn" items={form.learnOutcomes} onChange={(v) => setForm({ ...form, learnOutcomes: v })} placeholder="e.g. Build REST APIs with Express" />
        <ListEditor label="Requirements" items={form.requirements} onChange={(v) => setForm({ ...form, requirements: v })} placeholder="e.g. Basic JavaScript knowledge" />
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Curriculum</h2>
          <button type="button" onClick={addModule} className="btn-outline !py-2"><Plus className="h-4 w-4" /> Add module</button>
        </div>
        {form.modules.length === 0 && <p className="rounded-xl border border-dashed border-navy-200 p-6 text-center text-sm text-navy-400">No modules yet. Add a module, then add its lessons.</p>}
        <div className="space-y-4">
          {form.modules.map((m, mi) => (
            <div key={m._id || mi} className="rounded-2xl border border-navy-100 bg-navy-50/40 p-4 sm:p-5">
              <div className="flex gap-2">
                <input value={m.title} onChange={(e) => updateModule(mi, { title: e.target.value })} className="input !font-bold" placeholder={`Module ${mi + 1} title`} required />
                <button type="button" onClick={() => removeModule(mi)} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-navy-100 bg-white text-red-500 hover:bg-red-50" aria-label="Remove module"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 space-y-3">
                {m.lessons.map((l, li) => (
                  <div key={l._id || li} className="rounded-xl border border-navy-100 bg-white p-4">
                    <div className="grid gap-3 sm:grid-cols-[1fr_110px_auto]">
                      <input value={l.title} onChange={(e) => updateLesson(mi, li, { title: e.target.value })} className="input" placeholder="Lesson title" required />
                      <input type="number" min="0" value={l.duration} onChange={(e) => updateLesson(mi, li, { duration: e.target.value })} className="input" placeholder="Minutes" aria-label="Duration in minutes" />
                      <button type="button" onClick={() => removeLesson(mi, li)} className="grid h-11 w-11 place-items-center rounded-xl border border-navy-100 text-red-500 hover:bg-red-50" aria-label="Remove lesson"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <input value={l.videoUrl} onChange={(e) => updateLesson(mi, li, { videoUrl: e.target.value })} className="input mt-3" placeholder="Video URL (YouTube, Vimeo or .mp4), optional" />
                    <textarea value={l.content} onChange={(e) => updateLesson(mi, li, { content: e.target.value })} rows={2} className="input mt-3 resize-y" placeholder="Lesson notes (optional)" />
                    <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-navy-600">
                      <input type="checkbox" checked={!!l.isPreview} onChange={(e) => updateLesson(mi, li, { isPreview: e.target.checked })} className="h-4 w-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500" />
                      Free preview (visible before enrolling)
                    </label>
                  </div>
                ))}
                <button type="button" onClick={() => addLesson(mi)} className="btn-ghost !px-3 !py-2 text-brand-700"><Plus className="h-4 w-4" /> Add lesson</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Live classes (IST)</h2>
            <p className="text-xs text-navy-400">Schedule Google Meet / Zoom sessions. Join and recording links are only shown to enrolled students.</p>
          </div>
          <button type="button" onClick={addLiveClass} className="btn-outline !py-2"><Plus className="h-4 w-4" /> Add live class</button>
        </div>
        {form.liveClasses.length === 0 && (
          <p className="rounded-xl border border-dashed border-navy-200 p-6 text-center text-sm text-navy-400">
            No live classes scheduled yet. Click "Add live class" to schedule a session.
          </p>
        )}
        <div className="space-y-4">
          {form.liveClasses.map((lc, i) => (
            <div key={lc._id || i} className="rounded-2xl border border-navy-100 bg-navy-50/40 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={lc.title}
                  onChange={(e) => updateLiveClass(i, { title: e.target.value })}
                  className="input flex-1 !font-bold"
                  placeholder={`Live class ${i + 1} title`}
                  required
                />
                <button type="button" onClick={() => moveLiveClass(i, -1)} disabled={i === 0} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-navy-100 bg-white text-navy-600 hover:bg-navy-50 disabled:opacity-40" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" onClick={() => moveLiveClass(i, 1)} disabled={i === form.liveClasses.length - 1} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-navy-100 bg-white text-navy-600 hover:bg-navy-50 disabled:opacity-40" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" onClick={() => removeLiveClass(i)} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-navy-100 bg-white text-red-500 hover:bg-red-50" aria-label="Remove live class"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Date & time (IST)">
                  <input type="datetime-local" required value={lc.startsAt} onChange={(e) => updateLiveClass(i, { startsAt: e.target.value })} className="input" />
                </Field>
                <Field label="Duration (minutes)">
                  <input type="number" min="1" max="600" required value={lc.durationMinutes} onChange={(e) => updateLiveClass(i, { durationMinutes: e.target.value })} className="input" />
                </Field>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Join URL (Google Meet / Zoom)">
                  <input type="url" required value={lc.joinUrl} onChange={(e) => updateLiveClass(i, { joinUrl: e.target.value })} className="input" placeholder="https://meet.google.com/..." />
                </Field>
                <Field label="Recording URL (optional)">
                  <input type="url" value={lc.recordingUrl || ''} onChange={(e) => updateLiveClass(i, { recordingUrl: e.target.value })} className="input" placeholder="https://... (add after class)" />
                </Field>
              </div>
              <textarea value={lc.description || ''} onChange={(e) => updateLiveClass(i, { description: e.target.value })} rows={2} className="input mt-3 resize-y" placeholder="Class description (optional)" />
              <textarea value={lc.notes || ''} onChange={(e) => updateLiveClass(i, { notes: e.target.value })} rows={2} className="input mt-3 resize-y" placeholder="Notes / prep instructions (optional)" />
            </div>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2 className="text-lg font-bold">Ratings and visibility</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Rating (0-5)"><input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={set('rating')} className="input" /></Field>
          <Field label="Rating count"><input type="number" min="0" value={form.ratingCount} onChange={set('ratingCount')} className="input" /></Field>
          <label className="flex cursor-pointer items-end gap-2 pb-3 text-sm font-semibold text-navy-600">
            <input type="checkbox" checked={form.isDemoRating} onChange={(e) => setForm({ ...form, isDemoRating: e.target.checked })} className="h-4 w-4 rounded border-navy-300 text-brand-600" />
            Mark rating as demo data
          </label>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-navy-100 p-4">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="h-5 w-5 rounded border-navy-300 text-brand-600" />
          <span><span className="block text-sm font-bold">Published</span><span className="text-xs text-navy-400">Unpublished courses are hidden from students.</span></span>
        </label>
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-navy-100 bg-white/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <Link to="/admin/courses" className="btn-outline">Cancel</Link>
        <button disabled={saving} className="btn-primary !px-7">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> {isEdit ? 'Save changes' : 'Create course'}</>}</button>
      </div>
    </form>
  );
}
