import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ApiError } from '../utils/http.js';

export const signToken = (user) =>
  jwt.sign(
    { sub: String(user.id), role: user.role, email: user.email, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  );

const readToken = (req) => {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
};

export const optionalAuth = (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, config.jwtSecret);
      req.user = {
        id: Number(payload.sub),
        role: payload.role,
        email: payload.email,
        name: payload.name,
      };
    } catch {
      /* expired or tampered token: continue as a guest */
    }
  }
  next();
};

export const requireAuth = (req, _res, next) =>
  req.user ? next() : next(ApiError.unauthorized());

export const requireAdmin = (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (req.user.role !== 'admin') return next(ApiError.forbidden('الصفحة دي للمشرفين بس'));
  return next();
};
