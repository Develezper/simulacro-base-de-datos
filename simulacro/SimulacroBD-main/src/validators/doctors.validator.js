const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const listDoctorsSchema = z.object({
  params: z.object({}).optional(),
  query: z
    .object({
      specialty: z.string().trim().min(1).optional(),
    })
    .optional(),
  body: z.object({}).optional(),
});

const getDoctorSchema = z.object({
  params: idParamSchema,
  query: z.object({}).optional(),
  body: z.object({}).optional(),
});

const updateDoctorBodySchema = z
  .object({
    name: z.string().trim().min(1).max(150).optional(),
    email: z.string().trim().email().max(255).optional(),
    specialty: z.string().trim().min(1).max(120).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required: name, email, specialty',
  });

const updateDoctorSchema = z.object({
  params: idParamSchema,
  query: z.object({}).optional(),
  body: updateDoctorBodySchema,
});

module.exports = {
  listDoctorsSchema,
  getDoctorSchema,
  updateDoctorSchema,
};
