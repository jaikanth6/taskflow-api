const projectService = require('./project.service');

const create = async (req, res, next) => {
  try {
    const project = await projectService.createProject(req.body, req.user.id);
    res.status(201).json({ status: 'success', data: { project } });
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await projectService.listProjects(req.query, req.user.id);
    res.json({ status: 'success', ...result });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const project = await projectService.getProjectById(req.params.id, req.user.id);
    res.json({ status: 'success', data: { project } });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const project = await projectService.updateProject(req.params.id, req.body, req.user.id);
    res.json({ status: 'success', data: { project } });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await projectService.deleteProject(req.params.id, req.user.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

const addMember = async (req, res, next) => {
  try {
    const project = await projectService.addMember(
      req.params.id,
      req.user.id,
      req.body,
      req.user.id,
    );
    res.status(201).json({ status: 'success', data: { project } });
  } catch (err) {
    next(err);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const project = await projectService.removeMember(
      req.params.id,
      req.params.userId,
      req.user.id,
    );
    res.json({ status: 'success', data: { project } });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getById, update, remove, addMember, removeMember };
