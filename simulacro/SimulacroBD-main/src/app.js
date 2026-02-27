const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const { env } = require('./config/env');
const { logger } = require('./config/logger');
const routes = require('./routes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

function parseCsvEnv(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildCorsOptions() {
  const rawOrigin = env.corsOrigin;
  const allowedMethods = parseCsvEnv(env.corsMethods);
  const credentials = env.corsCredentials;

  if (rawOrigin === '*') {
    return {
      origin: true,
      methods: allowedMethods,
      credentials,
    };
  }

  const allowedOrigins = parseCsvEnv(rawOrigin);

  return {
    methods: allowedMethods,
    credentials,
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
  };
}

const corsOptions = buildCorsOptions();
const httpLogger = pinoHttp({
  logger,
});

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(httpLogger);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', routes);

app.use(errorHandler);

module.exports = app;
