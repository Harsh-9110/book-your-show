import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';
import { Check, CalendarPlus } from 'lucide-react';
import { Booking, eventDate, money, directionsUrl } from '../lib/types';
import { calendarUrl } from '../lib/calendar';
import { Modal } from './Modal';
export function DigitalTicket({ booking: b, onClose }: { booking: Booking; onClose: () => void }) {
  return (
    <Modal title="You're on the list." onClose={onClose}>
      <motion.div
        className="digital-ticket"
        initial={{ y: 16, rotate: -3 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
      >
        <div className="ticket-top">
          <span className="confirmed">
            <Check size={14} /> BOOKING CONFIRMED
          </span>
          <h2>{b.event.name}</h2>
          <p>
            {eventDate(b.event.date)} IST
            <br />
            {b.event.venue}
          </p>
          <div className="row">
            <strong>
              {b.tickets} {b.tickets === 1 ? 'ticket' : 'tickets'}
            </strong>
            <span>{money(b.totalPrice)}</span>
          </div>
        </div>
        <div className="ticket-bottom">
          <QRCodeSVG
            value={`BOOK-YOUR-SHOW:${b.id}`}
            size={140}
            title="Booking reference QR code"
            marginSize={2}
          />
          <p className="eyebrow">YOUR BOOKING REFERENCE</p>
          <code>{b.id}</code>
          <p className="small muted">
            Keep this reference for your plans.
            <br />
            The QR contains your booking reference.
          </p>
        </div>
      </motion.div>
      <a className="button full" download={`book-your-show-${b.id}.ics`} href={calendarUrl(b)}>
        <CalendarPlus size={18} />
        Add to calendar
      </a>
      {directionsUrl(b.event) && (
        <a
          className="button full"
          href={directionsUrl(b.event)!}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions
        </a>
      )}
      <p className="small muted booking-note">Calendar entry reserves an estimated two hours.</p>
    </Modal>
  );
}
