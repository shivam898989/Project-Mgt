const express = require('express');
const router = express.Router({ mergeParams: true });
const { getComments, createComment, updateComment, deleteComment } = require('../controllers/comment.controller');
const authenticate = require('../middleware/auth');

router.use(authenticate);

router.get('/', getComments);
router.post('/', createComment);
router.put('/:id', updateComment);
router.delete('/:id', deleteComment);

module.exports = router;
