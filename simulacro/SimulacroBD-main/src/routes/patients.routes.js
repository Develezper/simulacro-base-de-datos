const express = require('express');
const { asyncHandler } = require('../utils/asyncHandler');
const { validate } = require('../middlewares/validate');
const patientsController = require('../controllers/patients.controller');
const { getPatientHistorySchema } = require('../validators/patients.validator');

const router = express.Router();

router.get('/:email/history', validate(getPatientHistorySchema), asyncHandler(patientsController.getPatientHistory));

module.exports = router;
