import type { Request, Response, NextFunction } from 'express';

export interface ApiError {
  error: string;
  status: number;
  detail?: string;
}

/**
 * Global error handler. Returns structured JSON errors.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error('[error]', err.message, err.stack);

  const status = (err as unknown as { status?: number }).status ?? 500;
  const body: ApiError = {
    error: status === 500 ? 'Internal Server Error' : err.message,
    status,
  };

  res.status(status).json(body);
}
