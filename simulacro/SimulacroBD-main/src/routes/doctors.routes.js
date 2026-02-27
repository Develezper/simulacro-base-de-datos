const express = require('express');
const { asyncHandler } = require('../utils/asyncHandler');
const { validate } = require('../middlewares/validate');
const doctorsController = require('../controllers/doctors.controller');
const {
  listDoctorsSchema,
  getDoctorSchema,
  updateDoctorSchema,
} = require('../validators/doctors.validator');

const router = express.Router();

router.get('/', validate(listDoctorsSchema), asyncHandler(doctorsController.listDoctors));
router.get('/:id', validate(getDoctorSchema), asyncHandler(doctorsController.getDoctor));
router.put('/:id', validate(updateDoctorSchema), asyncHandler(doctorsController.updateDoctor));

module.exports = router;
