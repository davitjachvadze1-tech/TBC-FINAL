import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '../../src/types/timetable.ts';

// Read signing secret from environment; fall back to an ephemeral in-memory random key for local preview
const JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const JWT_EXPIRES_IN = '12h';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: Role;
  full_name: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthTokenPayload;
}

export function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, JWT_SECRET);
  if (typeof decoded !== 'object' || decoded === null) {
    throw new Error('Invalid token payload');
  }
  const obj = decoded as Record<string, unknown>;
  if (
    typeof obj.sub !== 'string' ||
    typeof obj.email !== 'string' ||
    (obj.role !== 'admin' && obj.role !== 'teacher' && obj.role !== 'student_parent') ||
    typeof obj.full_name !== 'string'
  ) {
    throw new Error('Malformed token claims');
  }
  return {
    sub: obj.sub,
    email: obj.email,
    role: obj.role,
    full_name: obj.full_name,
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'ავტორიზაცია აუცილებელია. გთხოვთ შეხვიდეთ სისტემაში.' });
    return;
  }
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'სესიის ვადა ამოიწურა ან ტოკენი არასწორია.' });
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'ავტორიზაცია აუცილებელია.' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'ამ მოქმედების შესრულების უფლება არ გაქვთ.' });
      return;
    }
    next();
  };
}
