const { prisma } = require('../config/prisma');
const { toStartOfDayDate, toEndOfDayDate } = require('../utils/date');

function toNumber(value) {
  if (value === null || value === undefined) {
    return 0;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  if (typeof value === 'object' && typeof value.toString === 'function') {
    const parsed = Number(value.toString());
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

async function getTotalRevenue() {
  const result = await prisma.appointment.aggregate({
    _sum: { amountPaid: true },
  });

  return toNumber(result._sum.amountPaid);
}

async function getRevenueByInsurance() {
  const rows = await prisma.$queryRaw`
    SELECT
      COALESCE(i.name, 'Uninsured') AS insurance,
      COALESCE(SUM(a.amount_paid), 0) AS total
    FROM appointments a
    LEFT JOIN insurances i ON i.id = a.insurance_id
    GROUP BY COALESCE(i.name, 'Uninsured')
    ORDER BY insurance ASC
  `;

  return rows.map((row) => ({
    insurance: row.insurance,
    total: toNumber(row.total),
  }));
}

async function getRevenueByDateRange(startDate, endDate) {
  const where = {};

  if (startDate || endDate) {
    where.appointmentDate = {};
    if (startDate) {
      where.appointmentDate.gte = toStartOfDayDate(startDate);
    }
    if (endDate) {
      where.appointmentDate.lte = toEndOfDayDate(endDate);
    }
  }

  const result = await prisma.appointment.aggregate({
    where,
    _sum: { amountPaid: true },
  });

  return toNumber(result._sum.amountPaid);
}

module.exports = {
  getTotalRevenue,
  getRevenueByInsurance,
  getRevenueByDateRange,
};
