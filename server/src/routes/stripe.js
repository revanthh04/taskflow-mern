const router = require('express').Router();
const {
  createCheckoutSession,
  createPortalSession,
  handleWebhook,
} = require('../controllers/stripeController');
const { authenticate } = require('../middleware/auth');

// Webhook must use raw body (configured in main app before json middleware)
router.post('/webhook', handleWebhook);

router.use(authenticate);
router.post('/checkout', createCheckoutSession);
router.post('/portal', createPortalSession);

module.exports = router;
