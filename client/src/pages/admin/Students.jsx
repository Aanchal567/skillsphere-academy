import { useEffect, useState } from 'react';
import { Search, Trash2, UserCheck, UserX, Users } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/DashboardShell';
import { ConfirmDialog } from '../../components/ui';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { dateFmt, initials } from '../../utils/format';

export default function Students() {
  const toast = useToast();
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSearch(input), 350);
    return () => clearTimeout(t);
  }, [input]);

  const { data, loading, error, reload } = useAsync(() => api.admin.students(search), [search]);
  const students = data?.students || [];

  const toggle = async (s) => {
    try {
      await api.admin.updateStudent(s._id, { isActive: !s.isActive });
      toast.success(s.isActive ? 'Student deactivated' : 'Student activated');
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.admin.deleteStudent(toDelete._id);
      toast.success('Student deleted');
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <PageHeader title="Students" text={`${data?.count ?? 0} registered students`} />
      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
        <input value={input} onChange={(e) => setInput(e.target.value)} className="input !pl-11" placeholder="Search by name or email…" aria-label="Search students" />
      </div>

      {loading && <Spinner />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && students.length === 0 && <EmptyState icon={Users} title="No students found" text={search ? 'Try a different search.' : 'Students will appear here after they register.'} />}

      {students.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-navy-100 bg-navy-50/60 text-xs font-extrabold uppercase tracking-wider text-navy-400">
              <tr><th className="px-5 py-3">Student</th><th className="px-3 py-3">Joined</th><th className="px-3 py-3">Courses</th><th className="px-3 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {students.map((s) => (
                <tr key={s._id} className="hover:bg-navy-50/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-xs font-extrabold text-brand-700">{initials(s.name)}</span>
                      <div className="min-w-0"><p className="font-bold">{s.name}</p><p className="truncate text-xs text-navy-400">{s.email}</p></div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-navy-600">{dateFmt(s.createdAt)}</td>
                  <td className="px-3 py-3 font-bold">{s.enrollmentCount}</td>
                  <td className="px-3 py-3"><span className={`chip ${s.isActive ? '!bg-emerald-50 !text-emerald-700' : '!bg-red-50 !text-red-700'}`}>{s.isActive ? 'Active' : 'Deactivated'}</span></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => toggle(s)} className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 text-navy-600 hover:bg-navy-50" aria-label={s.isActive ? 'Deactivate' : 'Activate'} title={s.isActive ? 'Deactivate' : 'Activate'}>{s.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}</button>
                      <button onClick={() => setToDelete(s)} className="grid h-9 w-9 place-items-center rounded-lg border border-navy-100 text-red-600 hover:bg-red-50" aria-label="Delete" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog open={!!toDelete} danger busy={busy} title="Delete this student?" text={`${toDelete?.name} and all their enrollments will be removed. Payment records are kept for accounting.`} confirmLabel="Delete student" onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
