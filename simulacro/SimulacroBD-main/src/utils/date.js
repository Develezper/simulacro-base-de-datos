const dayjs = require('dayjs');
const customParseFormat = require('dayjs/plugin/customParseFormat');
const utc = require('dayjs/plugin/utc');

dayjs.extend(customParseFormat);
dayjs.extend(utc);

function parseIsoDateStrict(value) {
  if (!value) {
    return null;
  }

  const parsed = dayjs.utc(value, 'YYYY-MM-DD', true);
  return parsed.isValid() ? parsed : null;
}

function isIsoDateStrict(value) {
  return Boolean(parseIsoDateStrict(value));
}

function isIsoDateRangeValid(startDate, endDate) {
  const start = parseIsoDateStrict(startDate);
  const end = parseIsoDateStrict(endDate);

  if (!start || !end) {
    return false;
  }

  return !start.isAfter(end);
}

function toStartOfDayDate(isoDate) {
  const parsed = parseIsoDateStrict(isoDate);
  return parsed ? parsed.startOf('day').toDate() : null;
}

function toEndOfDayDate(isoDate) {
  const parsed = parseIsoDateStrict(isoDate);
  return parsed ? parsed.endOf('day').toDate() : null;
}

module.exports = {
  parseIsoDateStrict,
  isIsoDateStrict,
  isIsoDateRangeValid,
  toStartOfDayDate,
  toEndOfDayDate,
};
