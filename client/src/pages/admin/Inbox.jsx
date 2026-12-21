import { Mail } from 'lucide-react';
import { api } from '../../api/client';
import useAsync from '../../hooks/useAsync';
import { PageHeader } from '../../components/DashboardShell';
import { Spinner, ErrorState, EmptyState } from '../../components/States';
import { dateFmt } from '../../utils/format';

export default function Inbox() {
  const { data, loading, error, reload } = useAsync(() => api.admin.messages(), []);
  const messages = data?.messages || [];
  return (
    <>
      <PageHeader title="Inbox" text={`Contact form messages · ${data?.subscribers ?? 0} newsletter subscribers`} />
      {loading && <Spinner />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!loading && !error && messages.length === 0 && <EmptyState icon={Mail} title="No messages yet" text="Messages sent from the Contact page appear here." />}
      <div className="space-y-4">
        {messages.map((m) => (
          <article key={m._id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">{m.name} <a href={`mailto:${m.email}`} className="ml-1 text-sm font-semibold text-brand-700 hover:underline">{m.email}</a></p>
              <p className="text-xs text-navy-400">{dateFmt(m.createdAt)}</p>
            </div>
            {m.subject && <p className="mt-1 text-sm font-bold text-navy-800">{m.subject}</p>}
            <p className="mt-2 whitespace-pre-line text-sm text-navy-600">{m.message}</p>
          </article>
        ))}
      </div>
    </>
  );
}
