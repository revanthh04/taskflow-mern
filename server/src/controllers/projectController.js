const Project = require('../models/Project');
const Workspace = require('../models/Workspace');
const { createError } = require('../utils/errors');

const isMember = (workspace, userId) =>
  workspace.owner.toString() === userId ||
  workspace.members.some((m) => m.user.toString() === userId);

// GET /api/workspaces/:workspaceId/projects
const listProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      workspace: req.params.workspaceId,
      isArchived: false,
    })
      .populate('owner', 'name avatar')
      .populate('members', 'name avatar email')
      .lean();
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
};

// POST /api/workspaces/:workspaceId/projects
const createProject = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.workspaceId).lean();
    if (!workspace) return next(createError(404, 'Workspace not found'));
    if (!isMember(workspace, req.user.id) && req.user.role !== 'admin') {
      return next(createError(403, 'Not a workspace member'));
    }
    const { name, description, color, dueDate } = req.body;
    const project = await Project.create({
      name,
      description,
      color,
      dueDate,
      workspace: workspace._id,
      owner: req.user.id,
      members: [req.user.id],
    });
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// GET /api/projects/:id
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name avatar email')
      .populate('members', 'name avatar email')
      .lean();
    if (!project) return next(createError(404, 'Project not found'));
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!project) return next(createError(404, 'Project not found'));
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    await Project.findByIdAndUpdate(req.params.id, { isArchived: true });
    res.json({ success: true, message: 'Project archived' });
  } catch (err) {
    next(err);
  }
};

module.exports = { listProjects, createProject, getProject, updateProject, deleteProject };
