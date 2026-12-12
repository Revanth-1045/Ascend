import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const storage = multer.memoryStorage();

const RESUME_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export const uploadResumeMiddleware = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!RESUME_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only PDF, DOC, and DOCX files are allowed for resumes'));
    }
    cb(null, true);
  },
}).single('resume');

export const uploadLogoMiddleware = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!IMAGE_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only PNG, JPG, JPEG, and WEBP images are allowed'));
    }
    cb(null, true);
  },
}).single('logo');
