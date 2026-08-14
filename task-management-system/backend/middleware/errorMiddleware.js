const { errorResponse } = require('../utils/responseUtils');
const env = require('../config/env');

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode ? res.statusCode : 500;
  
  if (env.nodeEnv !== 'production') {
    console.error(err.stack);
  }

  errorResponse(res, statusCode, err.message || 'Internal Server Error');
};

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

module.exports = { errorHandler, notFound };
