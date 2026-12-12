import { body } from 'express-validator';

export const createJobValidator = [
  body('title').trim().notEmpty().withMessage('Job title is required').isLength({ max: 150 }),
  body('description').trim().notEmpty().withMessage('Job description is required'),
  body('location').trim().notEmpty().withMessage('Job location is required'),
  body('salary').trim().notEmpty().withMessage('Salary package is required'),
  body('graduationYear')
    .isInt({ min: 2000, max: 2040 })
    .withMessage('Valid target graduation year is required'),
  body('minimumCGPA')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 10 })
    .withMessage('Minimum CGPA must be between 0 and 10'),
  body('jobType')
    .optional()
    .isIn(['Full-Time', 'Internship', 'Part-Time', 'Contract'])
    .withMessage('Invalid job type'),
  body('deadline').isISO8601().withMessage('Valid application deadline is required'),
  body('openings')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Openings must be at least 1'),
];

export const updateJobValidator = [
  body('title').optional().trim().notEmpty().withMessage('Job title cannot be empty'),
  body('minimumCGPA')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 10 })
    .withMessage('Minimum CGPA must be between 0 and 10'),
  body('jobType')
    .optional()
    .isIn(['Full-Time', 'Internship', 'Part-Time', 'Contract'])
    .withMessage('Invalid job type'),
  body('status').optional().isIn(['active', 'closed']).withMessage('Invalid job status'),
  body('openings')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Openings must be at least 1'),
];
