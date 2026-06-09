const { body } = require('express-validator');

const createTaskValidator = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim(),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Priority must be low, medium, high, or critical'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('assigneeId')
    .optional()
    .isUUID()
    .withMessage('Assignee must be a valid user ID'),
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .optional()
    .trim(),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid priority value'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('assigneeId')
    .optional()
    .isUUID()
    .withMessage('Assignee must be a valid user ID'),
];

const updateStatusValidator = [
  body('status')
    .isIn(['todo', 'in_progress', 'in_review', 'done'])
    .withMessage('Status must be todo, in_progress, in_review, or done'),
];

module.exports = { createTaskValidator, updateTaskValidator, updateStatusValidator };
