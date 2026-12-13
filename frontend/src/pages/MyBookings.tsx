import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Ticket, CalendarPlus, ArrowUpRight } from 'lucide-react';
import { api } from '../lib/api';
import { Booking, eventDate, money, directionsUrl } from '../lib/types';
import { calendarUrl } from '../lib/calendar';
import { Modal } from '../components/Modal';
export function MyBookings({
  onTicket,
  notify,
}: {
  onTicket: (booking: Booking) => void;
  notify: (message: string) => void;
}) {
  const cache = useQueryClient();
  const result = useQuery({
    queryKey: ['bookings'],
    queryFn: () => api<Booking[]>('/bookings/me'),
  });
  const [selected, setSelected] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function cancel() {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      await api(`/bookings/${selected.id}/cancel`, 'POST');
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['bookings'] }),
        cache.invalidateQueries({ queryKey: ['events'] }),
        cache.invalidateQueries({ queryKey: ['admin'] }),
      ]);
      setSelected(null);
      notify('Booking cancelled. Your seats have been returned.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container page">
      <div className="page-heading">
        <span className="eyebrow">THE PLANS YOU SAID YES TO</span>
        <h1>
          Your tickets.
          <br />
          <em>Your good times.</em>
        </h1>
        <p className="muted">Everything you need for your next moment, in one place.</p>
      </div>
      {result.isPending ? (
        <div className="skeleton-card" aria-label="Loading bookings" />
      ) : result.isError ? (
        <div role="alert" className="error-box">
          {result.error.message}
          <button className="button" onClick={() => result.refetch()}>
            Try again
          </button>
        </div>
      ) : !result.data.length ? (
        <div className="empty-state">
          <Ticket size={40} />
          <h3>Your next story is waiting.</h3>
          <p>Find an event you love. Your tickets will appear here.</p>
          <Link to="/explore" className="button primary">
            Explore events <ArrowUpRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="booking-list">
          {result.data.map((b) => {
            const started = new Date(b.event.date).getTime() <= Date.now();
            const cancelled = b.status === 'CANCELLED';
            return (
              <article className="history-ticket" key={b.id}>
                <div className={`history-art ${b.event.category}`} aria-hidden="true">
                  <Ticket size={40} />
                </div>
                <div className="history-body">
                  <div className="row">
                    <span className={`status ${cancelled ? 'cancelled' : ''}`}>
                      {cancelled
                        ? 'Cancelled'
                        : b.checkedInAt
                          ? 'Checked in'
                          : started
                            ? 'Past event'
                            : 'Confirmed'}
                    </span>
                    <span className="small muted">
                      {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'} · {money(b.totalPrice)}
                    </span>
                  </div>
                  <h2>{b.event.name}</h2>
                  <p className="small muted">
                    {eventDate(b.event.date)} IST · {b.event.venue}
                  </p>
                  <code className="small muted">{b.id}</code>
                  <div className="history-actions">
                    {!cancelled && (
                      <>
                        <button className="button primary" onClick={() => onTicket(b)}>
                          View ticket
                        </button>
                        <a
                          className="button"
                          download={`book-your-show-${b.id}.ics`}
                          href={calendarUrl(b)}
                        >
                          <CalendarPlus size={16} />
                          Add to calendar
                        </a>
                        {directionsUrl(b.event) && (
                          <a
                            className="button"
                            href={directionsUrl(b.event)!}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Get directions
                          </a>
                        )}
                      </>
                    )}
                    <button
                      className="text-button"
                      disabled={cancelled || started || !!b.checkedInAt}
                      onClick={() => {
                        setSelected(b);
                        setError('');
                      }}
                    >
                      {cancelled
                        ? 'Already cancelled'
                        : b.checkedInAt
                          ? 'Already checked in'
                          : started
                            ? 'Event already started'
                            : 'Cancel booking'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {selected && (
        <Modal
          title="Change of plans?"
          onClose={() => {
            if (!busy) setSelected(null);
          }}
        >
          <p>
            Cancel {selected.tickets} {selected.tickets === 1 ? 'ticket' : 'tickets'} for{' '}
            <strong>{selected.event.name}</strong>? The seats will be made available to someone
            else.
          </p>
          {error && (
            <p className="error-box" role="alert">
              {error}
            </p>
          )}
          <div className="dialog-actions">
            <button className="button" onClick={() => setSelected(null)} disabled={busy}>
              Keep my tickets
            </button>
            <button className="button danger" onClick={cancel} disabled={busy}>
              {busy ? 'Cancelling…' : 'Yes, cancel booking'}
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
