const { env } = require('../config/env');
const { logger } = require('../config/logger');
const { createHttpClient } = require('../utils/httpClient');

function getArgValue(flag) {
  const key = `${flag}=`;
  const match = process.argv.find((arg) => arg.startsWith(key));
  return match ? match.slice(key.length) : '';
}

function logResult(label, result) {
  if (result.ok) {
    logger.info({ label, status: result.status }, 'Smoke check passed');
    return;
  }

  logger.error(
    {
      label,
      status: result.status || 'ERR',
      message: result.message,
    },
    'Smoke check failed'
  );
}

async function requestSafe(client, config) {
  try {
    const response = await client.request(config);
    return {
      ok: true,
      status: response.status,
    };
  } catch (error) {
    return {
      ok: false,
      status: error.response ? error.response.status : null,
      message: error.response ? JSON.stringify(error.response.data) : error.message,
    };
  }
}

async function main() {
  const baseURL = env.apiBaseUrl;
  const email = getArgValue('--email');

  const client = createHttpClient(baseURL);

  const checks = [
    {
      label: 'GET /health',
      config: { method: 'get', url: '/health' },
    },
    {
      label: 'GET /api/doctors',
      config: { method: 'get', url: '/api/doctors' },
    },
    {
      label: 'GET /api/reports/revenue',
      config: { method: 'get', url: '/api/reports/revenue' },
    },
  ];

  if (email) {
    checks.push({
      label: `GET /api/patients/${email}/history`,
      config: {
        method: 'get',
        url: `/api/patients/${encodeURIComponent(email)}/history`,
      },
    });
  }

  logger.info({ baseURL }, 'Running smoke tests');

  for (const check of checks) {
    const result = await requestSafe(client, check.config);
    logResult(check.label, result);
  }
}

main().catch((error) => {
  logger.error({ err: error }, 'Smoke script failed');
  process.exitCode = 1;
});
