import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../utils/jwt';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export function authenticateJWT(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access token missing or invalid' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired access token' });
  }
}

export function authorizeRoles(...allowedRoles: ('STUDENT' | 'COUNSELOR' | 'INSTITUTION')[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role as any)) {
      console.error(`Authorization failed. Expected one of: ${allowedRoles}, Got: ${req.user?.role}`);
      return res.status(403).json({ success: false, message: `Forbidden: Insufficient privileges. Expected ${allowedRoles.join(',')}, got ${req.user?.role}` });
    }
    next();
  };
}
