const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams to access :projectId
const {
  getTasks, createTask, getTaskById,
  updateTask, updateTaskStatus, assignTask, deleteTask,
} = require('../controllers/task.controller');
const { createTaskValidator, updateTaskValidator, updateStatusValidator } = require('../validators/task.validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

router.get('/', getTasks);
router.post('/', createTaskValidator, validate, createTask);
router.get('/:id', getTaskById);
router.put('/:id', updateTaskValidator, validate, updateTask);
router.patch('/:id/status', updateStatusValidator, validate, updateTaskStatus);
router.patch('/:id/assign', assignTask);
router.delete('/:id', deleteTask);

module.exports = router;
