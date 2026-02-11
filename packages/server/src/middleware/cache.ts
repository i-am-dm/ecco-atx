import { createHash } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

/**
 * ETag caching middleware. Hashes the JSON response body and returns
 * 304 Not Modified if the client sends a matching If-None-Match header.
 */
export function etag() {
  return (_req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = (body: unknown) => {
      const json = JSON.stringify(body);
      const hash = `"${createHash('md5').update(json).digest('hex')}"`;

      res.setHeader('ETag', hash);

      if (_req.headers['if-none-match'] === hash) {
        res.status(304).end();
        return res;
      }

      res.setHeader('Content-Type', 'application/json');
      return originalJson(body);
    };

    next();
  };
}
