import rateLimit from 'express-rate-limit';
import { TooManyRequestsError } from '../utils/appError.js';

const handler = (_req, _res, next) => {
  next(new TooManyRequestsError('Too many requests — please slow down'));
};

export const globalRateLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 min
  max:             200,
  standardHeaders: true,
  legacyHeaders:   false,
  handler,
});

export const authRateLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             10,
  standardHeaders: true,
  legacyHeaders:   false,
  handler,
});

export const passwordRateLimiter = rateLimit({
  windowMs:        60 * 60 * 1000, // 1 hour
  max:             5,
  standardHeaders: true,
  legacyHeaders:   false,
  handler,
});
