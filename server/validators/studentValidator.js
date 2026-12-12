import { body } from 'express-validator';

export const updateStudentProfileValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 100 }),
  body('cgpa')
    .optional({ values: 'falsy' })
    .isFloat({ min: 0, max: 10 })
    .withMessage('CGPA must be between 0 and 10'),
  body('graduationYear')
    .optional({ values: 'falsy' })
    .isInt({ min: 2000, max: 2040 })
    .withMessage('Graduation year must be between 2000 and 2040'),
  body('linkedin')
    .optional({ values: 'falsy' })
    .isURL()
    .withMessage('LinkedIn must be a valid URL'),
  body('github')
    .optional({ values: 'falsy' })
    .isURL()
    .withMessage('GitHub must be a valid URL'),
];
