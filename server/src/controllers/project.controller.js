const { Op } = require('sequelize');
const { Project, Task, ProjectMember, User, ActivityLog } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Get all projects for the logged-in user
 * Returns projects where the user is either the owner or a member
 * GET /api/projects
 */
const getAllProjects = async (req, res, next) => {
  try {
    const { search, status } = req.query;

    // First, get all project IDs where this user is a member
    const memberships = await ProjectMember.findAll({
      where: { userId: req.user.id },
      attributes: ['projectId'],
    });
    const memberProjectIds = memberships.map((m) => m.projectId);

    // Build the where clause
    const where = {
      [Op.or]: [
        { ownerId: req.user.id },
        { id: { [Op.in]: memberProjectIds } },
      ],
    };

    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }
    if (status) {
      where.status = status;
    }

    const projects = await Project.findAll({
      where,
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'avatar'] },
        {
          model: ProjectMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar'] }],
        },
        { model: Task, as: 'tasks', attributes: ['id', 'status'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    // Add computed fields
    const projectsWithStats = projects.map((project) => {
      const p = project.toJSON();
      const tasks = p.tasks || [];
      p.taskCount = tasks.length;
      p.completedTaskCount = tasks.filter((t) => t.status === 'done').length;
      p.memberCount = (p.members || []).length;
      p.progress = tasks.length > 0
        ? Math.round((p.completedTaskCount / tasks.length) * 100)
        : 0;
      return p;
    });

    res.json({
      status: 'success',
      results: projectsWithStats.length,
      data: { projects: projectsWithStats },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new project
 * POST /api/projects
 */
const createProject = async (req, res, next) => {
  try {
    const { title, description, priority, startDate, endDate } = req.body;

    const project = await Project.create({
      title,
      description,
      priority,
      startDate,
      endDate,
      ownerId: req.user.id,
    });

    // Automatically add the creator as a project member with 'owner' role
    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id,
      role: 'owner',
    });

    // Log the activity
    await ActivityLog.create({
      action: 'created_project',
      details: `Created project "${title}"`,
      userId: req.user.id,
      projectId: project.id,
    });

    // Fetch the full project with associations
    const fullProject = await Project.findByPk(project.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'avatar'] },
        {
          model: ProjectMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar'] }],
        },
      ],
    });

    res.status(201).json({
      status: 'success',
      message: 'Project created successfully!',
      data: { project: fullProject },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single project by ID with full details
 * GET /api/projects/:id
 */
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'avatar'] },
        {
          model: ProjectMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar', 'role'] }],
        },
        { model: Task, as: 'tasks', attributes: ['id', 'status'] },
      ],
    });

    if (!project) {
      throw ApiError.notFound('Project not found.');
    }

    // Add stats
    const projectData = project.toJSON();
    const tasks = projectData.tasks || [];
    projectData.stats = {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      in_progress: tasks.filter((t) => t.status === 'in_progress').length,
      in_review: tasks.filter((t) => t.status === 'in_review').length,
      done: tasks.filter((t) => t.status === 'done').length,
    };

    res.json({
      status: 'success',
      data: { project: projectData },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a project
 * PUT /api/projects/:id
 */
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      throw ApiError.notFound('Project not found.');
    }

    // Only owner or admin can update
    if (project.ownerId !== req.user.id && req.user.role !== 'admin') {
      throw ApiError.forbidden('Only the project owner or admin can update this project.');
    }

    const { title, description, status, priority, startDate, endDate } = req.body;

    await project.update({
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(startDate !== undefined && { startDate }),
      ...(endDate !== undefined && { endDate }),
    });

    await ActivityLog.create({
      action: 'updated_project',
      details: `Updated project "${project.title}"`,
      userId: req.user.id,
      projectId: project.id,
    });

    res.json({
      status: 'success',
      message: 'Project updated successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a project and all its tasks/members
 * DELETE /api/projects/:id
 */
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      throw ApiError.notFound('Project not found.');
    }

    if (project.ownerId !== req.user.id && req.user.role !== 'admin') {
      throw ApiError.forbidden('Only the project owner or admin can delete this project.');
    }

    await project.destroy();

    res.json({
      status: 'success',
      message: 'Project deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get project statistics
 * GET /api/projects/:id/stats
 */
const getProjectStats = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: Task, as: 'tasks' },
        { model: ProjectMember, as: 'members' },
      ],
    });

    if (!project) {
      throw ApiError.notFound('Project not found.');
    }

    const tasks = project.tasks || [];
    const now = new Date();

    const stats = {
      totalTasks: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      inProgress: tasks.filter((t) => t.status === 'in_progress').length,
      inReview: tasks.filter((t) => t.status === 'in_review').length,
      done: tasks.filter((t) => t.status === 'done').length,
      overdue: tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').length,
      memberCount: (project.members || []).length,
      completionPercentage: tasks.length > 0
        ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)
        : 0,
    };

    res.json({
      status: 'success',
      data: { stats },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a member to a project
 * POST /api/projects/:id/members
 */
const addMember = async (req, res, next) => {
  try {
    const { userId, role } = req.body;
    const projectId = req.params.id;

    const project = await Project.findByPk(projectId);
    if (!project) throw ApiError.notFound('Project not found.');

    // Only owner or admin can add members
    if (project.ownerId !== req.user.id && req.user.role !== 'admin') {
      throw ApiError.forbidden('Only the project owner can add members.');
    }

    // Check user exists
    const user = await User.findByPk(userId);
    if (!user) throw ApiError.notFound('User not found.');

    // Check they're not already a member
    const existing = await ProjectMember.findOne({ where: { projectId, userId } });
    if (existing) throw ApiError.conflict('User is already a member of this project.');

    const member = await ProjectMember.create({
      projectId,
      userId,
      role: role || 'viewer',
    });

    await ActivityLog.create({
      action: 'added_member',
      details: `Added ${user.name} to project "${project.title}"`,
      userId: req.user.id,
      projectId,
    });

    // Return the member with user info
    const fullMember = await ProjectMember.findByPk(member.id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar'] }],
    });

    res.status(201).json({
      status: 'success',
      message: `${user.name} added to the project.`,
      data: { member: fullMember },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove a member from a project
 * DELETE /api/projects/:id/members/:userId
 */
const removeMember = async (req, res, next) => {
  try {
    const { id: projectId, userId } = req.params;

    const project = await Project.findByPk(projectId);
    if (!project) throw ApiError.notFound('Project not found.');

    if (project.ownerId !== req.user.id && req.user.role !== 'admin') {
      throw ApiError.forbidden('Only the project owner can remove members.');
    }

    // Can't remove the owner
    if (userId === project.ownerId) {
      throw ApiError.badRequest("Can't remove the project owner.");
    }

    const member = await ProjectMember.findOne({ where: { projectId, userId } });
    if (!member) throw ApiError.notFound('Member not found in this project.');

    await member.destroy();

    res.json({
      status: 'success',
      message: 'Member removed from the project.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProjects, createProject, getProjectById,
  updateProject, deleteProject, getProjectStats,
  addMember, removeMember,
};
