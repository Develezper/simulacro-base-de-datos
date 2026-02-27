const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, required: true },
    date: { type: String, required: true },
    doctorName: { type: String, required: true },
    specialty: { type: String, required: true },
    treatmentDescription: { type: String, required: true },
    amountPaid: { type: Number, required: true },
  },
  { _id: false }
);

const patientHistorySchema = new mongoose.Schema(
  {
    patientEmail: { type: String, required: true, unique: true, index: true },
    patientName: { type: String, required: true },
    appointments: { type: [appointmentSchema], default: [] },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'patient_histories',
  }
);

module.exports = mongoose.model('PatientHistory', patientHistorySchema);
