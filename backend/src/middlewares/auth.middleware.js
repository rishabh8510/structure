import { verifyAccessToken } from '../config/jwt.js';
import { prisma } from '../database/prisma.js';
import { UnauthorizedError, ForbiddenError } from '../utils/appError.js';

/**
 * Authenticate request via Bearer token or httpOnly cookie
 */
export async function authenticate(req, _res, next) {
  let token = null;

  // 1. Try Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // 2. Try httpOnly cookie
  if (!token && req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) throw new UnauthorizedError('Authentication required');

  const decoded = verifyAccessToken(token);

  // Fetch user and verify still active
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true, email: true, role: true, status: true,
      firstName: true, lastName: true,
    },
  });

  if (!user)                  throw new UnauthorizedError('User not found');
  if (user.status === 'BLOCKED') throw new ForbiddenError('Account blocked');

  req.user = user;
  next();
}

/**
 * Role-based access control
 * Usage: authorize('ADMIN', 'SUPER_ADMIN')
 */
export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) throw new UnauthorizedError();
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(`Role '${req.user.role}' is not allowed`);
    }
    next();
  };
}
