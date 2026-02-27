const pino = require('pino');
const { env } = require('./env');

const logger = pino({
  level: env.logLevel,
  base: {
    service: 'saludplus-api',
    env: env.nodeEnv,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

module.exports = {
  logger,
};
