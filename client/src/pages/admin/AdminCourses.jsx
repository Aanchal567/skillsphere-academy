import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Eye, EyeOff, Plus, BookOpen, Check, Video } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/DashboardShell';
import CourseThumb from '../../components/CourseThumb';
import { ConfirmDialog } from '../../components/ui';
import { Spinner, ErrorState, EmptyState } from '../../components/States';

function PriceCell({ course, onSaved }) {
  const toast = useToast();
  const [val, setVal] = useState(String(course.price));
  const [busy, setBusy] = useState(false);
  const dirty = Number(val) !== course.price;

  const save = async () => {
    const price = Number(val);
    if (Number.isNaN(price) || price < 0) return toast.error('Enter a valid price');
    setBusy(true);
    try {
      await api.admin.updateCourse(course._id, { price });
      toast.success(`Price updated for "${course.title}"`);
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-sm font-bold text-navy-400">₹</span>
      <input type="number" min="0" value={val} onChange={(e) => setVal(e.target.value)} className="input !w-24 !px-2.5 !py-1.5" aria-label={`Price for ${course.title}`} />
      {dirty && (
        <button onClick={save} disabled={busy} className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white hover:bg-brand-700" aria-label="Save price"><Check className="h-4 w-4" /></button>
      )}
    </div>
  );
}

export default function AdminCourses() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.admin.courses(), []);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const togglePublish = async (c) => {
    try {
      await api.admin.updateCourse(c._id, { isPublished: !c.isPublished });
      toast.success(c.isPublished ? 'Course unpublished' : 'Course published');
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.admin.deleteCourse(toDelete._id);
      toast.success('Course deleted');
      setToDelete(null);
      reload();
    } catch (e) {
      toast.error(e.message);
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  };

  const courses = data?.courses || [];

  return (
    <>
      <PageHeader title="Courses" text="Create, edit, price and publish your courses." action={<Link to="/admin/courses/new" className="btn-primary"><Plus className="h-4 w-4" /> Add course</Link>} />
      {loading && <Spinner />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && courses.length === 0 && <EmptyState icon={BookOpen} title="No courses yet" text="Add your first course to get started." action={<Link to="/admin/courses/new" className="btn-primary">Add course</Link>} />}

      {courses.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-navy-100 bg-navy-50/60 text-xs font-extrabold uppercase tracking-wider text-navy-400">
              <tr><th className="px-5 py-3">Course</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price (INR)</th><th className="px-3 py-3">Students</th><th className="px-3 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {courses.map((c) => (
                <tr key={c._id} className="transition hover:bg-navy-50/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <CourseThumb course={c} className="h-12 w-20 shrink-0 rounded-lg" />
                      <div className="min-w-0"><p className="max-w-[220px] truncate font-bold text-navy-900">{c.title}</p><p className="text-xs text-navy-400">{c.instructor?.name} · {(c.liveClasses || []).length} live {(c.liveClasses || []).length === 1 ? 'class' : 'classes'}</p></div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-navy-600">{c.category}</td>
                  <td className="px-3 py-3"><PriceCell key={`${c._id}-${c.price}`} course={c} onSaved={reload} /></td>
                  <td className="px-3 py-3 font-bold">{c.enrolledCount}</td>
                  <td className="px-3 py-3"><span className={`chip ${c.isPublished ? '!bg-emerald-50 !text-emerald-700' : '!bg-amber-50 !text-amber-700'}`}>{c.isPublished ? 'Published' : 'Draft'}</span></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link to={`/admin/courses/${c._id}#live-classes`} className="btn-outline !px-2.5 !py-1.5 text-xs" title="Manage live classes"><Video className="h-3.5 w-3.5" /> Live classes</Link>
                      <button onClick={() => togglePublish(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 text-navy-600 hover:bg-navy-50" aria-label={c.isPublished ? 'Unpublish' : 'Publish'} title={c.isPublished ? 'Unpublish' : 'Publish'}>{c.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                      <Link to={`/admin/courses/${c._id}`} className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 text-brand-700 hover:bg-brand-50" aria-label="Edit" title="Edit"><Pencil className="h-4 w-4" /></Link>
                      <button onClick={() => setToDelete(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 text-red-600 hover:bg-red-50" aria-label="Delete" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        danger
        busy={busy}
        title="Delete this course?"
        text={`"${toDelete?.title}" will be permanently removed. Courses with enrolled students cannot be deleted (unpublish them instead).`}
        confirmLabel="Delete course"
        onConfirm={remove}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
