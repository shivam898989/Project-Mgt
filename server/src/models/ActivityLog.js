const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ActivityLog = sequelize.define('ActivityLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
    // e.g., 'created_project', 'updated_task', 'added_comment', 'changed_status'
  },
  details: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'projects', key: 'id' },
  },
  taskId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'tasks', key: 'id' },
  },
}, {
  tableName: 'activity_logs',
  updatedAt: false, // activity logs are immutable, no need for updatedAt
});

module.exports = ActivityLog;
