export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}
export interface Session {
  user: User;
  token: string;
}
export type Category = 'concert' | 'conference' | 'sports' | 'theatre' | 'festival';
export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  address?: string | null;
  category: Category;
  date: string;
  price: number;
  seatsAvailable: number;
  capacity: number;
}
export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: string;
  status: 'CONFIRMED' | 'CANCELLED';
  checkedInAt?: string | null;
  event: Event;
}
export interface EventPage {
  items: Event[];
  total: number;
  page: number;
  limit: number;
  filters?: Record<string, string | number>;
  fallback?: boolean;
  message?: string;
}
export const categories: Category[] = ['concert', 'conference', 'sports', 'theatre', 'festival'];
export const money = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: n % 1 ? 2 : 0,
  }).format(n);
export const eventDate = (date: string) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(date));
export const directionsUrl = (event: Event) =>
  event.address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(event.address)}`
    : null;
