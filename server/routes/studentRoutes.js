import express from 'express';
import {
  getStudentProfile,
  updateStudentProfile,
  uploadStudentResume,
  getStudentDashboard,
} from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadResumeMiddleware } from '../middleware/uploadMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { updateStudentProfileValidator } from '../validators/studentValidator.js';

const router = express.Router();

router.use(protect, authorize('student'));

router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfileValidator, validateRequest, updateStudentProfile);
router.post('/resume', uploadResumeMiddleware, uploadStudentResume);
router.get('/dashboard', getStudentDashboard);

export default router;
