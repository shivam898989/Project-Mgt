const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');

// Import all models
const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');
const ProjectMember = require('./ProjectMember');
const Comment = require('./Comment');
const ActivityLog = require('./ActivityLog');
const RefreshToken = require('./RefreshToken');

// ============================================
// Define Associations (Relationships)
// ============================================

// User -> Projects (as owner)
User.hasMany(Project, { foreignKey: 'ownerId', as: 'ownedProjects' });
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

// Project -> Tasks
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

// User -> Tasks (as assignee)
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });

// User -> Tasks (as creator)
User.hasMany(Task, { foreignKey: 'createdBy', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Project <-> User through ProjectMember (many-to-many)
Project.hasMany(ProjectMember, { foreignKey: 'projectId', as: 'members', onDelete: 'CASCADE' });
ProjectMember.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
User.hasMany(ProjectMember, { foreignKey: 'userId', as: 'memberships' });
ProjectMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Task -> Comments
Task.hasMany(Comment, { foreignKey: 'taskId', as: 'comments', onDelete: 'CASCADE' });
Comment.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// User -> Comments
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Activity Logs
User.hasMany(ActivityLog, { foreignKey: 'userId', as: 'activities' });
ActivityLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Project.hasMany(ActivityLog, { foreignKey: 'projectId', as: 'activities', onDelete: 'CASCADE' });
ActivityLog.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Task.hasMany(ActivityLog, { foreignKey: 'taskId', as: 'activities', onDelete: 'SET NULL' });
ActivityLog.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });

// User -> Refresh Tokens
User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens', onDelete: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Bundle everything up for easy importing
const db = {
  sequelize,
  Sequelize,
  User,
  Project,
  Task,
  ProjectMember,
  Comment,
  ActivityLog,
  RefreshToken,
};

module.exports = db;
