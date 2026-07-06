/**
 * Wraps async route handlers so Express forwards errors to error middleware.
 * Avoids try/catch boilerplate in every controller.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
