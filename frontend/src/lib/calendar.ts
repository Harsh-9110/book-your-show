import { Booking } from './types';
const escape = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
const utc = (date: string | number) =>
  new Date(date)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
function fold(line: string) {
  let result = '',
    bytes = 0;
  for (const char of line) {
    const length = new TextEncoder().encode(char).length;
    if (bytes + length > 74) {
      result += '\r\n ';
      bytes = 1;
    }
    result += char;
    bytes += length;
  }
  return result;
}
export function calendarFile(b: Booking) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BOOK-YOUR-SHOW//Campus Events//EN',
    'BEGIN:VEVENT',
    `UID:${b.id}@book-your-show`,
    `DTSTAMP:${utc(b.createdAt)}`,
    `DTSTART:${utc(b.event.date)}`,
    `DTEND:${utc(new Date(b.event.date).getTime() + 7200000)}`,
    `SUMMARY:${escape(b.event.name)}`,
    `LOCATION:${escape(b.event.venue)}`,
    `DESCRIPTION:${escape(`Booking ${b.id}. ${b.tickets} ticket(s). Calendar duration is an estimated two hours.`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}
export const calendarUrl = (b: Booking) =>
  `data:text/calendar;charset=utf-8,${encodeURIComponent(calendarFile(b))}`;
