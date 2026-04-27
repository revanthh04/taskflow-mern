const router = require('express').Router();
const {
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  listComments,
  createComment,
} = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { body } = require('express-validator');
const { validate } = require('../utils/validate');

router.use(authenticate);

router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/move', moveTask);
router.get('/:id/comments', listComments);
router.post(
  '/:id/comments',
  [body('body').trim().notEmpty().withMessage('Comment body required')],
  validate,
  createComment
);

module.exports = router;
