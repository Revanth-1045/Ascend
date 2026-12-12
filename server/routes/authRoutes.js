import express from 'express';
import {
  register,
  login,
  logout,
  refreshAccessToken,
  getMe,
  updateBasicProfile,
  changePassword,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  registerValidator,
  loginValidator,
  changePasswordValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/authValidator.js';

const router = express.Router();

router.post('/register', authRateLimiter, registerValidator, validateRequest, register);
router.post('/login', authRateLimiter, loginValidator, validateRequest, login);
router.post('/logout', logout);
router.post('/refresh', refreshAccessToken);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateBasicProfile);
router.put(
  '/change-password',
  protect,
  changePasswordValidator,
  validateRequest,
  changePassword
);
router.post(
  '/forgot-password',
  authRateLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPassword
);
router.post(
  '/reset-password/:token',
  authRateLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPassword
);

export default router;
