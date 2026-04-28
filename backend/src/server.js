import 'dotenv/config';
import 'express-async-errors';
import http from 'http';
import app from './app.js';
import { connectDB } from './database/prisma.js';
import { connectRedis } from './config/redis.js';
import logger from './config/logger.js';
import { env } from './config/env.js';

const PORT = env.PORT || 5000;

async function bootstrap() {
  try {
    // Connect to PostgreSQL via Prisma
    await connectDB();
    logger.info('✅ PostgreSQL connected');

    // Connect to Redis (optional)
    await connectRedis();

    const server = http.createServer(app);

    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT} [${env.NODE_ENV}]`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(async () => {
        const { prisma } = await import('./database/prisma.js');
        await prisma.$disconnect();
        logger.info('PostgreSQL disconnected');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection:', reason);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });
  } catch (error) {
    logger.error('Bootstrap failed:', error);
    process.exit(1);
  }
}

bootstrap();
