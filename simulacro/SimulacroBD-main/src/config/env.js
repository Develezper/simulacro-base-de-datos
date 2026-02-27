const dotenv = require('dotenv');

dotenv.config();

function toNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const port = toNumber(process.env.PORT, 3000);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port,
  apiBaseUrl: process.env.API_BASE_URL || `http://localhost:${port}`,
  databaseUrl: process.env.DATABASE_URL || '',
  mongoUrl: process.env.MONGO_URL || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  corsMethods: process.env.CORS_METHODS || 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  corsCredentials: process.env.CORS_CREDENTIALS === 'true',
  logLevel: process.env.LOG_LEVEL || 'info',
};

module.exports = {
  env,
};
