import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errors';
export const authenticate: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  try {
    if (!header?.startsWith('Bearer ')) throw new Error('missing');
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET!, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub) throw new Error('invalid');
    res.locals.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.'));
  }
};
export const adminOnly: RequestHandler = (_req, res, next) => {
  if (res.locals.user.role !== 'ADMIN')
    return next(new AppError(403, 'FORBIDDEN', 'Only an administrator can do that.'));
  next();
};
