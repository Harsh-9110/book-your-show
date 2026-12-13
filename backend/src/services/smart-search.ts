import { z } from 'zod';
import { Clock } from '../clock';
import { SearchService, filterSchema } from './search';
export interface AiClient {
  parse(query: string, now: Date): Promise<unknown>;
}
export class SmartSearchService {
  constructor(
    private ai: AiClient,
    private search: SearchService,
    private clock: Clock,
  ) {}
  async find(raw: unknown) {
    const q = z.string().trim().min(1).max(200).parse(raw);
    try {
      const filters = filterSchema.parse(await this.ai.parse(q, this.clock.now()));
      if (!Object.keys(filters).length) throw new Error('No useful filters');
      return { ...(await this.search.search(filters)), filters, fallback: false };
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error);
      // Keep the provider diagnostic server-side; users still get a safe keyword fallback.
      console.error('Smart search fallback', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: details.slice(0, 500),
      });
      const filters = { q };
      return {
        ...(await this.search.search(filters)),
        filters,
        fallback: true,
        message:
          'Smart search is unavailable. Showing plain keyword matches instead. Try an event name or venue.',
      };
    }
  }
}
