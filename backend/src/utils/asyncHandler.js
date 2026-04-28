/**
 * Wraps async route handlers to catch errors automatically.
 * express-async-errors package also handles this globally,
 * but this explicit wrapper is useful for clarity.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
