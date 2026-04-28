import { PrismaClient } from '@prisma/client';
import logger from '../config/logger.js';

const prisma = new PrismaClient({
  log: [
    { level: 'error',   emit: 'event' },
    { level: 'warn',    emit: 'event' },
    // Uncomment for query logging in dev:
    // { level: 'query', emit: 'event' },
  ],
});

prisma.$on('error', (e) => logger.error(`Prisma error: ${e.message}`));
prisma.$on('warn',  (e) => logger.warn(`Prisma warn: ${e.message}`));

export async function connectDB() {
  await prisma.$connect();
}

export { prisma };
