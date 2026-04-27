const { validationResult } = require('express-validator');
const { createError } = require('./errors');

const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    return next(createError(422, message));
  }
  next();
};

module.exports = { validate };
