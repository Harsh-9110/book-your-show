import { SmartSearchService } from '../services/smart-search';
import { SearchService } from '../services/search';
import { Request, Response } from 'express';
import { EventService } from '../services/events';
export class EventController {
  constructor(
    private service: EventService,
    private searchService: SearchService,
    private smart: SmartSearchService,
  ) {}
  list = async (req: Request, res: Response) => {
    res.json(await this.searchService.search(req.query));
  };
  update = async (req: Request, res: Response) => {
    res.json(await this.service.update(String(req.params.id), req.body));
  };
  remove = async (req: Request, res: Response) => {
    await this.service.remove(String(req.params.id));
    res.status(204).end();
  };
  addSeats = async (req: Request, res: Response) => {
    res.json(await this.service.addSeats(String(req.params.id), req.body));
  };
  smartSearch = async (req: Request, res: Response) => {
    res.json(await this.smart.find(req.query.q));
  };
  stats = async (_req: Request, res: Response) => {
    res.json(await this.service.stats());
  };
  all = async (req: Request, res: Response) => {
    res.json(await this.service.all(req.query));
  };
  create = async (req: Request, res: Response) => {
    res.status(201).json(await this.service.create(req.body));
  };
}
