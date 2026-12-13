import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { Event, eventDate, money, directionsUrl } from '../lib/types';
const symbols = { concert: '◎', conference: '⌘', sports: '◉', theatre: '◐', festival: '✷' };
export function EventCard({ event, onBook }: { event: Event; onBook: (event: Event) => void }) {
  const started = new Date(event.date).getTime() <= Date.now();
  const unavailable = started
    ? 'Event already started'
    : event.seatsAvailable === 0
      ? 'Sold out'
      : '';
  return (
    <article className="event-card">
      <div className={`event-art ${event.category}`} aria-hidden="true">
        <span className="art-category">{event.category}</span>
        <span className="event-symbol">{symbols[event.category]}</span>
        <span className="art-edition">THE CAMPUS EDIT / {event.code}</span>
        {event.seatsAvailable > 0 && event.seatsAvailable <= 5 && (
          <span className="urgency">Only {event.seatsAvailable} left</span>
        )}
      </div>
      <div className="event-content">
        <p className="event-time">{eventDate(event.date)} IST</p>
        <h3>{event.name}</h3>
        <p className="venue">
          <MapPin size={14} />
          {event.venue}
        </p>
        {directionsUrl(event) && (
          <a
            className="small"
            href={directionsUrl(event)!}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions
          </a>
        )}
        <div
          className="seat-track"
          role="img"
          aria-label={`${event.seatsAvailable} seats available`}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${Math.max(0, Math.min(100, 100 - (event.seatsAvailable / Math.max(1, event.capacity)) * 100))}%`,
            }}
          />
        </div>
        <div className="card-perf" />
        <div className="row card-bottom">
          <div>
            <span className="small muted">PER PERSON</span>
            <strong>{event.price === 0 ? 'Free' : money(event.price)}</strong>
          </div>
          <button className="button primary" onClick={() => onBook(event)} disabled={!!unavailable}>
            {unavailable || 'Book'}
            {!unavailable && <ArrowUpRight size={16} />}
          </button>
        </div>
      </div>
    </article>
  );
}
