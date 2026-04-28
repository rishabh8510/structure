import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../../database/prisma.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiryDate,
} from '../../config/jwt.js';
import { sendEmail, emailTemplates } from '../../config/mailer.js';
import { CacheService } from '../../services/cache.service.js';
import { env } from '../../config/env.js';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  BadRequestError,
} from '../../utils/appError.js';

const BCRYPT_ROUNDS = parseInt(env.BCRYPT_ROUNDS);

// ─── Cookie options ───────────────────────────────────────────
export const accessCookieOptions = {
  httpOnly: true,
  secure:   env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   15 * 60 * 1000, // 15 min
};

export const refreshCookieOptions = {
  httpOnly: true,
  secure:   env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days
};

// ─── Helper: issue token pair ─────────────────────────────────
async function issueTokenPair(userId, role) {
  const accessToken  = signAccessToken({ userId, role });
  const refreshToken = signRefreshToken({ userId, role });

  // Store hashed refresh token in DB
  const hashedRefresh = await bcrypt.hash(refreshToken, 10);
  await prisma.token.create({
    data: {
      userId,
      token:     hashedRefresh,
      type:      'REFRESH',
      expiresAt: getRefreshTokenExpiryDate(),
    },
  });

  return { accessToken, refreshToken };
}

// ─── Register ─────────────────────────────────────────────────
export async function registerUser({ firstName, lastName, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ConflictError('Email already registered');

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: { firstName, lastName, email, password: hashedPassword },
    select: { id: true, email: true, firstName: true, lastName: true, role: true },
  });

  await sendEmail({
    to: email,
    ...emailTemplates.welcomeEmail(firstName),
  });

  await prisma.auditLog.create({
    data: { userId: user.id, action: 'REGISTER', ipAddress: null },
  });

  return user;
}

// ─── Login ────────────────────────────────────────────────────
export async function loginUser({ email, password }, ipAddress) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (user.status === 'BLOCKED') {
    throw new UnauthorizedError('Your account has been blocked');
  }

  const { accessToken, refreshToken } = await issueTokenPair(user.id, user.role);

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data:  { lastLoginAt: new Date() },
  });

  await prisma.auditLog.create({
    data: { userId: user.id, action: 'LOGIN', ipAddress },
  });

  const safeUser = {
    id: user.id, email: user.email,
    firstName: user.firstName, lastName: user.lastName,
    role: user.role, status: user.status,
  };

  return { user: safeUser, accessToken, refreshToken };
}

// ─── Refresh Token (rotation) ─────────────────────────────────
export async function refreshTokens(incomingRefreshToken) {
  if (!incomingRefreshToken) throw new UnauthorizedError('Refresh token required');

  const decoded = verifyRefreshToken(incomingRefreshToken);

  // Find all valid refresh tokens for this user
  const storedTokens = await prisma.token.findMany({
    where: {
      userId:    decoded.userId,
      type:      'REFRESH',
      isRevoked: false,
      expiresAt: { gt: new Date() },
    },
  });

  // Compare against stored hashes
  let matchedToken = null;
  for (const t of storedTokens) {
    if (await bcrypt.compare(incomingRefreshToken, t.token)) {
      matchedToken = t;
      break;
    }
  }

  if (!matchedToken) throw new UnauthorizedError('Invalid refresh token');

  // Revoke old token (rotation)
  await prisma.token.update({
    where: { id: matchedToken.id },
    data:  { isRevoked: true },
  });

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, role: true, status: true },
  });

  if (!user || user.status === 'BLOCKED') throw new UnauthorizedError('User unavailable');

  return issueTokenPair(user.id, user.role);
}

// ─── Logout ───────────────────────────────────────────────────
export async function logoutUser(userId, refreshToken) {
  if (refreshToken) {
    const storedTokens = await prisma.token.findMany({
      where: { userId, type: 'REFRESH', isRevoked: false },
    });
    for (const t of storedTokens) {
      if (await bcrypt.compare(refreshToken, t.token)) {
        await prisma.token.update({ where: { id: t.id }, data: { isRevoked: true } });
        break;
      }
    }
  }

  await prisma.auditLog.create({
    data: { userId, action: 'LOGOUT' },
  });
}

// ─── Change Password ──────────────────────────────────────────
export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User not found');

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw new BadRequestError('Current password is incorrect');

  const hashed = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });

  // Revoke all refresh tokens (force re-login)
  await prisma.token.updateMany({
    where: { userId, type: 'REFRESH' },
    data:  { isRevoked: true },
  });

  await prisma.auditLog.create({
    data: { userId, action: 'CHANGE_PASSWORD' },
  });
}

// ─── Forgot Password ──────────────────────────────────────────
export async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  // Don't reveal if user exists
  if (!user) return;

  // Generate secure token
  const rawToken  = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Revoke any existing reset tokens
  await prisma.token.updateMany({
    where: { userId: user.id, type: 'PASSWORD_RESET', isRevoked: false },
    data:  { isRevoked: true },
  });

  // Store hashed token
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  await prisma.token.create({
    data: { userId: user.id, token: hashedToken, type: 'PASSWORD_RESET', expiresAt },
  });

  // Also cache in Redis for fast lookup
  await CacheService.setToken(`reset:${hashedToken}`, user.id, 3600);

  const resetLink = `${env.CORS_ORIGIN}/reset-password?token=${rawToken}`;
  await sendEmail({
    to: email,
    ...emailTemplates.passwordReset(user.firstName, resetLink),
  });
}

// ─── Reset Password ───────────────────────────────────────────
export async function resetPassword({ token, password }) {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const storedToken = await prisma.token.findFirst({
    where: {
      token:     hashedToken,
      type:      'PASSWORD_RESET',
      isRevoked: false,
      expiresAt: { gt: new Date() },
    },
  });

  if (!storedToken) throw new BadRequestError('Invalid or expired reset token');

  const hashed = await bcrypt.hash(password, BCRYPT_ROUNDS);

  await prisma.user.update({
    where: { id: storedToken.userId },
    data:  { password: hashed },
  });

  // Revoke token
  await prisma.token.update({
    where: { id: storedToken.id },
    data:  { isRevoked: true },
  });

  // Revoke all refresh tokens
  await prisma.token.updateMany({
    where: { userId: storedToken.userId, type: 'REFRESH' },
    data:  { isRevoked: true },
  });

  await CacheService.delToken(`reset:${hashedToken}`);

  await prisma.auditLog.create({
    data: { userId: storedToken.userId, action: 'RESET_PASSWORD' },
  });
}
