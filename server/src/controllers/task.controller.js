const { Task, User, Comment, ActivityLog, Project } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Get all tasks for a project
 * Supports filtering by status, priority, and assignee
 * GET /api/projects/:projectId/tasks
 */
const getTasks = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assigneeId } = req.query;

    const where = { projectId };
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;

    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        { model: Comment, as: 'comments', attributes: ['id'] }, // just need the count
      ],
      order: [['position', 'ASC'], ['createdAt', 'DESC']],
    });

    // Add comment count to each task
    const tasksWithCount = tasks.map((task) => {
      const t = task.toJSON();
      t.commentCount = (t.comments || []).length;
      delete t.comments; // no need to send full comment objects here
      return t;
    });

    res.json({
      status: 'success',
      results: tasksWithCount.length,
      data: { tasks: tasksWithCount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new task in a project
 * POST /api/projects/:projectId/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, dueDate, assigneeId, status } = req.body;

    // Make sure the project exists
    const project = await Project.findByPk(projectId);
    if (!project) throw ApiError.notFound('Project not found.');

    // Figure out the position — put it at the end of its status column
    const lastTask = await Task.findOne({
      where: { projectId, status: status || 'todo' },
      order: [['position', 'DESC']],
    });
    const position = lastTask ? lastTask.position + 1 : 0;

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assigneeId: assigneeId || null,
      status: status || 'todo',
      position,
      projectId,
      createdBy: req.user.id,
    });

    await ActivityLog.create({
      action: 'created_task',
      details: `Created task "${title}" in project "${project.title}"`,
      userId: req.user.id,
      projectId,
      taskId: task.id,
    });

    // Return full task with associations
    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
      ],
    });

    res.status(201).json({
      status: 'success',
      message: 'Task created!',
      data: { task: fullTask },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single task with full details
 * GET /api/projects/:projectId/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, projectId: req.params.projectId },
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'avatar'] },
        {
          model: Comment,
          as: 'comments',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatar'] }],
          order: [['createdAt', 'ASC']],
        },
      ],
    });

    if (!task) throw ApiError.notFound('Task not found.');

    res.json({
      status: 'success',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a task
 * PUT /api/projects/:projectId/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, projectId: req.params.projectId },
    });

    if (!task) throw ApiError.notFound('Task not found.');

    const { title, description, priority, dueDate, assigneeId } = req.body;

    await task.update({
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(priority && { priority }),
      ...(dueDate !== undefined && { dueDate }),
      ...(assigneeId !== undefined && { assigneeId }),
    });

    await ActivityLog.create({
      action: 'updated_task',
      details: `Updated task "${task.title}"`,
      userId: req.user.id,
      projectId: req.params.projectId,
      taskId: task.id,
    });

    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] },
      ],
    });

    res.json({
      status: 'success',
      message: 'Task updated.',
      data: { task: fullTask },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update just the task status (used by the Kanban board drag-and-drop)
 * PATCH /api/projects/:projectId/tasks/:id/status
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, projectId: req.params.projectId },
    });

    if (!task) throw ApiError.notFound('Task not found.');

    const oldStatus = task.status;
    task.status = req.body.status;
    await task.save();

    await ActivityLog.create({
      action: 'changed_status',
      details: `Moved "${task.title}" from ${oldStatus} to ${req.body.status}`,
      userId: req.user.id,
      projectId: req.params.projectId,
      taskId: task.id,
    });

    res.json({
      status: 'success',
      message: `Task moved to ${req.body.status}.`,
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Assign a task to a user
 * PATCH /api/projects/:projectId/tasks/:id/assign
 */
const assignTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, projectId: req.params.projectId },
    });

    if (!task) throw ApiError.notFound('Task not found.');

    const { assigneeId } = req.body;

    if (assigneeId) {
      const user = await User.findByPk(assigneeId);
      if (!user) throw ApiError.notFound('Assignee user not found.');
    }

    task.assigneeId = assigneeId || null;
    await task.save();

    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email', 'avatar'] },
      ],
    });

    res.json({
      status: 'success',
      message: 'Task assigned.',
      data: { task: fullTask },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a task
 * DELETE /api/projects/:projectId/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, projectId: req.params.projectId },
    });

    if (!task) throw ApiError.notFound('Task not found.');

    await ActivityLog.create({
      action: 'deleted_task',
      details: `Deleted task "${task.title}"`,
      userId: req.user.id,
      projectId: req.params.projectId,
    });

    await task.destroy();

    res.json({
      status: 'success',
      message: 'Task deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks, createTask, getTaskById,
  updateTask, updateTaskStatus, assignTask, deleteTask,
};
