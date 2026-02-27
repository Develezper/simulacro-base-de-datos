const doctorsService = require('../services/doctors.service');

async function listDoctors(req, res) {
  const doctors = await doctorsService.getDoctors(req.query.specialty);
  res.json(doctors);
}

async function getDoctor(req, res) {
  const doctor = await doctorsService.getDoctorById(Number(req.params.id));
  res.json(doctor);
}

async function updateDoctor(req, res) {
  const result = await doctorsService.updateDoctor(Number(req.params.id), req.body || {});
  res.json(result);
}

module.exports = {
  listDoctors,
  getDoctor,
  updateDoctor,
};
