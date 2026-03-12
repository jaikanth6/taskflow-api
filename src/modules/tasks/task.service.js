const Task = require('./task.model');
const Project = require('../projects/project.model');
const ApiError = require('../../utils/ApiError');
const { buildPagination, paginatedResponse } = require('../../utils/pagination');

const createTask = async (data, userId) => {
  const project = await Project.findById(data.project);
  if (!project) throw ApiError.notFound('Project not found');
  if (!project.isMember(userId)) throw ApiError.forbidden('Not a member of this project');

  const task = await Task.create({ ...data, createdBy: userId });
  return task.populate([
    { path: 'assignee', select: 'name email' },
    { path: 'createdBy', select: 'name email' },
  ]);
};

const listTasks = async (query, userId) => {
  const { page, limit, skip, sort } = buildPagination(query);

  // User can only see tasks in projects they belong to
  const userProjects = await Project.find({
    $or: [{ owner: userId }, { 'members.user': userId }],
  }).select('_id');

  const projectIds = userProjects.map((p) => p._id);

  const filter = { project: { $in: projectIds } };
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.project) filter.project = query.project;
  if (query.assignee) filter.assignee = query.assignee;

  const [data, total] = await Promise.all([
    Task.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name'),
    Task.countDocuments(filter),
  ]);

  return paginatedResponse(data, total, { page, limit });
};

const getTaskById = async (id, userId) => {
  const task = await Task.findById(id)
    .populate('assignee', 'name email')
    .populate('createdBy', 'name email')
    .populate('project', 'name');

  if (!task) throw ApiError.notFound('Task not found');

  const project = await Project.findById(task.project._id || task.project);
  if (!project || !project.isMember(userId)) {
    throw ApiError.forbidden('Not a member of this project');
  }

  return task;
};

const updateTask = async (id, data, userId) => {
  const task = await Task.findById(id);
  if (!task) throw ApiError.notFound('Task not found');

  const project = await Project.findById(task.project);
  if (!project || !project.isMember(userId)) {
    throw ApiError.forbidden('Not a member of this project');
  }

  Object.assign(task, data);
  await task.save();

  return task.populate([
    { path: 'assignee', select: 'name email' },
    { path: 'createdBy', select: 'name email' },
    { path: 'project', select: 'name' },
  ]);
};

const deleteTask = async (id, userId) => {
  const task = await Task.findById(id);
  if (!task) throw ApiError.notFound('Task not found');

  const project = await Project.findById(task.project);
  if (!project) throw ApiError.notFound('Project not found');

  // Only owner or task creator can delete
  if (!project.isOwner(userId) && task.createdBy.toString() !== userId.toString()) {
    throw ApiError.forbidden('Only the project owner or task creator can delete');
  }

  await task.deleteOne();
};

module.exports = { createTask, listTasks, getTaskById, updateTask, deleteTask };
