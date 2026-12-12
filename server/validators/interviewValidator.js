import { body } from 'express-validator';

export const createInterviewValidator = [
  body('applicationId').notEmpty().withMessage('Application ID is required'),
  body('date').isISO8601().withMessage('Valid interview date and time are required'),
  body('mode')
    .optional()
    .isIn(['Online', 'In-Person', 'Phone'])
    .withMessage('Invalid interview mode'),
  body('durationMinutes')
    .optional({ values: 'falsy' })
    .isInt({ min: 10, max: 240 })
    .withMessage('Duration must be between 10 and 240 minutes'),
];

export const updateInterviewValidator = [
  body('date').optional().isISO8601().withMessage('Invalid interview date'),
  body('mode')
    .optional()
    .isIn(['Online', 'In-Person', 'Phone'])
    .withMessage('Invalid interview mode'),
  body('status')
    .optional()
    .isIn(['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'])
    .withMessage('Invalid interview status'),
];
