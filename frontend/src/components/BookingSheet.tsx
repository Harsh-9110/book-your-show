import { useRef, useState } from 'react';
import { Minus, Plus, Ticket, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { Event, Booking, money, eventDate } from '../lib/types';
import { Modal } from './Modal';
export function BookingSheet({
  event,
  onClose,
  onSuccess,
}: {
  event: Event;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const requestKey = useRef('');
  const reason =
    new Date(event.date).getTime() <= Date.now()
      ? 'Event already started'
      : event.seatsAvailable === 0
        ? 'Sold out'
        : '';
  async function confirm() {
    setBusy(true);
    setError('');
    try {
      if (!requestKey.current)
        requestKey.current =
          globalThis.crypto?.randomUUID?.() ??
          `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const result = await api<Booking>(
        `/events/${event.id}/book`,
        'POST',
        { tickets },
        { 'Idempotency-Key': requestKey.current },
      );
      onSuccess({ ...result, event });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title="A good plan starts here."
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <div className={`booking-art ${event.category}`}>
        <Ticket size={40} />
        <span>{event.category}</span>
      </div>
      <h3 className="sheet-event-title">{event.name}</h3>
      <p className="muted small">
        {eventDate(event.date)} IST
        <br />
        {event.venue}
      </p>
      <div className="booking-count row">
        <div>
          <strong>How many of you?</strong>
          <p className="small muted">
            {event.seatsAvailable} seats available · {money(event.price)} each
          </p>
        </div>
        <div className="stepper">
          <button
            className="icon-button"
            aria-label="Fewer tickets"
            disabled={tickets <= 1 || busy || !!reason}
            onClick={() => {
              requestKey.current = '';
              setTickets((t) => t - 1);
            }}
          >
            <Minus size={16} />
          </button>
          <output aria-live="polite" aria-label="Ticket count">
            {tickets}
          </output>
          <button
            className="icon-button"
            aria-label="More tickets"
            disabled={tickets >= event.seatsAvailable || busy || !!reason}
            onClick={() => {
              requestKey.current = '';
              setTickets((t) => t + 1);
            }}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div className="booking-total row" data-testid="booking-total">
        <span>
          Total <small className="muted">· no booking fees</small>
        </span>
        <strong>{money(event.price * tickets)}</strong>
      </div>
      {error && (
        <p role="alert" className="error-box">
          {error}
        </p>
      )}
      <button className="button primary full" disabled={busy || !!reason} onClick={confirm}>
        {reason || (busy ? 'Confirming…' : 'Confirm booking')}
        {!reason && <ArrowRight size={18} />}
      </button>
      <p className="small muted booking-note">
        This is a demo booking. No payment is collected. You can cancel before the event starts.
      </p>
    </Modal>
  );
}
