import User from '../models/User.js';
import { verifyToken } from '../utils/token.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Require Authorization: Bearer <token> and attach req.user.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new AppError('Not authorized — please log in', 401);
  }

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError('Invalid or expired token — please log in again', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  req.user = user;
  next();
});
