const { logger } = require('../config/logger');

function errorHandler(err, req, res, _next) {
  const log = req.log || logger;

  log.error(
    {
      err,
      path: req.originalUrl,
      method: req.method,
    },
    'Request failed'
  );

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: err.message });
  }

  if (err && err.name === 'ZodError' && Array.isArray(err.issues)) {
    return res.status(400).json({
      error: 'Validation error',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Unique constraint violation' });
  }

  if (err.code === 'P2003') {
    return res.status(400).json({ error: 'Invalid reference (foreign key)' });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found' });
  }

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: message,
  });
}

module.exports = {
  errorHandler,
};
