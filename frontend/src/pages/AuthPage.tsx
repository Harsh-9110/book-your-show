import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Ticket } from 'lucide-react';
import { api } from '../lib/api';
import { Session } from '../lib/types';
export function AuthPage({
  mode,
  onSuccess,
}: {
  mode: 'login' | 'register';
  onSuccess: (session: Session) => void;
}) {
  const registering = mode === 'register';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const issues: Record<string, string> = {};
    if (registering && !data.name.trim()) issues.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      issues.email = 'Enter a valid email address.';
    if (!data.password) issues.password = 'Enter your password.';
    else if (
      registering &&
      !(
        data.password.length >= 8 &&
        data.password.length <= 72 &&
        /[A-Z]/.test(data.password) &&
        /[a-z]/.test(data.password) &&
        /[0-9]/.test(data.password)
      )
    )
      issues.password = 'Use 8–72 characters, including uppercase, lowercase and a number.';
    setFields(issues);
    if (Object.keys(issues).length) return;
    setError('');
    setBusy(true);
    try {
      onSuccess(await api<Session>(`/auth/${mode}`, 'POST', data));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-layout container">
      <aside className="auth-story">
        <span className="eyebrow">YOUR PEOPLE. YOUR PLANS.</span>
        <h1>
          A little less
          <br />
          ordinary.
          <br />
          <em>A lot more you.</em>
        </h1>
        <div className="auth-symbol" aria-hidden="true">
          ✷
        </div>
        <p>One account. A campus full of possibilities.</p>
      </aside>
      <section className="auth-form">
        <Ticket className="auth-ticket" size={32} />
        <h2>{registering ? 'Come on in.' : 'Good to see you.'}</h2>
        <p className="muted">
          {registering
            ? 'Make an account. Make some memories.'
            : 'Sign in to find your next great plan.'}
        </p>
        <form onSubmit={submit} noValidate>
          {registering && (
            <label>
              Your name
              <input
                aria-label="Your name"
                name="name"
                autoComplete="name"
                maxLength={80}
                aria-invalid={!!fields.name}
                aria-describedby="name-error"
              />
              {fields.name && (
                <span id="name-error" className="field-error">
                  {fields.name}
                </span>
              )}
            </label>
          )}
          <label>
            Email address
            <input
              aria-label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              aria-invalid={!!fields.email}
              aria-describedby="email-error"
            />
            {fields.email && (
              <span id="email-error" className="field-error">
                {fields.email}
              </span>
            )}
          </label>
          <label>
            Password
            <input
              aria-label="Password"
              name="password"
              type="password"
              autoComplete={registering ? 'new-password' : 'current-password'}
              aria-invalid={!!fields.password}
              aria-describedby="password-help"
            />
            <span id="password-help" className={fields.password ? 'field-error' : 'small muted'}>
              {fields.password ||
                (registering
                  ? '8–72 characters with uppercase, lowercase and a number.'
                  : 'Your account password.')}
            </span>
          </label>
          {error && (
            <p role="alert" className="error-box">
              {error}
            </p>
          )}
          <button className="button primary full" disabled={busy}>
            {busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
            <ArrowUpRight size={18} />
          </button>
        </form>
        <p className="auth-switch">
          {registering ? 'Already part of the crowd?' : 'New around here?'}{' '}
          <Link to={registering ? '/login' : '/register'}>
            {registering ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
