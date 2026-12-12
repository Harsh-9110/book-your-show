import { Link } from 'react-router-dom';
import { ArrowUpRight, Music2, Sparkles, Ticket, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
export function Landing() {
  const reduced = useReducedMotion();
  return (
    <main className="landing container">
      <section className="landing-hero">
        <div>
          <span className="eyebrow">
            <span className="live-dot" /> FOR THE DAYS YOU'LL TALK ABOUT
          </span>
          <h1>
            Good plans
            <br />
            start <em>here.</em>
          </h1>
          <p className="hero-copy">
            The front row. The last encore. The people who make it all worth it. Find your next
            great moment on campus.
          </p>
          <Link className="button primary" to="/login">
            Find your next moment <ArrowUpRight size={20} />
          </Link>
          <p className="small muted">Concerts, campus fests, sport & a little serendipity.</p>
        </div>
        <motion.div
          className="hero-art"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="art-label">LESS SCROLLING. MORE LIVING.</div>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <span className="giant-star" aria-hidden="true">
            ✷
          </span>
          <div className="illustration-ticket">
            <div className="row">
              <span className="eyebrow">ADMIT ONE GREAT MEMORY</span>
              <Ticket size={24} />
            </div>
            <h2>
              Your next
              <br />
              <em>great story.</em>
            </h2>
            <div className="ticket-perf" />
            <div className="row">
              <span>YOU + YOUR PEOPLE</span>
              <ArrowUpRight />
            </div>
          </div>
          <span className="art-sticker">
            <Music2 size={18} /> See you out there.
          </span>
        </motion.div>
      </section>
      <div className="category-ribbon" tabIndex={0} role="region" aria-label="Event categories">
        {['Concerts', 'Conferences', 'Sports', 'Theatre', 'Festivals'].map((c) => (
          <span key={c}>
            {c}
            <span aria-hidden="true">✦</span>
          </span>
        ))}
      </div>
      <section className="landing-bottom">
        <div>
          <span className="eyebrow">A SMALL PLAN. A BIG MEMORY.</span>
          <h2>
            Make room for
            <br />
            something <em>good.</em>
          </h2>
        </div>
        <div className="feature-note">
          <Sparkles />
          <h3>Say it your way.</h3>
          <p>
            “A concert this weekend under ₹500.” Smart search helps you find your kind of thing.
          </p>
        </div>
        <div className="feature-note">
          <Ticket />
          <h3>Your ticket, sorted.</h3>
          <p>
            Pick your seats, confirm, and keep your digital ticket close. Plans change? Cancel
            before it starts.
          </p>
          <Link to="/register">
            Join the crowd <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
