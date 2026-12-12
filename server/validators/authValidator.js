import { body } from 'express-validator';

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Full name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('role')
    .optional()
    .isIn(['student', 'recruiter'])
    .withMessage('Role must be student or recruiter'),
  body('college')
    .if((_val, { req }) => (req.body.role || 'student') === 'student')
    .trim()
    .notEmpty()
    .withMessage('College name is required'),
  body('degree')
    .if((_val, { req }) => (req.body.role || 'student') === 'student')
    .trim()
    .notEmpty()
    .withMessage('Degree is required'),
  body('branch')
    .if((_val, { req }) => (req.body.role || 'student') === 'student')
    .trim()
    .notEmpty()
    .withMessage('Branch is required'),
  body('graduationYear')
    .if((_val, { req }) => (req.body.role || 'student') === 'student')
    .isInt({ min: 2000, max: 2040 })
    .withMessage('Graduation year must be between 2000 and 2040'),
  body('cgpa')
    .if((_val, { req }) => (req.body.role || 'student') === 'student')
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be between 0 and 10'),
  body('skills')
    .if((_val, { req }) => (req.body.role || 'student') === 'student')
    .custom((val) => {
      if (Array.isArray(val)) return val.length > 0;
      return typeof val === 'string' && val.trim().length > 0;
    })
    .withMessage('Technical skills are required'),
  body('companyName')
    .if(body('role').equals('recruiter'))
    .trim()
    .notEmpty()
    .withMessage('Company name is required for recruiter registration'),
  body('industry')
    .if(body('role').equals('recruiter'))
    .trim()
    .notEmpty()
    .withMessage('Industry is required for recruiter registration'),
  body('companyLocation')
    .if(body('role').equals('recruiter'))
    .trim()
    .notEmpty()
    .withMessage('Company location is required for recruiter registration'),
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
];

export const resetPasswordValidator = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];
