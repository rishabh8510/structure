import * as UserService from './user.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

export async function getAllUsers(req, res) {
  const { users, total, page, limit } = await UserService.getAllUsers(req.query);
  ApiResponse.paginated(res, { data: users, total, page, limit });
}

export async function getUserById(req, res) {
  const user = await UserService.getUserById(req.params.id);
  ApiResponse.success(res, { data: user });
}

export async function getMyProfile(req, res) {
  const user = await UserService.getUserById(req.user.id);
  ApiResponse.success(res, { data: user });
}

export async function updateMyProfile(req, res) {
  const avatarPath = req.file ? `/uploads/${req.file.filename}` : undefined;
  const user = await UserService.updateProfile(req.user.id, req.body, avatarPath);
  ApiResponse.success(res, { message: 'Profile updated', data: user });
}

export async function blockUser(req, res) {
  const user = await UserService.toggleUserStatus(req.params.id, req.user.id, 'block');
  ApiResponse.success(res, { message: 'User blocked', data: user });
}

export async function unblockUser(req, res) {
  const user = await UserService.toggleUserStatus(req.params.id, req.user.id, 'unblock');
  ApiResponse.success(res, { message: 'User unblocked', data: user });
}

export async function updateUserRole(req, res) {
  const user = await UserService.updateUserRole(
    req.params.id, req.user.id, req.body.role, req.user.role
  );
  ApiResponse.success(res, { message: 'Role updated', data: user });
}

export async function deleteUser(req, res) {
  await UserService.deleteUser(req.params.id, req.user.id, req.user.role);
  ApiResponse.noContent(res);
}
