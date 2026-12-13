import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Ticket, CalendarDays, IndianRupee } from 'lucide-react';
import { api } from '../lib/api';
import { Event, EventPage, eventDate, money } from '../lib/types';
import { Modal } from '../components/Modal';
import { EventForm, EventInput } from '../components/EventForm';
import { QrCameraScanner } from '../components/QrCameraScanner';
export function Admin({ notify }: { notify: (message: string) => void }) {
  const cache = useQueryClient();
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState<'create' | 'edit' | 'delete' | 'seats' | null>(null);
  const [selected, setSelected] = useState<Event>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [checkinMessage, setCheckinMessage] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);
  async function checkIn(value = reference) {
    setCheckingIn(true);
    setCheckinMessage('');
    try {
      const booking = await api<{ tickets: number; event: Event }>('/bookings/check-in', 'POST', {
        reference: value.trim(),
      });
      setCheckinMessage(
        `Checked in ${booking.tickets} ticket${booking.tickets === 1 ? '' : 's'} for ${booking.event.name}.`,
      );
      setReference('');
      await cache.invalidateQueries({ queryKey: ['bookings'] });
    } catch (e) {
      setCheckinMessage(e instanceof Error ? e.message : 'Check-in failed.');
    } finally {
      setCheckingIn(false);
    }
  }
  const events = useQuery({
    queryKey: ['admin', 'events', page],
    queryFn: () => api<EventPage>(`/events/admin/all?page=${page}&limit=20`),
  });
  const stats = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () =>
      api<{ events: number; ticketsSold: number; revenue: number }>('/events/admin/stats'),
  });
  function open(action: typeof mode, event?: Event) {
    setSelected(event);
    setMode(action);
    setError('');
  }
  async function mutate(path: string, method: string, body?: unknown) {
    setBusy(true);
    setError('');
    try {
      await api(path, method, body);
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['admin'] }),
        cache.invalidateQueries({ queryKey: ['events'] }),
        cache.invalidateQueries({ queryKey: ['bookings'] }),
      ]);
      setMode(null);
      notify('Your changes are saved.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  function save(input: EventInput) {
    void mutate(selected ? `/events/${selected.id}` : '/events', selected ? 'PUT' : 'POST', input);
  }
  return (
    <main className="container page">
      <div className="row admin-heading">
        <div>
          <span className="eyebrow">BEHIND THE GOOD TIMES</span>
          <h1>Make it happen.</h1>
          <p className="muted">Your events, your crowd. Keep everything running smoothly.</p>
        </div>
        <button className="button primary" onClick={() => open('create')}>
          <Plus size={18} />
          Add event
        </button>
      </div>
      <form
        className="checkin-form"
        onSubmit={(e) => {
          e.preventDefault();
          void checkIn();
        }}
      >
        <h2>Check in tickets</h2>
        <p className="small muted">
          Scan with your camera, use a scanner that types the QR value, or enter the booking
          reference.
        </p>
        <label>
          QR or booking reference
          <input
            aria-label="QR or booking reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            autoComplete="off"
            required
          />
        </label>
        <button className="button primary" disabled={checkingIn || !reference.trim()}>
          {checkingIn ? 'Checking in…' : 'Check in'}
        </button>
        <QrCameraScanner
          disabled={checkingIn}
          onScan={(value) => {
            setReference(value);
            void checkIn(value);
          }}
        />
        {checkinMessage && <p role="status">{checkinMessage}</p>}
      </form>
      <div className="stats-strip">
        {[
          [CalendarDays, 'Events', stats.data?.events],
          [Ticket, 'Tickets sold', stats.data?.ticketsSold],
          [IndianRupee, 'Confirmed revenue', stats.data ? money(stats.data.revenue) : undefined],
        ].map(([Icon, label, value]) => {
          const Symbol = Icon as typeof Ticket;
          return (
            <div key={String(label)}>
              <Symbol size={20} />
              <div>
                <span>{String(label)}</span>
                <strong>{value === undefined ? '—' : String(value)}</strong>
              </div>
            </div>
          );
        })}
      </div>
      {stats.isError && (
        <p className="error-box" role="alert">
          Statistics couldn't load. {stats.error.message}
        </p>
      )}
      <div className="section-label">
        <h2>Your line-up</h2>
        <span className="small muted">Upcoming and past events</span>
      </div>
      {events.isPending ? (
        <div className="skeleton-card" aria-label="Loading admin events" />
      ) : events.isError ? (
        <p role="alert" className="error-box">
          {events.error.message}
        </p>
      ) : !events.data.items.length ? (
        <div className="empty-state">
          <h3>A blank stage. Endless possibilities.</h3>
          <p>Add your first event to get started.</p>
        </div>
      ) : (
        <div className="admin-list">
          {events.data.items.map((e) => (
            <article key={e.id} className="admin-event">
              <div className={`admin-icon ${e.category}`}>
                <Ticket />
              </div>
              <div className="admin-event-info">
                <h3>{e.name}</h3>
                <p>
                  {e.code} · {eventDate(e.date)} IST
                </p>
                <span>
                  {e.seatsAvailable} available / {e.capacity} total · {money(e.price)}
                </span>
              </div>
              <div className="admin-actions">
                <button
                  className="icon-button"
                  aria-label={`Edit ${e.name}`}
                  onClick={() => open('edit', e)}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-button"
                  aria-label={`Add seats to ${e.name}`}
                  onClick={() => open('seats', e)}
                >
                  <Plus size={17} />
                </button>
                <button
                  className="icon-button"
                  aria-label={`Delete ${e.name}`}
                  onClick={() => open('delete', e)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {events.data && events.data.total > 20 && (
        <nav className="pagination" aria-label="Admin event pages">
          <button className="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span>Page {page}</span>
          <button
            className="button"
            disabled={page * 20 >= events.data.total}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </nav>
      )}
      {mode && (
        <Modal
          wide={mode === 'create' || mode === 'edit'}
          title={
            {
              create: 'Set the scene.',
              edit: 'A little fine-tuning.',
              delete: 'Delete this event?',
              seats: 'Make room for more.',
            }[mode]
          }
          onClose={() => {
            if (!busy) setMode(null);
          }}
        >
          {error && (
            <p role="alert" className="error-box">
              {error}
            </p>
          )}
          {(mode === 'create' || mode === 'edit') && (
            <EventForm event={selected} busy={busy} onSave={save} />
          )}
          {mode === 'delete' && (
            <>
              <p>
                <strong>{selected?.name}</strong> will be permanently removed. Events with booking
                history cannot be deleted.
              </p>
              <div className="dialog-actions">
                <button className="button" disabled={busy} onClick={() => setMode(null)}>
                  Keep event
                </button>
                <button
                  className="button danger"
                  disabled={busy}
                  onClick={() => mutate(`/events/${selected!.id}`, 'DELETE')}
                >
                  {busy ? 'Deleting…' : 'Delete event'}
                </button>
              </div>
            </>
          )}
          {mode === 'seats' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const seats = Number(new FormData(e.currentTarget).get('seats'));
                if (!Number.isInteger(seats) || seats < 1 || seats > 1000000) {
                  setError('Enter a positive whole number up to 1,000,000.');
                  return;
                }
                void mutate(`/events/${selected!.id}/add-seats`, 'POST', { seats });
              }}
            >
              <p>
                {selected?.name} currently has {selected?.seatsAvailable} seats available.
              </p>
              <label>
                Seats to add
                <input name="seats" type="number" min="1" max="1000000" step="1" required />
              </label>
              <button className="button primary full" disabled={busy}>
                {busy ? 'Adding…' : 'Confirm seats'}
              </button>
            </form>
          )}
        </Modal>
      )}
    </main>
  );
}
