const router = require('express').Router();
const { body } = require('express-validator');
const { getMe, updateMe, changePassword, listUsers } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { validate } = require('../utils/validate');

router.use(authenticate);

router.get('/me', getMe);
router.put(
  '/me',
  [body('name').optional().trim().isLength({ min: 1, max: 100 })],
  validate,
  updateMe
);
router.put(
  '/me/password',
  [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 8 }).withMessage('Min 8 characters'),
  ],
  validate,
  changePassword
);

// Admin only
router.get('/', requireRole('admin'), listUsers);

module.exports = router;
