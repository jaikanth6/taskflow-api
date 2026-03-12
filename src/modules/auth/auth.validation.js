const Joi = require('joi');

const register = Joi.object({
  body: Joi.object({
    name: Joi.string().required().max(100).trim(),
    email: Joi.string().required().email().lowercase().trim(),
    password: Joi.string().required().min(8).max(128),
  }),
});

const login = Joi.object({
  body: Joi.object({
    email: Joi.string().required().email().lowercase().trim(),
    password: Joi.string().required(),
  }),
});

const refresh = Joi.object({
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
});

module.exports = { register, login, refresh };
