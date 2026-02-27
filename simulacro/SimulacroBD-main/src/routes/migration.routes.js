const path = require('path');
const express = require('express');
const multer = require('multer');
const { asyncHandler } = require('../utils/asyncHandler');
const { validate } = require('../middlewares/validate');
const migrationController = require('../controllers/migration.controller');
const { importDataSchema } = require('../validators/migration.validator');

const router = express.Router();

const upload = multer({
  dest: path.resolve(__dirname, '../../uploads'),
});

router.post('/import', upload.single('file'), validate(importDataSchema), asyncHandler(migrationController.importData));

module.exports = router;
