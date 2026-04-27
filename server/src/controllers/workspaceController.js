const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { createError } = require('../utils/errors');
const { invalidateCache } = require('../middleware/cache');
const AuditLog = require('../models/AuditLog');

const logAction = (action, actor, resourceType, resourceId, workspace, meta = {}) =>
  AuditLog.create({ action, actor, resourceType, resourceId, workspace, meta }).catch(() => {});

// GET /api/workspaces
const listWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({
      $or: [{ owner: req.user.id }, { 'members.user': req.user.id }],
      isArchived: false,
    })
      .populate('owner', 'name avatar email')
      .lean();
    res.json({ success: true, data: workspaces });
  } catch (err) {
    next(err);
  }
};

// POST /api/workspaces
const createWorkspace = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user.id,
      members: [{ user: req.user.id, role: 'admin' }],
    });
    logAction('workspace.created', req.user.id, 'workspace', workspace._id, workspace._id, { name });
    res.status(201).json({ success: true, data: workspace });
  } catch (err) {
    next(err);
  }
};

// GET /api/workspaces/:id
const getWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id)
      .populate('owner', 'name avatar email')
      .populate('members.user', 'name avatar email role')
      .lean();
    if (!workspace) return next(createError(404, 'Workspace not found'));

    const isMember =
      workspace.owner._id.toString() === req.user.id ||
      workspace.members.some((m) => m.user?._id?.toString() === req.user.id) ||
      req.user.role === 'admin';
    if (!isMember) return next(createError(403, 'Not a member of this workspace'));

    res.json({ success: true, data: workspace });
  } catch (err) {
    next(err);
  }
};

// PUT /api/workspaces/:id
const updateWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return next(createError(404, 'Workspace not found'));
    if (workspace.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(createError(403, 'Only owner can update workspace'));
    }
    const { name, description, logo } = req.body;
    if (name) workspace.name = name;
    if (description !== undefined) workspace.description = description;
    if (logo !== undefined) workspace.logo = logo;
    await workspace.save();
    await invalidateCache(`/api/workspaces/${req.params.id}`);
    res.json({ success: true, data: workspace });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/workspaces/:id
const deleteWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return next(createError(404, 'Workspace not found'));
    if (workspace.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(createError(403, 'Only owner can delete workspace'));
    }
    workspace.isArchived = true;
    await workspace.save();
    res.json({ success: true, message: 'Workspace archived' });
  } catch (err) {
    next(err);
  }
};

// POST /api/workspaces/:id/members
const addMember = async (req, res, next) => {
  try {
    const { email, role = 'member' } = req.body;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return next(createError(404, 'Workspace not found'));

    const invitee = await User.findOne({ email }).lean();
    if (!invitee) return next(createError(404, 'User not found'));

    const already = workspace.members.some((m) => m.user.toString() === invitee._id.toString());
    if (already) return next(createError(409, 'User already a member'));

    workspace.members.push({ user: invitee._id, role });
    await workspace.save();
    logAction('member.added', req.user.id, 'workspace', workspace._id, workspace._id, {
      invitee: invitee._id,
    });
    res.json({ success: true, message: 'Member added' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/workspaces/:id/members/:userId
const removeMember = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return next(createError(404, 'Workspace not found'));
    workspace.members = workspace.members.filter(
      (m) => m.user.toString() !== req.params.userId
    );
    await workspace.save();
    res.json({ success: true, message: 'Member removed' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listWorkspaces,
  createWorkspace,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  addMember,
  removeMember,
};
