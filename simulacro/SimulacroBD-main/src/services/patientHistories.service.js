const PatientHistory = require('../models/patientHistory.model');

async function getPatientHistoryByEmail(email) {
  return PatientHistory.findOne({ patientEmail: email.toLowerCase() }).lean();
}

async function upsertPatientHistoryAppointment(data) {
  const patientEmail = data.patientEmail.toLowerCase();

  const appointment = {
    appointmentId: data.appointmentId,
    date: data.date,
    doctorName: data.doctorName,
    specialty: data.specialty,
    treatmentDescription: data.treatmentDescription,
    amountPaid: data.amountPaid,
  };

  await PatientHistory.updateOne(
    { patientEmail },
    {
      $set: { patientName: data.patientName },
      $pull: { appointments: { appointmentId: appointment.appointmentId } },
    },
    { upsert: true }
  );

  await PatientHistory.updateOne(
    { patientEmail },
    {
      $push: { appointments: appointment },
    }
  );
}

async function syncDoctorInHistories(previousDoctorName, newDoctorName, newSpecialty) {
  const result = await PatientHistory.updateMany(
    { 'appointments.doctorName': previousDoctorName },
    {
      $set: {
        'appointments.$[appointment].doctorName': newDoctorName,
        'appointments.$[appointment].specialty': newSpecialty,
      },
    },
    {
      arrayFilters: [{ 'appointment.doctorName': previousDoctorName }],
    }
  );

  return {
    matchedCount: result.matchedCount,
    modifiedCount: result.modifiedCount,
  };
}

module.exports = {
  getPatientHistoryByEmail,
  upsertPatientHistoryAppointment,
  syncDoctorInHistories,
};
