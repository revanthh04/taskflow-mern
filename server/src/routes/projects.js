const router = require('express').Router();
const {
  getProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const {
  listTasks,
  createTask,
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

// Projects
router.get('/:id', getProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

// Tasks within project
router.get('/:projectId/tasks', listTasks);
router.post(
  '/:projectId/tasks',
  [body('title').trim().notEmpty().withMessage('Title required')],
  validate,
  createTask
);

module.exports = router;
