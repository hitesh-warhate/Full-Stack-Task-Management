const { errorResponse } = require('../utils/responseUtils');

const validate = (schema) => (req, res, next) => {
  try {
    // If using a library like Joi or Zod, schema.parse(req.body) goes here.
    // Since we're doing manual validation in our validators, we can just call it.
    schema(req.body);
    next();
  } catch (err) {
    return errorResponse(res, 400, err.message);
  }
};

module.exports = { validate };
