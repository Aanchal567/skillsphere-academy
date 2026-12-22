import { useState } from 'react';
import { Loader2, Save, KeyRound } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/DashboardShell';
import { FormError } from '../../components/States';
import { Field } from '../../components/ui';
import { dateFmt, initials } from '../../utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', city: user.city || '', bio: user.bio || '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Full name must be at least 2 characters.');
    setSaving(true);
    try {
      const r = await api.updateProfile(form);
      setUser(r.user);
      toast.success('Profile updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const changePw = async (e) => {
    e.preventDefault();
    setPwError('');
    if (!pw.currentPassword) return setPwError('Current password is required.');
    if (pw.newPassword.length < 8) return setPwError('New password must be at least 8 characters.');
    setPwBusy(true);
    try {
      await api.changePassword(pw);
      toast.success('Password changed');
      setPw({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="My profile" text="Manage your personal information and password." />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <form onSubmit={save} noValidate className="card space-y-5 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-navy-900 to-brand-600 font-display text-xl font-extrabold text-white">{initials(user.name)}</span>
            <div>
              <p className="font-display text-lg font-bold">{user.name}</p>
              <p className="text-sm text-navy-400">Member since {dateFmt(user.createdAt)}</p>
            </div>
          </div>
          <FormError message={error} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name"><input required minLength={2} value={form.name} onChange={set('name')} className="input" /></Field>
            <Field label="Email" hint="Email cannot be changed."><input value={user.email} disabled className="input cursor-not-allowed bg-navy-50" /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set('phone')} className="input" placeholder="+91 98765 43210" /></Field>
            <Field label="City"><input value={form.city} onChange={set('city')} className="input" placeholder="Your city" /></Field>
          </div>
          <Field label="About you"><textarea rows={4} maxLength={500} value={form.bio} onChange={set('bio')} className="input resize-y" placeholder="Tell us about your goals…" /></Field>
          <button disabled={saving} className="btn-primary">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save changes</>}</button>
        </form>

        <form onSubmit={changePw} noValidate className="card h-fit space-y-5 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-lg font-bold"><KeyRound className="h-5 w-5 text-brand-600" /> Change password</h2>
          <FormError message={pwError} />
          <Field label="Current password"><input type="password" required autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className="input" /></Field>
          <Field label="New password" hint="At least 8 characters, with a letter and a number."><input type="password" required minLength={8} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="input" /></Field>
          <button disabled={pwBusy} className="btn-dark">{pwBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update password'}</button>
        </form>
      </div>
    </>
  );
}
