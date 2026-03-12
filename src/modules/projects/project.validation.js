const Joi = require('joi');

const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/);

const createProject = Joi.object({
  body: Joi.object({
    name: Joi.string().required().max(200).trim(),
    description: Joi.string().max(2000).trim().allow(''),
    status: Joi.string().valid('active', 'archived', 'completed'),
  }),
});

const updateProject = Joi.object({
  params: Joi.object({
    id: objectId.required(),
  }),
  body: Joi.object({
    name: Joi.string().max(200).trim(),
    description: Joi.string().max(2000).trim().allow(''),
    status: Joi.string().valid('active', 'archived', 'completed'),
  }).min(1),
});

const getProject = Joi.object({
  params: Joi.object({
    id: objectId.required(),
  }),
});

const listProjects = Joi.object({
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    status: Joi.string().valid('active', 'archived', 'completed'),
    sortBy: Joi.string().valid('createdAt', 'updatedAt', 'name'),
    sortOrder: Joi.string().valid('asc', 'desc'),
  }),
});

const addMember = Joi.object({
  params: Joi.object({
    id: objectId.required(),
  }),
  body: Joi.object({
    userId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required(),
    role: Joi.string().valid('admin', 'member').default('member'),
  }),
});

const removeMember = Joi.object({
  params: Joi.object({
    id: objectId.required(),
    userId: objectId.required(),
  }),
});

module.exports = { createProject, updateProject, getProject, listProjects, addMember, removeMember };
