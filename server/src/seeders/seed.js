/**
 * Database Seeder
 * Creates demo users, projects, tasks, and comments for testing
 * Run: npm run seed (or node src/seeders/seed.js)
 */
require('dotenv').config();
const db = require('../models');
const logger = require('../utils/logger');

const seed = async () => {
  try {
    logger.info('🌱 Starting database seed...');

    // Reset the database
    await db.sequelize.sync({ force: true });
    logger.info('🗑️  Database reset complete.');

    // -------------------------------------------
    // Create Users
    // -------------------------------------------
    logger.info('👤 Creating users...');

    const admin = await db.User.scope('withPassword').create({
      name: 'Admin User',
      email: 'admin@demo.com',
      password: 'Password123!',
      role: 'admin',
    });

    const manager = await db.User.scope('withPassword').create({
      name: 'Sarah Manager',
      email: 'manager@demo.com',
      password: 'Password123!',
      role: 'manager',
    });

    const member = await db.User.scope('withPassword').create({
      name: 'John Developer',
      email: 'member@demo.com',
      password: 'Password123!',
      role: 'member',
    });

    logger.info('✅ Users created: admin@demo.com, manager@demo.com, member@demo.com');

    // -------------------------------------------
    // Create Projects
    // -------------------------------------------
    logger.info('📁 Creating projects...');

    const project1 = await db.Project.create({
      title: 'E-Commerce Platform Redesign',
      description: 'Complete overhaul of the existing e-commerce platform with a modern tech stack. Focus on improving UX, page load times, and conversion rates.',
      status: 'active',
      priority: 'high',
      startDate: '2024-01-15',
      endDate: '2024-06-30',
      ownerId: manager.id,
    });

    const project2 = await db.Project.create({
      title: 'Mobile App Development',
      description: 'Build a cross-platform mobile application for iOS and Android. Features include user auth, push notifications, and offline support.',
      status: 'planning',
      priority: 'critical',
      startDate: '2024-02-01',
      endDate: '2024-08-15',
      ownerId: manager.id,
    });

    const project3 = await db.Project.create({
      title: 'API Gateway Migration',
      description: 'Migrate existing REST APIs to a new API gateway with improved rate limiting, caching, and monitoring capabilities.',
      status: 'active',
      priority: 'medium',
      startDate: '2024-01-10',
      endDate: '2024-04-30',
      ownerId: admin.id,
    });

    logger.info('✅ 3 projects created.');

    // -------------------------------------------
    // Add Project Members
    // -------------------------------------------
    logger.info('👥 Adding project members...');

    // Project 1 members
    await db.ProjectMember.bulkCreate([
      { projectId: project1.id, userId: manager.id, role: 'owner' },
      { projectId: project1.id, userId: admin.id, role: 'editor' },
      { projectId: project1.id, userId: member.id, role: 'editor' },
    ]);

    // Project 2 members
    await db.ProjectMember.bulkCreate([
      { projectId: project2.id, userId: manager.id, role: 'owner' },
      { projectId: project2.id, userId: member.id, role: 'editor' },
    ]);

    // Project 3 members
    await db.ProjectMember.bulkCreate([
      { projectId: project3.id, userId: admin.id, role: 'owner' },
      { projectId: project3.id, userId: manager.id, role: 'editor' },
      { projectId: project3.id, userId: member.id, role: 'viewer' },
    ]);

    logger.info('✅ Project members added.');

    // -------------------------------------------
    // Create Tasks
    // -------------------------------------------
    logger.info('📋 Creating tasks...');

    // Project 1 tasks
    const tasks1 = await db.Task.bulkCreate([
      { title: 'Design new homepage wireframes', description: 'Create high-fidelity wireframes for the homepage redesign.', status: 'done', priority: 'high', dueDate: '2024-02-15', position: 0, projectId: project1.id, assigneeId: member.id, createdBy: manager.id },
      { title: 'Implement product catalog API', description: 'Build REST endpoints for product CRUD operations with filtering and pagination.', status: 'done', priority: 'high', dueDate: '2024-03-01', position: 1, projectId: project1.id, assigneeId: member.id, createdBy: manager.id },
      { title: 'Set up payment gateway integration', description: 'Integrate Stripe for payment processing with webhook handling.', status: 'in_progress', priority: 'critical', dueDate: '2024-03-20', position: 0, projectId: project1.id, assigneeId: member.id, createdBy: manager.id },
      { title: 'Build shopping cart component', description: 'Create a React component for the shopping cart with add, remove, and quantity update.', status: 'in_progress', priority: 'high', dueDate: '2024-03-15', position: 1, projectId: project1.id, assigneeId: admin.id, createdBy: manager.id },
      { title: 'User authentication flow', description: 'Implement login, register, and password reset with JWT.', status: 'in_review', priority: 'high', dueDate: '2024-02-28', position: 0, projectId: project1.id, assigneeId: member.id, createdBy: manager.id },
      { title: 'Write unit tests for API', description: 'Add Jest test suites for all API endpoints.', status: 'todo', priority: 'medium', dueDate: '2024-04-10', position: 0, projectId: project1.id, assigneeId: null, createdBy: manager.id },
      { title: 'Performance optimization', description: 'Optimize database queries and implement caching with Redis.', status: 'todo', priority: 'medium', dueDate: '2024-05-01', position: 1, projectId: project1.id, assigneeId: null, createdBy: manager.id },
    ]);

    // Project 2 tasks
    const tasks2 = await db.Task.bulkCreate([
      { title: 'Set up React Native project', description: 'Initialize the project with Expo and configure navigation.', status: 'done', priority: 'high', dueDate: '2024-02-15', position: 0, projectId: project2.id, assigneeId: member.id, createdBy: manager.id },
      { title: 'Design app UI/UX mockups', description: 'Create Figma mockups for all main screens.', status: 'in_progress', priority: 'high', dueDate: '2024-03-01', position: 0, projectId: project2.id, assigneeId: manager.id, createdBy: manager.id },
      { title: 'Implement push notifications', description: 'Set up Firebase Cloud Messaging for push notifications.', status: 'todo', priority: 'medium', dueDate: '2024-04-15', position: 0, projectId: project2.id, assigneeId: member.id, createdBy: manager.id },
      { title: 'Build offline data sync', description: 'Implement local storage with background sync when connection is restored.', status: 'todo', priority: 'critical', dueDate: '2024-05-01', position: 1, projectId: project2.id, assigneeId: null, createdBy: manager.id },
    ]);

    // Project 3 tasks
    const tasks3 = await db.Task.bulkCreate([
      { title: 'Audit existing API endpoints', description: 'Document all current endpoints, their usage, and dependencies.', status: 'done', priority: 'high', dueDate: '2024-01-25', position: 0, projectId: project3.id, assigneeId: admin.id, createdBy: admin.id },
      { title: 'Configure new API gateway', description: 'Set up Kong or AWS API Gateway with rate limiting and auth.', status: 'in_progress', priority: 'critical', dueDate: '2024-02-20', position: 0, projectId: project3.id, assigneeId: admin.id, createdBy: admin.id },
      { title: 'Migrate user service APIs', description: 'Move user-related endpoints to the new gateway.', status: 'todo', priority: 'high', dueDate: '2024-03-15', position: 0, projectId: project3.id, assigneeId: member.id, createdBy: admin.id },
      { title: 'Set up monitoring dashboard', description: 'Configure Grafana dashboards for API metrics and alerts.', status: 'todo', priority: 'medium', dueDate: '2024-04-01', position: 1, projectId: project3.id, assigneeId: null, createdBy: admin.id },
    ]);

    logger.info('✅ 15 tasks created.');

    // -------------------------------------------
    // Create Comments
    // -------------------------------------------
    logger.info('💬 Creating comments...');

    await db.Comment.bulkCreate([
      { content: 'Wireframes look great! Let\'s move forward with Option B.', taskId: tasks1[0].id, userId: manager.id },
      { content: 'I\'ve added pagination support. Ready for review.', taskId: tasks1[1].id, userId: member.id },
      { content: 'We should use Stripe\'s new Payment Intents API for this.', taskId: tasks1[2].id, userId: admin.id },
      { content: 'Don\'t forget to handle webhook retries for failed payments.', taskId: tasks1[2].id, userId: manager.id },
      { content: 'Project setup done. Using Expo Router for navigation.', taskId: tasks2[0].id, userId: member.id },
      { content: 'The gateway config is almost ready. Need to finalize rate limits.', taskId: tasks3[1].id, userId: admin.id },
    ]);

    logger.info('✅ Comments created.');

    // -------------------------------------------
    // Create Activity Logs
    // -------------------------------------------
    logger.info('📝 Creating activity logs...');

    await db.ActivityLog.bulkCreate([
      { action: 'created_project', details: 'Created project "E-Commerce Platform Redesign"', userId: manager.id, projectId: project1.id },
      { action: 'created_project', details: 'Created project "Mobile App Development"', userId: manager.id, projectId: project2.id },
      { action: 'created_project', details: 'Created project "API Gateway Migration"', userId: admin.id, projectId: project3.id },
      { action: 'created_task', details: 'Created task "Design new homepage wireframes"', userId: manager.id, projectId: project1.id, taskId: tasks1[0].id },
      { action: 'changed_status', details: 'Moved "Design new homepage wireframes" from todo to done', userId: member.id, projectId: project1.id, taskId: tasks1[0].id },
      { action: 'added_comment', details: 'Commented on "Set up payment gateway integration"', userId: admin.id, projectId: project1.id, taskId: tasks1[2].id },
    ]);

    logger.info('✅ Activity logs created.');

    // -------------------------------------------
    // Done!
    // -------------------------------------------
    logger.info('');
    logger.info('🎉 Seeding complete! Here are the demo accounts:');
    logger.info('');
    logger.info('   📧 admin@demo.com     / Password123!  (Admin)');
    logger.info('   📧 manager@demo.com   / Password123!  (Manager)');
    logger.info('   📧 member@demo.com    / Password123!  (Member)');
    logger.info('');

    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

seed();
