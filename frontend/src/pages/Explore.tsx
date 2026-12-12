import { useState, FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Sparkles,
  ArrowUpRight,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../lib/api';
import { Event, EventPage, categories } from '../lib/types';
import { EventCard } from '../components/EventCard';
function indiaCalendarDate(value: string | number | undefined) {
  return value ? new Date(new Date(value).getTime() + 330 * 60000).toISOString().slice(0, 10) : '';
}
export function Explore({
  onBook,
  onSmartSearch,
  initialFilters = {},
}: {
  onBook: (event: Event) => void;
  onSmartSearch: () => void;
  initialFilters?: Record<string, string | number>;
}) {
  const [filters, setFilters] = useState<Record<string, string | number>>(initialFilters);
  const [page, setPage] = useState(1);
  const [advanced, setAdvanced] = useState(false);
  const params = new URLSearchParams({
    ...Object.fromEntries(Object.entries(filters).map(([k, v]) => [k, String(v)])),
    page: String(page),
    limit: '12',
  });
  const result = useQuery({
    queryKey: ['events', params.toString()],
    queryFn: () => api<EventPage>(`/events/search?${params}`),
  });
  function apply(values: Record<string, string | number>) {
    setFilters(values);
    setPage(1);
  }
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q') || '');
    apply({ ...filters, q });
  }
  function more(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const next = { ...filters };
    for (const k of ['venue', 'minPrice', 'maxPrice', 'dateFrom', 'dateTo', 'sort', 'order']) {
      const value = String(data[k] || '');
      if (value)
        next[k] = k.startsWith('date')
          ? new Date(`${value}T${k === 'dateTo' ? '23:59:59' : '00:00:00'}+05:30`).toISOString()
          : value;
      else delete next[k];
    }
    apply(next);
  }
  return (
    <main className="container explore">
      <section className="discover-hero">
        <div>
          <span className="eyebrow">
            THE CAMPUS EDIT <span aria-hidden="true">/</span> GO MAKE A MEMORY
          </span>
          <h1>
            Your next
            <br />
            <em>“you had to be there.”</em>
          </h1>
          <p>Big nights. New ideas. Good company. Find your kind of plan.</p>
        </div>
        <div className="discover-mark" aria-hidden="true">
          ✷
          <span>
            GOOD TIMES
            <br />
            AHEAD
          </span>
        </div>
      </section>
      <section className="discovery-tools" aria-label="Find events">
        <form className="search-bar" onSubmit={search}>
          <Search size={20} />
          <input
            key={String(filters.q || '')}
            type="search"
            name="q"
            aria-label="Search events by name or venue"
            placeholder="An artist, an event, a place…"
            defaultValue={filters.q || ''}
          />
          <button className="button primary" aria-label="Search events">
            Search <ArrowUpRight size={16} />
          </button>
        </form>
        <button className="smart-launch" onClick={onSmartSearch}>
          <Sparkles size={18} />
          <span>
            Have a plan in mind? <strong>Ask smart search</strong>
          </span>
          <kbd>⌘ K</kbd>
        </button>
      </section>
      <div className="filter-row">
        <div className="category-tabs">
          <button
            className={!filters.category ? 'selected' : ''}
            onClick={() => {
              const f = { ...filters };
              delete f.category;
              apply(f);
            }}
          >
            All events
          </button>
          {categories.map((c) => (
            <button
              className={filters.category === c ? 'selected' : ''}
              key={c}
              onClick={() => apply({ ...filters, category: c })}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          className="filter-toggle"
          onClick={() => setAdvanced((v) => !v)}
          aria-expanded={advanced}
        >
          <SlidersHorizontal size={16} />
          More filters
        </button>
      </div>
      {advanced && (
        <form key={JSON.stringify(filters)} className="advanced-filters" onSubmit={more}>
          <label>
            Venue
            <input name="venue" defaultValue={filters.venue || ''} />
          </label>
          <label>
            Minimum price
            <input name="minPrice" type="number" min="0" defaultValue={filters.minPrice || ''} />
          </label>
          <label>
            Maximum price
            <input name="maxPrice" type="number" min="0" defaultValue={filters.maxPrice || ''} />
          </label>
          <label>
            From date
            <input name="dateFrom" type="date" defaultValue={indiaCalendarDate(filters.dateFrom)} />
          </label>
          <label>
            To date
            <input name="dateTo" type="date" defaultValue={indiaCalendarDate(filters.dateTo)} />
          </label>
          <label>
            Sort events
            <select name="sort" defaultValue={filters.sort || 'date'}>
              <option value="date">Date</option>
              <option value="price">Price</option>
              <option value="name">Name</option>
            </select>
          </label>
          <label>
            Order
            <select name="order" defaultValue={filters.order || 'asc'}>
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
          <button className="button primary">Apply filters</button>
        </form>
      )}
      {Object.keys(filters).filter((k) => filters[k] !== '' && k !== 'category').length > 0 && (
        <div className="chips">
          {Object.entries(filters)
            .filter(([k, v]) => v !== '' && k !== 'category')
            .map(([k, v]) => (
              <button
                key={k}
                onClick={() => {
                  const f = { ...filters };
                  delete f[k];
                  apply(f);
                }}
                aria-label={`Remove ${k} filter`}
              >
                {k}: {v} ×
              </button>
            ))}
          <button onClick={() => apply({})}>Clear all</button>
        </div>
      )}
      <div className="section-label">
        <h2>Worth stepping out for</h2>
        <span className="small muted">
          {result.data ? `${result.data.total} upcoming events` : 'Finding your next plan…'}
        </span>
      </div>
      {result.isPending ? (
        <div className="event-grid" aria-label="Loading events">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      ) : result.isError ? (
        <div role="alert" className="empty-state">
          <h3>We couldn't load the line-up.</h3>
          <p>{result.error.message}</p>
          <button className="button" onClick={() => result.refetch()}>
            Try again
          </button>
        </div>
      ) : result.data.items.length === 0 ? (
        <div className="empty-state">
          <Sparkles size={32} />
          <h3>No plans match just yet.</h3>
          <p>Try another name, a wider date range, or clear your filters.</p>
          <button className="button" onClick={() => apply({})}>
            Show all events
          </button>
        </div>
      ) : (
        <div className="event-grid">
          {result.data.items.map((e) => (
            <EventCard key={e.id} event={e} onBook={onBook} />
          ))}
        </div>
      )}
      {result.data && result.data.total > 12 && (
        <nav className="pagination" aria-label="Event pages">
          <button
            className="icon-button"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft />
          </button>
          <span>
            Page {page} of {Math.ceil(result.data.total / 12)}
          </span>
          <button
            className="icon-button"
            aria-label="Next page"
            disabled={page * 12 >= result.data.total}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight />
          </button>
        </nav>
      )}
      <div className="explore-footer">
        <span>LESS FOMO. MORE FRONT ROW.</span>
        <span>Made for your next memory. ✦</span>
      </div>
    </main>
  );
}
