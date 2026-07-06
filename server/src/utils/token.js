import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/** Sign a JWT for the authenticated user */
export function signToken(userId) {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/** Verify JWT and return payload (throws on invalid/expired) */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
