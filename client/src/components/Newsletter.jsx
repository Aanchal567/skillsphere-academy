import { useState } from 'react';
import { Mail, Loader2, Send } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../utils/validate';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const r = await api.subscribe(trimmed);
      toast.success(r.message);
      setEmail('');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container-x py-16">
      <div className="relative overflow-hidden rounded-[2rem] bg-navy-950 px-6 py-12 sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-600/30 text-brand-200">
            <Mail className="h-6 w-6" />
          </span>
          <h2 className="mt-5 text-3xl font-extrabold text-white sm:text-4xl">Learn something new every week</h2>
          <p className="mt-3 text-navy-300">Get new course launches, career tips and learning roadmaps in your inbox. No spam, unsubscribe anytime.</p>
          <form onSubmit={submit} noValidate className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="you@example.com"
              className={`input !border-navy-700 !bg-navy-900 !py-3 !text-white placeholder:!text-navy-400 focus:!ring-brand-500/30 ${error ? '!border-red-400' : ''}`}
            />
            <button disabled={busy} className="btn-primary !py-3 whitespace-nowrap">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Subscribe</>}
            </button>
          </form>
          {error && <p className="mt-2.5 text-xs font-semibold text-red-400">{error}</p>}
        </div>
      </div>
    </section>
  );
}
