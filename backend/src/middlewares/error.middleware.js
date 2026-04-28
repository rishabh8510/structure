import logger from '../config/logger.js';
import { AppError } from '../utils/appError.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, _next) {
  // Default values
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';
  let errors     = err.errors     || null;

  // Prisma errors
  if (err.code === 'P2002') {
    statusCode = 409;
    message    = 'A record with this value already exists';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message    = 'Record not found';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError')  { statusCode = 401; message = 'Invalid token'; }
  if (err.name === 'TokenExpiredError')  { statusCode = 401; message = 'Token expired'; }

  // Log server errors
  if (statusCode >= 500) {
    logger.error(`[${req.method}] ${req.path} — ${statusCode}: ${message}`, {
      stack: err.stack,
      body:  req.body,
      user:  req.user?.id,
    });
  }

  const response = { success: false, message };
  if (errors)                                   response.errors = errors;
  if (env.NODE_ENV === 'development' && statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
