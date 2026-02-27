const { prisma } = require('../config/prisma');

async function listDoctors(specialty) {
  if (specialty) {
    return prisma.$queryRaw`
      SELECT id, name, email, specialty
      FROM doctors
      WHERE LOWER(specialty) = LOWER(${specialty})
      ORDER BY name ASC
    `;
  }

  return prisma.doctor.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      specialty: true,
    },
  });
}

async function findDoctorById(id) {
  return prisma.doctor.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      specialty: true,
    },
  });
}

async function updateDoctorById(id, payload) {
  const data = {};

  if (payload.name !== undefined) {
    data.name = payload.name;
  }
  if (payload.email !== undefined) {
    data.email = payload.email.toLowerCase();
  }
  if (payload.specialty !== undefined) {
    data.specialty = payload.specialty;
  }

  if (!Object.keys(data).length) {
    return null;
  }

  return prisma.doctor.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      specialty: true,
    },
  });
}

module.exports = {
  listDoctors,
  findDoctorById,
  updateDoctorById,
};
