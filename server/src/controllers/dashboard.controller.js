const { Op } = require('sequelize');
const { Project, Task, ProjectMember, ActivityLog, User } = require('../models');

/**
 * Get dashboard statistics for the current user
 * GET /api/dashboard/stats
 */
const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get projects where user is a member
    const memberships = await ProjectMember.findAll({
      where: { userId },
      attributes: ['projectId'],
    });
    const projectIds = memberships.map((m) => m.projectId);

    // Count projects
    const totalProjects = projectIds.length;

    // Get all tasks assigned to this user
    const allTasks = await Task.findAll({
      where: { assigneeId: userId },
    });

    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter((t) => t.status === 'done').length;
    const overdueTasks = allTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done'
    ).length;

    // Tasks grouped by status
    const tasksByStatus = {
      todo: allTasks.filter((t) => t.status === 'todo').length,
      in_progress: allTasks.filter((t) => t.status === 'in_progress').length,
      in_review: allTasks.filter((t) => t.status === 'in_review').length,
      done: completedTasks,
    };

    // Tasks grouped by priority
    const tasksByPriority = {
      low: allTasks.filter((t) => t.priority === 'low').length,
      medium: allTasks.filter((t) => t.priority === 'medium').length,
      high: allTasks.filter((t) => t.priority === 'high').length,
      critical: allTasks.filter((t) => t.priority === 'critical').length,
    };

    res.json({
      status: 'success',
      data: {
        stats: {
          totalProjects,
          totalTasks,
          completedTasks,
          overdueTasks,
          tasksByStatus,
          tasksByPriority,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get recent activity for the current user's projects
 * GET /api/dashboard/activity
 */
const getActivity = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get project IDs the user is part of
    const memberships = await ProjectMember.findAll({
      where: { userId },
      attributes: ['projectId'],
    });
    const projectIds = memberships.map((m) => m.projectId);

    const activities = await ActivityLog.findAll({
      where: {
        [Op.or]: [
          { projectId: { [Op.in]: projectIds } },
          { userId },
        ],
      },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'avatar'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 20,
    });

    res.json({
      status: 'success',
      data: { activities },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getActivity };
