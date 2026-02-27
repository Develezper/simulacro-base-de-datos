const xlsx = require('xlsx');
const _ = require('lodash');
const dayjs = require('dayjs');
const customParseFormat = require('dayjs/plugin/customParseFormat');

dayjs.extend(customParseFormat);

const aliases = {
  patientName: ['patientname', 'patient_name', 'nombrepaciente', 'nombre_paciente', 'paciente'],
  patientEmail: ['patientemail', 'patient_email', 'correopaciente', 'emailpaciente', 'correo_paciente'],
  patientPhone: ['patientphone', 'patient_phone', 'telefonopaciente', 'telefono_paciente'],
  patientAddress: ['patientaddress', 'patient_address', 'direccionpaciente', 'direccion_paciente'],
  doctorName: ['doctorname', 'doctor_name', 'nombredoctor', 'nombre_doctor', 'medico'],
  doctorEmail: ['doctoremail', 'doctor_email', 'correodoctor', 'emaildoctor', 'correo_doctor'],
  doctorSpecialty: ['doctorspecialty', 'doctor_specialty', 'especialidaddoctor', 'especialidad_doctor'],
  insuranceName: ['insurancename', 'insurance_name', 'nombreseguro', 'nombre_seguro', 'aseguradora', 'seguro'],
  coveragePercentage: ['coveragepercentage', 'coverage_percentage', 'porcentajecobertura', 'porcentaje_cobertura'],
  appointmentId: ['appointmentid', 'appointment_id', 'idcita', 'id_cita', 'citaid'],
  appointmentDate: ['appointmentdate', 'appointment_date', 'fechacita', 'fecha_cita'],
  treatmentCode: ['treatmentcode', 'treatment_code', 'codigotratamiento', 'codigo_tratamiento'],
  treatmentDescription: ['treatmentdescription', 'treatment_description', 'descripciontratamiento', 'descripcion_tratamiento'],
  treatmentCost: ['treatmentcost', 'treatment_cost', 'costotratamiento', 'costo_tratamiento'],
  amountPaid: ['amountpaid', 'amount_paid', 'montopagado', 'monto_pagado', 'pago'],
};

function normalizeKey(rawKey) {
  return _.chain(rawKey)
    .toString()
    .toLower()
    .deburr()
    .replace(/[^a-z0-9]/g, '')
    .value();
}

function normalizeString(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return _.trim(_.toString(value));
}

function parseNumber(value) {
  if (value === null || value === undefined || value === '') {
    return 0;
  }

  if (_.isNumber(value)) {
    return Number.isFinite(value) ? value : 0;
  }

  const original = _.trim(_.toString(value));
  const cleaned = original.replace(/[^\d,.-]/g, '');

  if (!cleaned) {
    return 0;
  }

  let normalized = cleaned;

  if (cleaned.includes(',') && cleaned.includes('.')) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (cleaned.includes(',')) {
    normalized = cleaned.replace(',', '.');
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseDateToISO(value) {
  if (!value) {
    return '';
  }

  if (_.isDate(value) && !Number.isNaN(value.getTime())) {
    return dayjs(value).format('YYYY-MM-DD');
  }

  if (_.isNumber(value)) {
    const dateObj = xlsx.SSF.parse_date_code(value);
    if (dateObj) {
      const parsed = dayjs(`${dateObj.y}-${dateObj.m}-${dateObj.d}`, 'YYYY-M-D', true);
      if (parsed.isValid()) {
        return parsed.format('YYYY-MM-DD');
      }
    }
  }

  const raw = _.trim(_.toString(value));

  if (!raw) {
    return '';
  }

  const formats = [
    'YYYY-MM-DD',
    'YYYY/M/D',
    'D/M/YYYY',
    'DD/MM/YYYY',
    'D-M-YYYY',
    'DD-MM-YYYY',
    'M/D/YYYY',
    'MM/DD/YYYY',
  ];

  for (const format of formats) {
    const parsed = dayjs(raw, format, true);
    if (parsed.isValid()) {
      return parsed.format('YYYY-MM-DD');
    }
  }

  const fallback = dayjs(raw);
  if (fallback.isValid()) {
    return fallback.format('YYYY-MM-DD');
  }

  return '';
}

function mapInputRow(row) {
  const normalizedRow = {};
  for (const [key, value] of Object.entries(row)) {
    normalizedRow[normalizeKey(key)] = value;
  }

  function pick(aliasList) {
    for (const alias of aliasList) {
      if (normalizedRow[alias] !== undefined) {
        return normalizedRow[alias];
      }
    }
    return '';
  }

  return {
    patientName: normalizeString(pick(aliases.patientName)),
    patientEmail: normalizeString(pick(aliases.patientEmail)).toLowerCase(),
    patientPhone: normalizeString(pick(aliases.patientPhone)),
    patientAddress: normalizeString(pick(aliases.patientAddress)),
    doctorName: normalizeString(pick(aliases.doctorName)),
    doctorEmail: normalizeString(pick(aliases.doctorEmail)).toLowerCase(),
    doctorSpecialty: normalizeString(pick(aliases.doctorSpecialty)),
    insuranceName: normalizeString(pick(aliases.insuranceName)),
    coveragePercentage: parseNumber(pick(aliases.coveragePercentage)),
    appointmentId: normalizeString(pick(aliases.appointmentId)),
    appointmentDate: parseDateToISO(pick(aliases.appointmentDate)),
    treatmentCode: normalizeString(pick(aliases.treatmentCode)),
    treatmentDescription: normalizeString(pick(aliases.treatmentDescription)),
    treatmentCost: parseNumber(pick(aliases.treatmentCost)),
    amountPaid: parseNumber(pick(aliases.amountPaid)),
  };
}

function isRowProcessable(row) {
  return Boolean(
    row.patientEmail &&
      row.doctorEmail &&
      row.appointmentId &&
      row.appointmentDate &&
      row.patientName &&
      row.doctorName
  );
}

module.exports = {
  mapInputRow,
  isRowProcessable,
};
