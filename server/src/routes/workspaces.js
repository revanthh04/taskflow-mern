const router = require('express').Router();
const { body } = require('express-validator');
const {
  listWorkspaces,
  createWorkspace,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  addMember,
  removeMember,
} = require('../controllers/workspaceController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../utils/validate');

router.use(authenticate);

router.get('/', listWorkspaces);
router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Name required')],
  validate,
  createWorkspace
);
router.get('/:id', getWorkspace);
router.put('/:id', updateWorkspace);
router.delete('/:id', deleteWorkspace);
router.post(
  '/:id/members',
  [body('email').isEmail().normalizeEmail()],
  validate,
  addMember
);
router.delete('/:id/members/:userId', removeMember);

// Project routes nested under workspace
const {
  listProjects,
  createProject,
} = require('../controllers/projectController');
router.get('/:workspaceId/projects', listProjects);
router.post(
  '/:workspaceId/projects',
  [body('name').trim().notEmpty()],
  validate,
  createProject
);

module.exports = router;
