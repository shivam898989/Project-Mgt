const express = require('express');
const router = express.Router();
const {
  getAllProjects, createProject, getProjectById,
  updateProject, deleteProject, getProjectStats,
  addMember, removeMember,
} = require('../controllers/project.controller');
const { createProjectValidator, updateProjectValidator } = require('../validators/project.validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// All routes require authentication
router.use(authenticate);

router.get('/', getAllProjects);
router.post('/', authorize('admin', 'manager'), createProjectValidator, validate, createProject);
router.get('/:id', getProjectById);
router.put('/:id', updateProjectValidator, validate, updateProject);
router.delete('/:id', deleteProject);
router.get('/:id/stats', getProjectStats);

// Member management
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

module.exports = router;
