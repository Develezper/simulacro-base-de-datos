const doctorsRepository = require('../repositories/doctors.repository');
const { syncDoctorInHistories } = require('./patientHistories.service');

function toCleanString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

async function getDoctors(specialty) {
  const parsedSpecialty = specialty ? specialty.trim() : undefined;
  return doctorsRepository.listDoctors(parsedSpecialty);
}

async function getDoctorById(id) {
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error('Invalid doctor id');
    err.status = 400;
    throw err;
  }

  const doctor = await doctorsRepository.findDoctorById(id);
  if (!doctor) {
    const err = new Error('Doctor not found');
    err.status = 404;
    throw err;
  }

  return doctor;
}

async function updateDoctor(id, payload) {
  if (!Number.isInteger(id) || id <= 0) {
    const err = new Error('Invalid doctor id');
    err.status = 400;
    throw err;
  }

  const currentDoctor = await doctorsRepository.findDoctorById(id);
  if (!currentDoctor) {
    const err = new Error('Doctor not found');
    err.status = 404;
    throw err;
  }

  const body = {
    name: payload.name !== undefined ? toCleanString(payload.name) : undefined,
    email: payload.email !== undefined ? toCleanString(payload.email).toLowerCase() : undefined,
    specialty: payload.specialty !== undefined ? toCleanString(payload.specialty) : undefined,
  };

  if (body.name === '' || body.email === '' || body.specialty === '') {
    const err = new Error('name, email and specialty cannot be empty');
    err.status = 400;
    throw err;
  }

  const hasAnyField = body.name !== undefined || body.email !== undefined || body.specialty !== undefined;
  if (!hasAnyField) {
    const err = new Error('No fields to update');
    err.status = 400;
    throw err;
  }

  const updatedDoctor = await doctorsRepository.updateDoctorById(id, body);
  if (!updatedDoctor) {
    const err = new Error('Doctor could not be updated');
    err.status = 500;
    throw err;
  }

  let mongoSync = { matchedCount: 0, modifiedCount: 0 };
  const needsMongoSync =
    currentDoctor.name !== updatedDoctor.name || currentDoctor.specialty !== updatedDoctor.specialty;

  if (needsMongoSync) {
    mongoSync = await syncDoctorInHistories(currentDoctor.name, updatedDoctor.name, updatedDoctor.specialty);
  }

  return {
    doctor: updatedDoctor,
    mongoSync,
  };
}

module.exports = {
  getDoctors,
  getDoctorById,
  updateDoctor,
};
