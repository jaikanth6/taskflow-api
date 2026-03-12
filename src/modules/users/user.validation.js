const Joi = require('joi');

const updateProfile = Joi.object({
  body: Joi.object({
    name: Joi.string().max(100).trim(),
  }).min(1),
});

module.exports = { updateProfile };
