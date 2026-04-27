const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const { createError } = require('../utils/errors');
const logger = require('../utils/logger');

// POST /api/stripe/checkout — Create Stripe checkout session
const createCheckoutSession = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (user.plan === 'premium') return next(createError(400, 'Already on premium plan'));

    // Create or reuse Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user._id.toString() },
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [
        {
          price: process.env.STRIPE_PREMIUM_PRICE_ID,
          quantity: 1,
        },
      ],
      success_url: `${process.env.CLIENT_URL}/settings?upgrade=success`,
      cancel_url: `${process.env.CLIENT_URL}/settings?upgrade=cancelled`,
      metadata: { userId: user._id.toString() },
    });

    res.json({ success: true, data: { url: session.url } });
  } catch (err) {
    next(err);
  }
};

// POST /api/stripe/portal — Customer portal for managing subscription
const createPortalSession = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.stripeCustomerId) return next(createError(400, 'No Stripe customer found'));

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${process.env.CLIENT_URL}/settings`,
    });

    res.json({ success: true, data: { url: session.url } });
  } catch (err) {
    next(err);
  }
};

// POST /api/stripe/webhook — Handle Stripe events
const handleWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body, // raw body required
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.warn(`Stripe webhook verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        if (session.metadata?.userId) {
          await User.findByIdAndUpdate(session.metadata.userId, {
            plan: 'premium',
            stripeSubscriptionId: session.subscription,
          });
          logger.info(`User ${session.metadata.userId} upgraded to premium`);
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await User.findOneAndUpdate(
          { stripeSubscriptionId: sub.id },
          { plan: 'free', stripeSubscriptionId: null }
        );
        break;
      }
      case 'invoice.payment_failed': {
        logger.warn(`Payment failed for subscription: ${event.data.object.subscription}`);
        break;
      }
      default:
        logger.info(`Unhandled Stripe event: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    logger.error(`Webhook handler error: ${err.message}`);
    next(err);
  }
};

module.exports = { createCheckoutSession, createPortalSession, handleWebhook };
