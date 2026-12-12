import { ServerStatus } from './components/ServerStatus';
import { useEffect, useState, startTransition } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { Ticket, Compass, Sparkles, LayoutDashboard, LogOut, CheckCircle2, X } from 'lucide-react';
import { Session, Event, Booking } from './lib/types';
import { setToken } from './lib/api';
import { ThemeToggle } from './components/ThemeToggle';
import { Landing } from './pages/Landing';
import { AuthPage } from './pages/AuthPage';
import { Explore } from './pages/Explore';
import { MyBookings } from './pages/MyBookings';
import { Admin } from './pages/Admin';
import { BookingSheet } from './components/BookingSheet';
import { DigitalTicket } from './components/DigitalTicket';
import { SmartSearch } from './components/SmartSearch';
export function App() {
  const [cache] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: 15000, refetchOnWindowFocus: true } },
      }),
  );
  const [session, setSession] = useState<Session | null>(null);
  const [booking, setBooking] = useState<Event | null>(null);
  const [ticket, setTicket] = useState<Booking | null>(null);
  const [smart, setSmart] = useState(false);
  const [filters, setFilters] = useState<Record<string, string | number>>({});
  const [toast, setToast] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (session && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSmart((s) => !s);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [session]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const expired = () => {
      startTransition(() => {
        setSession(null);
        setBooking(null);
        setTicket(null);
        setSmart(false);
        cache.clear();
        navigate('/login');
        setToast('Your session ended. Please sign in again.');
      });
    };
    const failed = (e: globalThis.Event) => setToast((e as CustomEvent<string>).detail);
    window.addEventListener('api:expired', expired);
    window.addEventListener('api:error', failed);
    return () => {
      window.removeEventListener('api:expired', expired);
      window.removeEventListener('api:error', failed);
    };
  }, [cache, navigate]);
  function login(value: Session) {
    setToken(value.token);
    cache.clear();
    setSession(value);
    navigate('/explore');
  }
  function logout() {
    startTransition(() => {
      setToken('');
      setSession(null);
      setSmart(false);
      setBooking(null);
      setTicket(null);
      cache.clear();
      navigate('/');
    });
  }
  function book(event: Event) {
    setSmart(false);
    setBooking(event);
  }
  function booked(value: Booking) {
    setBooking(null);
    setTicket(value);
    setToast('You’re booked. A good time is on the way.');
    void cache.invalidateQueries({ queryKey: ['events'] });
    void cache.invalidateQueries({ queryKey: ['bookings'] });
    void cache.invalidateQueries({ queryKey: ['admin'] });
  }
  const links = (
    <>
      <NavLink to="/explore">
        <Compass size={17} />
        <span>Explore</span>
      </NavLink>
      <NavLink to="/bookings">
        <Ticket size={17} />
        <span>My tickets</span>
      </NavLink>
      {session?.user.role === 'ADMIN' && (
        <NavLink to="/admin">
          <LayoutDashboard size={17} />
          <span>Manage</span>
        </NavLink>
      )}
    </>
  );
  return (
    <QueryClientProvider client={cache}>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <header className="site-header">
          <div className="container header-inner">
            <Link
              className="brand"
              to={session ? '/explore' : '/'}
              aria-label="BOOK-YOUR-SHOW home"
            >
              <span className="brand-icon">
                <Ticket size={23} />
              </span>
              <span>
                BOOK-YOUR-SHOW<small>GOOD TIMES, GREAT COMPANY.</small>
              </span>
            </Link>
            <nav className="desktop-nav" aria-label="Main navigation">
              {session ? (
                links
              ) : (
                <span className="header-tagline">A little more life, outside the screen.</span>
              )}
            </nav>
            <div className="header-actions">
              {session && (
                <button
                  className="icon-button desktop-only"
                  aria-label="Open smart search"
                  onClick={() => setSmart(true)}
                >
                  <Sparkles size={18} />
                </button>
              )}
              <ThemeToggle />
              {session ? (
                <>
                  <span className="avatar" title={session.user.name}>
                    {session.user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <button className="icon-button" aria-label="Sign out" onClick={logout}>
                    <LogOut size={17} />
                  </button>
                </>
              ) : (
                <Link className="button primary header-signin" to="/login">
                  Sign in <span aria-hidden="true">↗</span>
                </Link>
              )}
            </div>
          </div>
        </header>
        <ServerStatus />
        <div id="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={session ? <Navigate to="/explore" replace /> : <Landing />} />
            <Route
              path="/login"
              element={
                session ? (
                  <Navigate to="/explore" replace />
                ) : (
                  <AuthPage key="login" mode="login" onSuccess={login} />
                )
              }
            />
            <Route
              path="/register"
              element={
                session ? (
                  <Navigate to="/explore" replace />
                ) : (
                  <AuthPage key="register" mode="register" onSuccess={login} />
                )
              }
            />
            <Route
              path="/explore"
              element={
                session ? (
                  <Explore
                    key={JSON.stringify(filters)}
                    initialFilters={filters}
                    onBook={book}
                    onSmartSearch={() => setSmart(true)}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/bookings"
              element={
                session ? (
                  <MyBookings onTicket={setTicket} notify={setToast} />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/admin"
              element={
                !session ? (
                  <Navigate to="/login" replace />
                ) : session.user.role === 'ADMIN' ? (
                  <Admin notify={setToast} />
                ) : (
                  <Navigate to="/explore" replace />
                )
              }
            />
            <Route
              path="*"
              element={
                <main className="container page empty-state">
                  <h1>A little off the map.</h1>
                  <p>That page doesn't exist. Let's find your next good plan.</p>
                  <Link className="button primary" to={session ? '/explore' : '/'}>
                    Back to the good times
                  </Link>
                </main>
              }
            />
          </Routes>
        </div>
        <footer className="site-footer container">
          <span>
            BOOK-YOUR-SHOW <span className="muted">/ The Mela project</span>
          </span>
          <span className="muted">Find your people. Make a memory.</span>
        </footer>
        {session && (
          <nav className="bottom-nav" aria-label="Mobile navigation">
            {links}
            <button onClick={() => setSmart(true)}>
              <Sparkles size={18} />
              <span>Ask AI</span>
            </button>
          </nav>
        )}
        {booking && (
          <BookingSheet event={booking} onClose={() => setBooking(null)} onSuccess={booked} />
        )}
        {ticket && <DigitalTicket booking={ticket} onClose={() => setTicket(null)} />}
        {smart && (
          <SmartSearch
            onClose={() => setSmart(false)}
            onBook={book}
            onApply={(f) => {
              setFilters(f);
              setSmart(false);
              navigate('/explore');
            }}
          />
        )}
        {toast && (
          <div className="toast" role="status">
            <CheckCircle2 size={20} />
            <span>{toast}</span>
            <button aria-label="Dismiss notification" onClick={() => setToast('')}>
              <X size={16} />
            </button>
          </div>
        )}
      </MotionConfig>
    </QueryClientProvider>
  );
}
