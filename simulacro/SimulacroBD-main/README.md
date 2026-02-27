# Simulacro Arquitectura Backend Hibrida - SaludPlus

Implementacion completa con arquitectura por capas usando:

- MySQL + Prisma (modelo relacional)
- MongoDB (historial documental)
- Node.js + Express (API REST)

## Stack

- `Prisma ORM` para MySQL
- `mongoose` para MongoDB
- `dotenv` para carga centralizada de variables de entorno
- `pino` + `pino-http` para logs estructurados
- `axios` para cliente HTTP y smoke tests
- `cors` para control de origenes permitidos
- `multer` para carga de archivos
- `xlsx` para leer Excel/CSV
- `lodash` para normalizacion de strings
- `dayjs` para parsing y formato de fechas
- `zod` para validacion de params/query/body/file

## Estructura

```text
prisma/
  schema.prisma
sql/
  schema.sql
src/
  app.js
  index.js
  config/
    env.js
    logger.js
    prisma.js
    mongo.js
  controllers/
  routes/
  services/
  repositories/
  models/
  middlewares/
  migration/
    cli.js
  utils/
uploads/
```

## Variables de entorno

```env
PORT=3000
LOG_LEVEL=info
API_BASE_URL=http://localhost:3000
CORS_ORIGIN=*
CORS_METHODS=GET,POST,PUT,PATCH,DELETE,OPTIONS
CORS_CREDENTIALS=false
DATABASE_URL=mysql://root:root@localhost:3306/saludplus
MONGO_URL=mongodb://localhost:27017/saludplus
```

## Instalacion

```bash
npm install
cp .env.example .env
```

## Base de datos MySQL

Opcion A (SQL manual):

```bash
mysql -u root -p saludplus < sql/schema.sql
```

Opcion B (Prisma):

```bash
npx prisma generate
npx prisma db push
```

## Levantar API

```bash
npm run dev
```

Smoke test rapido con axios:

```bash
npm run smoke
```

Con email opcional para validar historial:

```bash
npm run smoke -- --email=ana.torres@mail.com
```

Health:

- `GET /health`

## Endpoints obligatorios

### Medicos (MySQL)

- `GET /api/doctors`
- `GET /api/doctors?specialty=Cardiology`
- `GET /api/doctors/:id`
- `PUT /api/doctors/:id`

Cuando se actualiza nombre o especialidad del medico, se sincroniza en MongoDB.

### Reportes (MySQL)

- `GET /api/reports/revenue`
- `GET /api/reports/revenue?startDate=2024-01-01&endDate=2024-12-31`

Las fechas se validan con `dayjs` en formato estricto `YYYY-MM-DD`.

Retorna:

- `totalRevenue`
- `totalByInsurance`
- `totalByDateRange`

### Historial de paciente (MongoDB)

- `GET /api/patients/:email/history`

## Migracion idempotente

### CLI

```bash
npm run migrate -- --file=uploads/data.xlsx
```

### HTTP con multer

- `POST /api/migration/import`
- `form-data` campo `file`

## Campos esperados en archivo

Mapper con aliases (espanol/ingles):

- `patient_name`
- `patient_email`
- `patient_phone`
- `patient_address`
- `doctor_name`
- `doctor_email`
- `doctor_specialty`
- `insurance_name`
- `coverage_percentage`
- `appointment_id`
- `appointment_date`
- `treatment_code`
- `treatment_description`
- `treatment_cost`
- `amount_paid`

## Idempotencia aplicada

- MySQL (Prisma `upsert`) en:
  - `patients.email`
  - `doctors.email`
  - `insurances.name`
  - `appointments.appointment_id`
- MongoDB: reescritura por `appointmentId` en `patient_histories`
