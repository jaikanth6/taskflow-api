const Joi = require('joi');

const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/);

const createTask = Joi.object({
  body: Joi.object({
    title: Joi.string().required().max(300).trim(),
    description: Joi.string().max(5000).trim().allow(''),
    status: Joi.string().valid('todo', 'in_progress', 'in_review', 'done'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    project: objectId.required(),
    assignee: objectId.allow(null),
    dueDate: Joi.date().iso().allow(null),
    tags: Joi.array().items(Joi.string().max(50)).max(10),
  }),
});

const updateTask = Joi.object({
  params: Joi.object({
    id: objectId.required(),
  }),
  body: Joi.object({
    title: Joi.string().max(300).trim(),
    description: Joi.string().max(5000).trim().allow(''),
    status: Joi.string().valid('todo', 'in_progress', 'in_review', 'done'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    assignee: objectId.allow(null),
    dueDate: Joi.date().iso().allow(null),
    tags: Joi.array().items(Joi.string().max(50)).max(10),
  }).min(1),
});

const getTask = Joi.object({
  params: Joi.object({
    id: objectId.required(),
  }),
});

const listTasks = Joi.object({
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    status: Joi.string().valid('todo', 'in_progress', 'in_review', 'done'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    project: objectId,
    assignee: objectId,
    sortBy: Joi.string().valid('createdAt', 'updatedAt', 'dueDate', 'priority'),
    sortOrder: Joi.string().valid('asc', 'desc'),
  }),
});

module.exports = { createTask, updateTask, getTask, listTasks };
