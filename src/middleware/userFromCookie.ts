// src/middleware/userFromCookie.ts
import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      userId?: string | null;
    }
  }
}

export function userFromCookie(req: Request, _res: Response, next: NextFunction) {
  const cookieUser = req.cookies?.ct_user;
  req.userId = typeof cookieUser === 'string' ? cookieUser : null;
  next();
}
