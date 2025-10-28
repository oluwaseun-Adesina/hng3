// src/middleware/errorHandler.js
import { ExternalApiError } from '../services/countryService.js';

const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err instanceof ExternalApiError) {
    return res.status(err.statusCode).json({
      error: 'External data source unavailable',
      details: `Could not fetch data from ${err.service}`,
    });
  }

  if (err.name === 'SequelizeValidationError') {
    const details = {};
    err.errors.forEach((e) => {
      details[e.path] = e.message;
    });
    return res.status(400).json({ error: 'Validation failed', details });
  }

  return res.status(500).json({ error: 'Internal server error' });
};

export default errorHandler;