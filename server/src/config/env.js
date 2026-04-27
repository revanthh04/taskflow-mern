const { cleanEnv, str, port, url } = require('envalid');

const env = cleanEnv(process.env, {
  PORT: port({ default: 5000 }),
  NODE_ENV: str({ choices: ['development', 'production', 'test'], default: 'development' }),
  MONGO_URI: url(),
  REDIS_URL: url(),
  JWT_ACCESS_SECRET: str(),
  JWT_REFRESH_SECRET: str(),
  JWT_ACCESS_EXPIRES: str({ default: '15m' }),
  JWT_REFRESH_EXPIRES: str({ default: '7d' }),
  STRIPE_SECRET_KEY: str({ default: 'sk_test_placeholder' }),
  STRIPE_WEBHOOK_SECRET: str({ default: 'whsec_placeholder' }),
  STRIPE_PREMIUM_PRICE_ID: str({ default: 'price_placeholder' }),
  CLIENT_URL: url({ default: 'http://localhost:5173' }),
});

module.exports = env;
