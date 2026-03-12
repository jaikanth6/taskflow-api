const Project = require('./project.model');
const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const { buildPagination, paginatedResponse } = require('../../utils/pagination');

const createProject = async (data, userId) => {
  const project = await Project.create({ ...data, owner: userId });
  return project;
};

const listProjects = async (query, userId) => {
  const { page, limit, skip, sort } = buildPagination(query);

  const filter = {
    $or: [{ owner: userId }, { 'members.user': userId }],
  };

  if (query.status) filter.status = query.status;

  const [data, total] = await Promise.all([
    Project.find(filter).sort(sort).skip(skip).limit(limit).populate('owner', 'name email'),
    Project.countDocuments(filter),
  ]);

  return paginatedResponse(data, total, { page, limit });
};

const getProjectById = async (id, userId) => {
  const project = await Project.findById(id)
    .populate('owner', 'name email')
    .populate('members.user', 'name email');

  if (!project) throw ApiError.notFound('Project not found');
  if (!project.isMember(userId)) throw ApiError.forbidden('Not a member of this project');

  return project;
};

const updateProject = async (id, data, userId) => {
  const project = await Project.findById(id);
  if (!project) throw ApiError.notFound('Project not found');
  if (!project.isOwner(userId)) throw ApiError.forbidden('Only the project owner can update');

  Object.assign(project, data);
  await project.save();
  return project;
};

const deleteProject = async (id, userId) => {
  const project = await Project.findById(id);
  if (!project) throw ApiError.notFound('Project not found');
  if (!project.isOwner(userId)) throw ApiError.forbidden('Only the project owner can delete');

  await project.deleteOne();
};

const addMember = async (projectId, userId, memberData, requesterId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  if (!project.isOwner(requesterId)) throw ApiError.forbidden('Only the owner can add members');

  const user = await User.findById(memberData.userId);
  if (!user) throw ApiError.notFound('User not found');

  if (project.isMember(memberData.userId)) {
    throw ApiError.conflict('User is already a member');
  }

  project.members.push({ user: memberData.userId, role: memberData.role || 'member' });
  await project.save();

  return project.populate('members.user', 'name email');
};

const removeMember = async (projectId, memberUserId, requesterId) => {
  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  if (!project.isOwner(requesterId)) throw ApiError.forbidden('Only the owner can remove members');

  if (project.owner.toString() === memberUserId) {
    throw ApiError.badRequest('Cannot remove the project owner');
  }

  const idx = project.members.findIndex((m) => m.user.toString() === memberUserId);
  if (idx === -1) throw ApiError.notFound('Member not found in project');

  project.members.splice(idx, 1);
  await project.save();

  return project;
};

module.exports = {
  createProject,
  listProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
