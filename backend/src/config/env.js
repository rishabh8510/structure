import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV:                z.enum(['development', 'production', 'test']).default('development'),
  PORT:                    z.string().default('5000'),
  DATABASE_URL:            z.string().min(1),
  REDIS_HOST:              z.string().default('localhost'),
  REDIS_PORT:              z.string().default('6379'),
  REDIS_PASSWORD:          z.string().optional(),
  REDIS_ENABLED:           z.string().default('true'),
  JWT_ACCESS_SECRET:       z.string().min(32),
  JWT_REFRESH_SECRET:      z.string().min(32),
  JWT_ACCESS_EXPIRES_IN:   z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN:  z.string().default('7d'),
  BCRYPT_ROUNDS:           z.string().default('12'),
  ENCRYPTION_KEY:          z.string().min(32),
  CORS_ORIGIN:             z.string().default('http://localhost:5173'),
  SMTP_HOST:               z.string().optional(),
  SMTP_PORT:               z.string().default('587'),
  SMTP_USER:               z.string().optional(),
  SMTP_PASS:               z.string().optional(),
  FROM_EMAIL:              z.string().default('noreply@app.com'),
  MAX_FILE_SIZE:           z.string().default('5242880'),
  UPLOAD_PATH:             z.string().default('./uploads'),
  AWS_ACCESS_KEY_ID:       z.string().optional(),
  AWS_SECRET_ACCESS_KEY:   z.string().optional(),
  AWS_REGION:              z.string().optional(),
  AWS_S3_BUCKET:           z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
