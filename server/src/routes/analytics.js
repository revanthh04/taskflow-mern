const router = require('express').Router();
const { getAnalytics, getWorkspaceAnalytics } = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { cache } = require('../middleware/cache');

router.use(authenticate);
router.get('/', requireRole('admin'), cache(300), getAnalytics);
router.get('/workspace/:workspaceId', cache(120), getWorkspaceAnalytics);

module.exports = router;
