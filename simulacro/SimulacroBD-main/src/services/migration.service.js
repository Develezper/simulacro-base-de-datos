const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { prisma } = require('../config/prisma');
const {
  upsertPatient,
  upsertDoctor,
  upsertInsurance,
  upsertAppointment,
} = require('../repositories/migration.repository');
const { mapInputRow, isRowProcessable } = require('../utils/rowMapper');
const { upsertPatientHistoryAppointment } = require('./patientHistories.service');

function loadSheetRows(filePath) {
  const absolutePath = path.resolve(filePath);

  if (!fs.existsSync(absolutePath)) {
    const err = new Error(`File not found: ${absolutePath}`);
    err.status = 400;
    throw err;
  }

  const workbook = xlsx.readFile(absolutePath, {
    cellDates: true,
  });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    const err = new Error('Workbook does not contain sheets');
    err.status = 400;
    throw err;
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' });

  if (!rows.length) {
    const err = new Error('Input file has no rows');
    err.status = 400;
    throw err;
  }

  return rows;
}

async function runMigration(filePath) {
  const rawRows = loadSheetRows(filePath);
  const mongoQueue = [];

  let processedRows = 0;
  let skippedRows = 0;

  await prisma.$transaction(async (tx) => {
    for (const rawRow of rawRows) {
      const row = mapInputRow(rawRow);

      if (!isRowProcessable(row)) {
        skippedRows += 1;
        continue;
      }

      const patient = await upsertPatient(tx, row);
      const doctor = await upsertDoctor(tx, row);
      const insurance = await upsertInsurance(tx, row);

      await upsertAppointment(tx, row, {
        patientId: patient.id,
        doctorId: doctor.id,
        insuranceId: insurance ? insurance.id : null,
      });

      mongoQueue.push({
        patientEmail: row.patientEmail,
        patientName: row.patientName,
        appointmentId: row.appointmentId,
        date: row.appointmentDate,
        doctorName: row.doctorName,
        specialty: row.doctorSpecialty || 'General',
        treatmentDescription: row.treatmentDescription || 'N/A',
        amountPaid: row.amountPaid,
      });

      processedRows += 1;
    }
  });

  for (const item of mongoQueue) {
    await upsertPatientHistoryAppointment(item);
  }

  return {
    totalRows: rawRows.length,
    processedRows,
    skippedRows,
  };
}

module.exports = {
  runMigration,
};
