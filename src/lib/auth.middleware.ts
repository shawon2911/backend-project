import { Request, Response, NextFunction } from 'express';
import { verifyToken } from './auth';

// Extend Express Request type to attach user info
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

// Middleware to protect routes (require valid JWT)
export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized access. Token missing or invalid.',
    });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    });
  }

  req.user = decoded;
  next();
};

// Middleware to restrict routes by role (e.g. ADMIN only)
export const authorizeRoles = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You do not have permission to perform this action.',
      });
    }
    next();
  };
};