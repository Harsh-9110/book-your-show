import { Request, Response } from 'express';
import { BookingService } from '../services/bookings';
export class BookingController {
  constructor(private service: BookingService) {}
  list = async (_req: Request, res: Response) => {
    res.json(await this.service.list(res.locals.user.id));
  };
  cancel = async (req: Request, res: Response) => {
    res.json(await this.service.cancel(String(req.params.id), res.locals.user.id));
  };
  book = async (req: Request, res: Response) => {
    const result = await this.service.book(
      String(req.params.id),
      res.locals.user.id,
      req.body,
      req.header('Idempotency-Key'),
    );
    res.status(result.replayed ? 200 : 201).json(result.booking);
  };
  checkIn = async (req: Request, res: Response) => {
    res.json(await this.service.checkIn(String(req.body?.reference || ''), res.locals.user.id));
  };
}
