const fs = require('fs/promises');
const { runMigration } = require('../services/migration.service');

async function importData(req, res) {
  if (!req.file || !req.file.path) {
    return res.status(400).json({ error: 'File is required (field name: file)' });
  }

  const filePath = req.file.path;

  try {
    const result = await runMigration(filePath);
    return res.json({
      message: 'Migration completed',
      ...result,
    });
  } finally {
    await fs.unlink(filePath).catch(() => null);
  }
}

module.exports = {
  importData,
};
