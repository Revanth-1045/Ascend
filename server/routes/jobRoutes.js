import express from 'express';
import {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { createJobValidator, updateJobValidator } from '../validators/jobValidator.js';

const router = express.Router();

router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', protect, authorize('recruiter'), createJobValidator, validateRequest, createJob);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateJobValidator, validateRequest, updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);

export default router;
