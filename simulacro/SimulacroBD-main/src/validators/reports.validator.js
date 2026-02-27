const { z } = require('zod');
const { isIsoDateStrict, isIsoDateRangeValid } = require('../utils/date');

const revenueQuerySchema = z
  .object({
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.startDate && !isIsoDateStrict(value.startDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'startDate must use valid YYYY-MM-DD format',
        path: ['startDate'],
      });
    }

    if (value.endDate && !isIsoDateStrict(value.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'endDate must use valid YYYY-MM-DD format',
        path: ['endDate'],
      });
    }

    if (value.startDate && value.endDate && !isIsoDateRangeValid(value.startDate, value.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'startDate must be less than or equal to endDate',
        path: ['startDate'],
      });
    }
  });

const getRevenueReportSchema = z.object({
  params: z.object({}).optional(),
  query: revenueQuerySchema,
  body: z.object({}).optional(),
});

module.exports = {
  getRevenueReportSchema,
};
