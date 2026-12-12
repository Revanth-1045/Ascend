import express from 'express';
import {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  getAdminJobs,
  getAdminApplications,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/jobs', getAdminJobs);
router.get('/applications', getAdminApplications);

export default router;
