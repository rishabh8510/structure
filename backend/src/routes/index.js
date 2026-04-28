import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import userRoutes from '../modules/user/user.routes.js';
import { handleMulterError } from '../services/upload.service.js';

const router = Router();

// ─── Health check ─────────────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
  });
});

// ─── API Routes ───────────────────────────────────────────────
router.use('/auth',  authRoutes);
router.use('/users', userRoutes);

// ─── Multer error handler (after all routes) ──────────────────
router.use(handleMulterError);

export default router;
