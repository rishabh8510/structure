/**
 * Parse common query params for Prisma queries
 */
export function parsePagination(query) {
  const page  = Math.max(parseInt(query.page)  || 1, 1);
  const limit = Math.min(parseInt(query.limit) || 10, 100);
  const skip  = (page - 1) * limit;
  return { page, limit, skip };
}

export function parseSorting(query, allowedFields = []) {
  const sortBy    = allowedFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  return { [sortBy]: sortOrder };
}

export function parseSearch(query, fields = []) {
  if (!query.search || !fields.length) return undefined;
  return {
    OR: fields.map((field) => ({
      [field]: { contains: query.search, mode: 'insensitive' },
    })),
  };
}

export function buildWhereClause(...conditions) {
  const valid = conditions.filter(Boolean);
  if (!valid.length) return {};
  if (valid.length === 1) return valid[0];
  return { AND: valid };
}
