const reportsService = require('../services/reports.service');

async function getRevenueReport(req, res) {
  const report = await reportsService.getRevenueReport(req.query.startDate, req.query.endDate);
  res.json(report);
}

module.exports = {
  getRevenueReport,
};
