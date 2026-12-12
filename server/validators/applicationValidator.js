import { body } from 'express-validator';
import { APPLICATION_STATUSES } from '../models/Application.js';

export const updateApplicationStatusValidator = [
  body('status')
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('note').optional().trim().isLength({ max: 500 }),
];
