import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export const errors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(422).json({
      error: {
        code: 'VALIDATION',
        message: error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
      },
    });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    res.status(409).json({
      error: {
        code: 'CONFLICT',
        message: 'That email or event code is already in use. Please choose another.',
      },
    });
    return;
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    ['P2003', 'P2025'].includes(error.code)
  ) {
    const missing = error.code === 'P2025';
    res
      .status(missing ? 404 : 409)
      .json({
        error: {
          code: missing ? 'NOT_FOUND' : 'HAS_BOOKINGS',
          message: missing
            ? 'This item no longer exists. Please refresh.'
            : 'This event has booking history and cannot be deleted.',
        },
      });
    return;
  }
  if (error instanceof SyntaxError) {
    res.status(400).json({
      error: {
        code: 'BAD_REQUEST',
        message: 'The request is not valid JSON. Please check the format.',
      },
    });
    return;
  }
  const known = error instanceof AppError;
  res.status(known ? error.status : 500).json({
    error: {
      code: known ? error.code : 'INTERNAL',
      message: known ? error.message : 'Something went wrong. Please try again.',
    },
  });
};
