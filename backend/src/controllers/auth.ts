import { Request, Response } from 'express';
import { AuthService } from '../services/auth';
export class AuthController {
  constructor(private service: AuthService) {}
  login = async (req: Request, res: Response) => {
    res.json(await this.service.login(req.body));
  };
  register = async (req: Request, res: Response) => {
    res.status(201).json(await this.service.register(req.body));
  };
}
