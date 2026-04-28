import { Router } from 'express';
import * as UserController from './user.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.middleware.js';
import { validate, validateQuery } from '../../middlewares/validate.middleware.js';
import { updateProfileSchema, updateRoleSchema, userQuerySchema } from '../../validations/user.validation.js';
import { avatarUpload } from '../../services/upload.service.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// ─── Own profile ──────────────────────────────────────────────
router.get ('/me',         UserController.getMyProfile);
router.put ('/me',         avatarUpload.single('avatar'), validate(updateProfileSchema), UserController.updateMyProfile);

// ─── Admin+ routes ────────────────────────────────────────────
router.get ('/',           authorize('ADMIN', 'SUPER_ADMIN'), validateQuery(userQuerySchema), UserController.getAllUsers);
router.get ('/:id',        authorize('ADMIN', 'SUPER_ADMIN'), UserController.getUserById);
router.patch('/:id/block',   authorize('ADMIN', 'SUPER_ADMIN'), UserController.blockUser);
router.patch('/:id/unblock', authorize('ADMIN', 'SUPER_ADMIN'), UserController.unblockUser);
router.patch('/:id/role',    authorize('ADMIN', 'SUPER_ADMIN'), validate(updateRoleSchema), UserController.updateUserRole);
router.delete('/:id',        authorize('SUPER_ADMIN'),           UserController.deleteUser);

export default router;
