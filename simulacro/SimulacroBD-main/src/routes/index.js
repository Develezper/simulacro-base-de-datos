const express = require('express');
const doctorsRoutes = require('./doctors.routes');
const reportsRoutes = require('./reports.routes');
const patientsRoutes = require('./patients.routes');
const migrationRoutes = require('./migration.routes');

const router = express.Router();

router.use('/doctors', doctorsRoutes);
router.use('/reports', reportsRoutes);
router.use('/patients', patientsRoutes);
router.use('/migration', migrationRoutes);

module.exports = router;
