import * as AuthService from './auth.service.js';
import { ApiResponse } from '../../utils/apiResponse.js';

const { accessCookieOptions, refreshCookieOptions } = AuthService;

export async function register(req, res) {
  const user = await AuthService.registerUser(req.body);
  ApiResponse.created(res, { message: 'Registration successful', data: user });
}

export async function login(req, res) {
  const ip = req.ip || req.headers['x-forwarded-for'];
  const { user, accessToken, refreshToken } = await AuthService.loginUser(req.body, ip);

  res
    .cookie('accessToken',  accessToken,  accessCookieOptions)
    .cookie('refreshToken', refreshToken, refreshCookieOptions);

  ApiResponse.success(res, {
    message: 'Login successful',
    data: { user, accessToken, refreshToken },
  });
}

export async function refreshToken(req, res) {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const { accessToken, refreshToken } = await AuthService.refreshTokens(token);

  res
    .cookie('accessToken',  accessToken,  accessCookieOptions)
    .cookie('refreshToken', refreshToken, refreshCookieOptions);

  ApiResponse.success(res, {
    message: 'Tokens refreshed',
    data: { accessToken, refreshToken },
  });
}

export async function logout(req, res) {
  const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
  await AuthService.logoutUser(req.user.id, refreshToken);

  res
    .clearCookie('accessToken')
    .clearCookie('refreshToken');

  ApiResponse.success(res, { message: 'Logged out successfully' });
}

export async function changePassword(req, res) {
  await AuthService.changePassword(req.user.id, req.body);
  ApiResponse.success(res, { message: 'Password changed successfully' });
}

export async function forgotPassword(req, res) {
  await AuthService.forgotPassword(req.body.email);
  // Always return same response (don't expose if email exists)
  ApiResponse.success(res, {
    message: 'If this email is registered, you will receive a reset link shortly',
  });
}

export async function resetPassword(req, res) {
  await AuthService.resetPassword(req.body);
  ApiResponse.success(res, { message: 'Password reset successfully. Please login.' });
}

export async function getMe(req, res) {
  ApiResponse.success(res, { data: req.user });
}
