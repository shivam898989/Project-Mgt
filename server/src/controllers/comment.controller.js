const { Comment, User, ActivityLog } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Get all comments for a task
 * GET /api/tasks/:taskId/comments
 */
const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.findAll({
      where: { taskId: req.params.taskId },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar'] },
      ],
      order: [['createdAt', 'ASC']],
    });

    res.json({
      status: 'success',
      results: comments.length,
      data: { comments },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a comment to a task
 * POST /api/tasks/:taskId/comments
 */
const createComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const { taskId } = req.params;

    if (!content || !content.trim()) {
      throw ApiError.badRequest('Comment content is required.');
    }

    const comment = await Comment.create({
      content: content.trim(),
      taskId,
      userId: req.user.id,
    });

    await ActivityLog.create({
      action: 'added_comment',
      details: `Commented on a task`,
      userId: req.user.id,
      taskId,
    });

    // Return with user info
    const fullComment = await Comment.findByPk(comment.id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar'] }],
    });

    res.status(201).json({
      status: 'success',
      data: { comment: fullComment },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a comment (only the author can)
 * PUT /api/tasks/:taskId/comments/:id
 */
const updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) throw ApiError.notFound('Comment not found.');

    // Only the comment author can edit it
    if (comment.userId !== req.user.id) {
      throw ApiError.forbidden('You can only edit your own comments.');
    }

    comment.content = req.body.content;
    await comment.save();

    res.json({
      status: 'success',
      data: { comment },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a comment (author or admin)
 * DELETE /api/tasks/:taskId/comments/:id
 */
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) throw ApiError.notFound('Comment not found.');

    if (comment.userId !== req.user.id && req.user.role !== 'admin') {
      throw ApiError.forbidden('You can only delete your own comments.');
    }

    await comment.destroy();

    res.json({
      status: 'success',
      message: 'Comment deleted.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, createComment, updateComment, deleteComment };
