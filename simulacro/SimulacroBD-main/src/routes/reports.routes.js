const express = require('express');
const { asyncHandler } = require('../utils/asyncHandler');
const { validate } = require('../middlewares/validate');
const reportsController = require('../controllers/reports.controller');
const { getRevenueReportSchema } = require('../validators/reports.validator');

const router = express.Router();

router.get('/revenue', validate(getRevenueReportSchema), asyncHandler(reportsController.getRevenueReport));

module.exports = router;
