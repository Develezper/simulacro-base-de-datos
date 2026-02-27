const { z } = require('zod');

const getPatientHistorySchema = z.object({
  params: z.object({
    email: z.string().trim().email(),
  }),
  query: z.object({}).optional(),
  body: z.object({}).optional(),
});

module.exports = {
  getPatientHistorySchema,
};
