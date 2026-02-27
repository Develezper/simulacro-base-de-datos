const app = require('./app');
const { env } = require('./config/env');
const { prisma } = require('./config/prisma');
const { connectMongo } = require('./config/mongo');
const { logger } = require('./config/logger');

const port = env.port;

async function start() {
  await prisma.$connect();
  await connectMongo();

  app.listen(port, () => {
    logger.info({ port }, 'Server started');
  });
}

start().catch((error) => {
  logger.fatal({ err: error }, 'Failed to start server');
  process.exit(1);
});
