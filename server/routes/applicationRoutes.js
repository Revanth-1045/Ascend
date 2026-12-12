import express from 'express';
import {
  applyForJob,
  getMyApplications,
  getApplicationsForJob,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { updateApplicationStatusValidator } from '../validators/applicationValidator.js';

const router = express.Router();

router.post('/:jobId', protect, authorize('student'), applyForJob);
router.get('/my', protect, authorize('student'), getMyApplications);
router.get('/job/:jobId', protect, authorize('recruiter', 'admin'), getApplicationsForJob);
router.patch(
  '/:id/status',
  protect,
  authorize('recruiter', 'admin'),
  updateApplicationStatusValidator,
  validateRequest,
  updateApplicationStatus
);

export default router;
