import { FormEvent, useState } from 'react';
import { Event, categories } from '../lib/types';
export type EventInput = Omit<Event, 'id' | 'capacity'>;
export function EventForm({
  event,
  busy,
  onSave,
}: {
  event?: Event;
  busy: boolean;
  onSave: (input: EventInput) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const localDate = event
    ? new Date(new Date(event.date).getTime() - new Date(event.date).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : '';
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const err: Record<string, string> = {};
    if (!f.name.trim()) err.name = 'Please enter an event name.';
    if (!/^[A-Z0-9-]{3,20}$/.test(f.code.trim().toUpperCase()))
      err.code = 'Use 3–20 letters, numbers or hyphens.';
    if (!f.venue.trim()) err.venue = 'Please enter a venue.';
    if (!f.date || !Number.isFinite(new Date(f.date).getTime()))
      err.date = 'Choose a valid date and time.';
    if (!Number.isFinite(Number(f.price)) || Number(f.price) < 0 || Number(f.price) > 100000)
      err.price = 'Enter a price between ₹0 and ₹100,000.';
    if (
      !Number.isInteger(Number(f.seatsAvailable)) ||
      Number(f.seatsAvailable) < 0 ||
      Number(f.seatsAvailable) > 1000000
    )
      err.seatsAvailable = 'Enter a whole number from 0 to 1,000,000.';
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({
      code: f.code.trim().toUpperCase(),
      name: f.name.trim(),
      venue: f.venue.trim(),
      address: f.address.trim() || null,
      category: f.category as Event['category'],
      date: new Date(f.date).toISOString(),
      price: Number(f.price),
      seatsAvailable: Number(f.seatsAvailable),
    });
  }
  const field = (
    name: string,
    label: string,
    type = 'text',
    value: string | number = '',
    extra: Record<string, string | number> = {},
  ) => (
    <label key={name}>
      {label}
      <input
        aria-label={label}
        name={name}
        type={type}
        defaultValue={value}
        aria-invalid={!!errors[name]}
        aria-describedby={`${name}-error`}
        {...extra}
      />
      {errors[name] && (
        <span className="field-error" id={`${name}-error`}>
          {errors[name]}
        </span>
      )}
    </label>
  );
  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        {field('name', 'Event name', 'text', event?.name || '', { maxLength: 120 })}
        {field('code', 'Event code', 'text', event?.code || '', { maxLength: 20 })}
        {field('venue', 'Venue', 'text', event?.venue || '', { maxLength: 160 })}
        {field('address', 'Full venue address (for directions)', 'text', event?.address || '', {
          maxLength: 300,
        })}
        <label>
          Category
          <select name="category" defaultValue={event?.category || 'concert'}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {field('date', 'Date and time (your timezone)', 'datetime-local', localDate)}
        {field('price', 'Ticket price (₹)', 'number', event?.price ?? 0, {
          min: 0,
          max: 100000,
          step: '.01',
        })}
        {!event ? (
          field('seatsAvailable', 'Initial seats', 'number', 100, { min: 0, max: 1000000, step: 1 })
        ) : (
          <input type="hidden" name="seatsAvailable" value={event.seatsAvailable} />
        )}
      </div>
      {event && (
        <p className="small muted">
          Inventory is preserved when you edit details. Use “Add seats” to increase availability.
        </p>
      )}
      <button className="button primary full" disabled={busy}>
        {busy ? 'Saving…' : event ? 'Save changes' : 'Create event'}
      </button>
    </form>
  );
}
