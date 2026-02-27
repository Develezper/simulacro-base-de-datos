const path = require('path');
const { prisma, closePrisma } = require('../config/prisma');
const { connectMongo, closeMongo } = require('../config/mongo');
const { logger } = require('../config/logger');
const { runMigration } = require('../services/migration.service');

function getFileFromArgs() {
  const fileArg = process.argv.find((arg) => arg.startsWith('--file='));
  if (!fileArg) {
    return '';
  }
  return fileArg.replace('--file=', '');
}

async function main() {
  const rawFilePath = getFileFromArgs();

  if (!rawFilePath) {
    throw new Error('Missing --file argument. Example: npm run migrate -- --file=uploads/data.xlsx');
  }

  const filePath = path.resolve(process.cwd(), rawFilePath);

  await prisma.$connect();
  await connectMongo();

  logger.info({ filePath }, 'Migration started');

  const result = await runMigration(filePath);
  logger.info({ result }, 'Migration completed');
}

main()
  .catch((error) => {
    logger.error({ err: error }, 'Migration failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.allSettled([closeMongo(), closePrisma()]);
  });
