import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';
import logger from '../config/logger.js';

async function main() {
  logger.info('🌱 Seeding database...');

  const superAdminEmail = 'superadmin@app.com';
  const existing = await prisma.user.findUnique({ where: { email: superAdminEmail } });

  if (!existing) {
    const password = await bcrypt.hash('SuperAdmin@123', 12);
    await prisma.user.create({
      data: {
        email:           superAdminEmail,
        password,
        firstName:       'Super',
        lastName:        'Admin',
        role:            'SUPER_ADMIN',
        status:          'ACTIVE',
        isEmailVerified: true,
      },
    });
    logger.info(`✅ SuperAdmin created: ${superAdminEmail} / SuperAdmin@123`);
  } else {
    logger.info('SuperAdmin already exists — skipping');
  }

  logger.info('✅ Seeding complete');
}

main()
  .catch((e) => { logger.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
