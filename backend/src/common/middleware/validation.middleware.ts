import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class ValidationMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Validate request headers
    const contentType = req.headers['content-type'];
    
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      if (!contentType || !contentType.includes('application/json')) {
        return res.status(400).json({
          error: 'Invalid Content-Type',
          message: 'Content-Type must be application/json'
        });
      }
    }

    // Validate request size
    const contentLength = parseInt(req.headers['content-length'] as string);
    const MAX_REQUEST_SIZE = 10 * 1024 * 1024; // 10MB
    
    if (contentLength > MAX_REQUEST_SIZE) {
      return res.status(413).json({
        error: 'Request too large',
        message: 'Request size exceeds maximum limit'
      });
    }

    // Sanitize input
    this.sanitizeInput(req);

    next();
  }

  private sanitizeInput(req: Request) {
    const sanitize = (obj: any) => {
      if (typeof obj === 'string') {
        // Remove potentially dangerous characters
        return obj
          .replace(/[<>]/g, '')
          .trim();
      }
      
      if (Array.isArray(obj)) {
        return obj.map(sanitize);
      }
      
      if (obj && typeof obj === 'object') {
        const sanitized: any = {};
        for (const key in obj) {
          if (obj.hasOwnProperty(key)) {
            sanitized[key] = sanitize(obj[key]);
          }
        }
        return sanitized;
      }
      
      return obj;
    };

    if (req.body) {
      req.body = sanitize(req.body);
    }

    if (req.query) {
      req.query = sanitize(req.query);
    }

    if (req.params) {
      req.params = sanitize(req.params);
    }
  }
}