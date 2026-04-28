import { ValidationError } from '../utils/appError.js';

/**
 * Validate req.body against a Zod schema
 */
export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field:   e.path.join('.'),
        message: e.message,
      }));
      throw new ValidationError(errors);
    }
    req.body = result.data; // use parsed+coerced data
    next();
  };
}

/**
 * Validate req.query against a Zod schema
 */
export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field:   e.path.join('.'),
        message: e.message,
      }));
      throw new ValidationError(errors);
    }
    req.query = result.data;
    next();
  };
}
