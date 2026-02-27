const reportsRepository = require('../repositories/reports.repository');
const { isIsoDateStrict, isIsoDateRangeValid } = require('../utils/date');

async function getRevenueReport(startDate, endDate) {
  if ((startDate && !isIsoDateStrict(startDate)) || (endDate && !isIsoDateStrict(endDate))) {
    const err = new Error('Dates must use YYYY-MM-DD format');
    err.status = 400;
    throw err;
  }

  if (startDate && endDate && !isIsoDateRangeValid(startDate, endDate)) {
    const err = new Error('startDate must be less than or equal to endDate');
    err.status = 400;
    throw err;
  }

  const [totalRevenue, totalByInsurance, totalByDateRange] = await Promise.all([
    reportsRepository.getTotalRevenue(),
    reportsRepository.getRevenueByInsurance(),
    reportsRepository.getRevenueByDateRange(startDate, endDate),
  ]);

  return {
    totalRevenue,
    totalByInsurance,
    totalByDateRange: {
      startDate: startDate || null,
      endDate: endDate || null,
      total: totalByDateRange,
    },
  };
}

module.exports = {
  getRevenueReport,
};
