import express from 'express';
import {
  scheduleInterview,
  getInterviews,
  updateInterview,
} from '../controllers/interviewController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  createInterviewValidator,
  updateInterviewValidator,
} from '../validators/interviewValidator.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorize('recruiter', 'admin'),
  createInterviewValidator,
  validateRequest,
  scheduleInterview
);
router.get('/', getInterviews);
router.put(
  '/:id',
  authorize('recruiter', 'admin'),
  updateInterviewValidator,
  validateRequest,
  updateInterview
);

export default router;
