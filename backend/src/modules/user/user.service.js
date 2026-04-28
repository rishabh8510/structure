import { prisma } from '../../database/prisma.js';
import { CacheService } from '../../services/cache.service.js';
import { NotFoundError, ForbiddenError } from '../../utils/appError.js';
import { parsePagination, parseSorting, parseSearch, buildWhereClause } from '../../utils/pagination.js';

const USER_SELECT = {
  id: true, email: true, firstName: true, lastName: true,
  role: true, status: true, avatar: true, phone: true,
  isEmailVerified: true, lastLoginAt: true, createdAt: true, updatedAt: true,
};

// ─── Get all users (admin) ────────────────────────────────────
export async function getAllUsers(query) {
  const { page, limit, skip } = parsePagination(query);
  const orderBy = parseSorting(query, ['createdAt', 'email', 'firstName', 'lastName']);

  const searchWhere  = parseSearch(query, ['email', 'firstName', 'lastName']);
  const filterWhere  = {
    ...(query.role   && { role:   query.role }),
    ...(query.status && { status: query.status }),
  };
  const where = buildWhereClause(searchWhere, filterWhere);

  const cacheKey = `users:list:${JSON.stringify({ where, skip, limit, orderBy })}`;
  const cached   = await CacheService.get(cacheKey);
  if (cached) return cached;

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, select: USER_SELECT, skip, take: limit, orderBy }),
    prisma.user.count({ where }),
  ]);

  const result = { users, total, page, limit };
  await CacheService.set(cacheKey, result, 60); // 60s cache
  return result;
}

// ─── Get user by ID ───────────────────────────────────────────
export async function getUserById(id) {
  const cacheKey = `users:${id}`;
  const cached = await CacheService.get(cacheKey);
  if (cached) return cached;

  const user = await prisma.user.findUnique({ where: { id }, select: USER_SELECT });
  if (!user) throw new NotFoundError('User not found');

  await CacheService.set(cacheKey, user, 300);
  return user;
}

// ─── Update profile ───────────────────────────────────────────
export async function updateProfile(userId, data, avatarPath) {
  const updateData = { ...data };
  if (avatarPath) updateData.avatar = avatarPath;

  const user = await prisma.user.update({
    where: { id: userId },
    data:  updateData,
    select: USER_SELECT,
  });

  await CacheService.del(`users:${userId}`);
  await CacheService.delByPattern('users:list:*');
  return user;
}

// ─── Block / Unblock ──────────────────────────────────────────
export async function toggleUserStatus(targetId, requesterId, action) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new NotFoundError('User not found');
  if (target.id === requesterId) throw new ForbiddenError('Cannot modify your own status');
  if (target.role === 'SUPER_ADMIN') throw new ForbiddenError('Cannot modify a SuperAdmin');

  const status = action === 'block' ? 'BLOCKED' : 'ACTIVE';
  const user = await prisma.user.update({
    where: { id: targetId },
    data:  { status },
    select: USER_SELECT,
  });

  // Revoke tokens if blocking
  if (status === 'BLOCKED') {
    await prisma.token.updateMany({
      where: { userId: targetId, type: 'REFRESH' },
      data:  { isRevoked: true },
    });
  }

  await CacheService.del(`users:${targetId}`);
  await CacheService.delByPattern('users:list:*');
  return user;
}

// ─── Update role ──────────────────────────────────────────────
export async function updateUserRole(targetId, requesterId, role, requesterRole) {
  if (targetId === requesterId) throw new ForbiddenError('Cannot change your own role');
  if (role === 'SUPER_ADMIN' && requesterRole !== 'SUPER_ADMIN') {
    throw new ForbiddenError('Only SuperAdmin can assign SuperAdmin role');
  }

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new NotFoundError('User not found');
  if (target.role === 'SUPER_ADMIN' && requesterRole !== 'SUPER_ADMIN') {
    throw new ForbiddenError('Cannot modify a SuperAdmin');
  }

  const user = await prisma.user.update({
    where: { id: targetId },
    data:  { role },
    select: USER_SELECT,
  });

  await CacheService.del(`users:${targetId}`);
  await CacheService.delByPattern('users:list:*');
  return user;
}

// ─── Delete user ──────────────────────────────────────────────
export async function deleteUser(targetId, requesterId, requesterRole) {
  if (targetId === requesterId) throw new ForbiddenError('Cannot delete your own account');

  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new NotFoundError('User not found');
  if (target.role === 'SUPER_ADMIN' && requesterRole !== 'SUPER_ADMIN') {
    throw new ForbiddenError('Cannot delete a SuperAdmin');
  }

  await prisma.user.delete({ where: { id: targetId } });
  await CacheService.del(`users:${targetId}`);
  await CacheService.delByPattern('users:list:*');
}
