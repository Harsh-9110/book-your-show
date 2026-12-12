import { useEffect, useState } from 'react';
import { Coffee } from 'lucide-react';
export function ServerStatus() {
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    const update = (event: Event) =>
      setWaiting((n) => Math.max(0, n + (event as CustomEvent<number>).detail));
    window.addEventListener('api:slow', update);
    return () => window.removeEventListener('api:slow', update);
  }, []);
  return waiting > 0 ? (
    <div className="wake-banner" role="status">
      <Coffee size={18} />
      <span>Waking up the server, about a minute. Your request is still on its way.</span>
    </div>
  ) : null;
}
