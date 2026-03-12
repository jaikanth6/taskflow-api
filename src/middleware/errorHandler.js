const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal server error';
    error = new ApiError(statusCode, message);
    error.stack = err.stack;
  }

  const response = {
    status: 'error',
    statusCode: error.statusCode,
    message: error.message,
    ...(error.details && { details: error.details }),
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  };

  if (error.statusCode >= 500) {
    logger.error('Unhandled error:', { message: error.message, stack: error.stack });
  }

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
