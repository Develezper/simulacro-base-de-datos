const { toStartOfDayDate } = require('../utils/date');

async function upsertPatient(tx, row) {
  return tx.patient.upsert({
    where: { email: row.patientEmail },
    create: {
      name: row.patientName,
      email: row.patientEmail,
      phone: row.patientPhone || null,
      address: row.patientAddress || null,
    },
    update: {
      name: row.patientName,
      phone: row.patientPhone || null,
      address: row.patientAddress || null,
    },
    select: { id: true, name: true, email: true },
  });
}

async function upsertDoctor(tx, row) {
  return tx.doctor.upsert({
    where: { email: row.doctorEmail },
    create: {
      name: row.doctorName,
      email: row.doctorEmail,
      specialty: row.doctorSpecialty || 'General',
    },
    update: {
      name: row.doctorName,
      specialty: row.doctorSpecialty || 'General',
    },
    select: { id: true, name: true, specialty: true },
  });
}

async function upsertInsurance(tx, row) {
  if (!row.insuranceName) {
    return null;
  }

  const coverage = Number.isFinite(row.coveragePercentage) ? row.coveragePercentage : 0;

  return tx.insurance.upsert({
    where: { name: row.insuranceName },
    create: {
      name: row.insuranceName,
      coveragePercentage: coverage,
    },
    update: {
      coveragePercentage: coverage,
    },
    select: { id: true },
  });
}

async function upsertAppointment(tx, row, ids) {
  const payload = {
    appointmentId: row.appointmentId,
    appointmentDate: toStartOfDayDate(row.appointmentDate),
    patientId: ids.patientId,
    doctorId: ids.doctorId,
    insuranceId: ids.insuranceId,
    treatmentCode: row.treatmentCode || 'N/A',
    treatmentDescription: row.treatmentDescription || 'N/A',
    treatmentCost: row.treatmentCost,
    amountPaid: row.amountPaid,
  };

  return tx.appointment.upsert({
    where: { appointmentId: row.appointmentId },
    create: payload,
    update: payload,
    select: { id: true },
  });
}

module.exports = {
  upsertPatient,
  upsertDoctor,
  upsertInsurance,
  upsertAppointment,
};
