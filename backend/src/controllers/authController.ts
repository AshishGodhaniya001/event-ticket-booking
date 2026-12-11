import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';

export class AuthController {
  constructor(private readonly auth: AuthService) {}
  register = async (req: Request, res: Response, next: NextFunction) => {
    try { res.status(201).json(await this.auth.register(req.body)); }
    catch (error) { next(error); }
  };
}
