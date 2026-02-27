const { z } = require('zod');

const importDataSchema = z.object({
  params: z.object({}).optional(),
  query: z.object({}).optional(),
  body: z.object({}).optional(),
  file: z
    .object({
      path: z.string().trim().min(1),
      originalname: z.string().trim().min(1),
    })
    .passthrough(),
});

module.exports = {
  importDataSchema,
};
