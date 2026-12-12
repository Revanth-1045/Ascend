import express from 'express';
import {
  getRecruiterDashboard,
  getRecruiterJobs,
  getRecruiterApplicants,
  getApplicantDetail,
  getCompanyProfile,
  updateCompanyProfile,
  uploadCompanyLogo,
} from '../controllers/recruiterController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadLogoMiddleware } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect, authorize('recruiter'));

router.get('/dashboard', getRecruiterDashboard);
router.get('/jobs', getRecruiterJobs);
router.get('/applicants', getRecruiterApplicants);
router.get('/applicants/:applicationId', getApplicantDetail);
router.get('/company', getCompanyProfile);
router.put('/company', updateCompanyProfile);
router.post('/company/logo', uploadLogoMiddleware, uploadCompanyLogo);

export default router;
