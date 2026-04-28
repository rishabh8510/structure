import { Router } from 'express';
import * as AuthController from './auth.controller.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { authRateLimiter, passwordRateLimiter } from '../../middlewares/rateLimiter.middleware.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../../validations/auth.validation.js';

const router = Router();

// Public routes
router.post('/register',         authRateLimiter,     validate(registerSchema),        AuthController.register);
router.post('/login',            authRateLimiter,     validate(loginSchema),           AuthController.login);
router.post('/refresh-token',    authRateLimiter,                                      AuthController.refreshToken);
router.post('/forgot-password',  passwordRateLimiter, validate(forgotPasswordSchema),  AuthController.forgotPassword);
router.post('/reset-password',   passwordRateLimiter, validate(resetPasswordSchema),   AuthController.resetPassword);

// Protected routes
router.use(authenticate);
router.get ('/me',               AuthController.getMe);
router.post('/logout',           AuthController.logout);
router.post('/change-password',  validate(changePasswordSchema), AuthController.changePassword);

export default router;
