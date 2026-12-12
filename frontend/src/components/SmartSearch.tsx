import { useState, FormEvent } from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { api } from '../lib/api';
import { Event, EventPage, eventDate, money } from '../lib/types';
import { Modal } from './Modal';
export function SmartSearch({
  onClose,
  onApply,
  onBook,
}: {
  onClose: () => void;
  onApply: (filters: Record<string, string | number>) => void;
  onBook: (event: Event) => void;
}) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<EventPage>();
  const [filters, setFilters] = useState<Record<string, string | number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function search(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setError('');
    try {
      const data = await api<EventPage>(`/events/smart-search?q=${encodeURIComponent(query)}`);
      setResult(data);
      setFilters(data.filters || {});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  async function remove(key: string) {
    const next = { ...filters };
    delete next[key];
    setFilters(next);
    setBusy(true);
    setError('');
    try {
      const data = await api<EventPage>(
        `/events/search?${new URLSearchParams(Object.entries(next).map(([k, v]) => [k, String(v)]))}`,
      );
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title="What's your kind of plan?" onClose={onClose} wide>
      <p className="muted">A concert under ₹500? A tech talk this weekend? Just ask.</p>
      <form onSubmit={search}>
        <label>
          Describe your plan
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={200}
            placeholder="Cheap concerts this weekend under 500"
            required
          />
        </label>
        <button className="button primary full" disabled={busy || !query.trim()}>
          <Sparkles size={18} />
          {busy ? 'Finding your plan…' : 'Find my plan'}
        </button>
      </form>
      <p className="small muted privacy-note">
        Your search text may be sent to Google Gemini. Please leave personal information out. AI
        suggests filters only.
      </p>
      {error && (
        <p role="alert" className="error-box">
          {error}
        </p>
      )}
      {result && (
        <section className="smart-results" aria-live="polite">
          {result.fallback && <p className="fallback-note">{result.message}</p>}
          <span className="eyebrow">MATCHED FILTERS</span>
          <div className="chips">
            {Object.entries(filters).map(([k, v]) => (
              <button
                disabled={busy}
                aria-label={`Remove ${k} filter`}
                key={k}
                onClick={() => remove(k)}
              >
                {k}: {v} ×
              </button>
            ))}
          </div>
          <p className="small muted">
            {result.total} matching {result.total === 1 ? 'event' : 'events'} · You can adjust these
            filters.
          </p>
          {result.items.slice(0, 3).map((e) => (
            <button
              className="smart-result"
              key={e.id}
              onClick={() => onBook(e)}
              disabled={e.seatsAvailable === 0 || new Date(e.date).getTime() <= Date.now()}
            >
              <div>
                <strong>{e.name}</strong>
                <span>
                  {eventDate(e.date)} IST · {e.venue}
                </span>
              </div>
              <span>
                {e.seatsAvailable === 0 ? 'Sold out' : money(e.price)} <ArrowUpRight size={16} />
              </span>
            </button>
          ))}
          <button className="button full" disabled={busy} onClick={() => onApply(filters)}>
            Show these results <ArrowUpRight size={18} />
          </button>
        </section>
      )}
    </Modal>
  );
}
