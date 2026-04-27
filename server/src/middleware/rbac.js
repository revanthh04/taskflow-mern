const { createError } = require('../utils/errors');

/**
 * Factory: require a minimum role level.
 * Role hierarchy: admin > manager > member
 */
const ROLE_LEVELS = { member: 1, manager: 2, admin: 3 };

const requireRole = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) return next(createError(401, 'Not authenticated'));
    const userLevel = ROLE_LEVELS[req.user.role] || 0;
    const required = Math.min(...roles.map((r) => ROLE_LEVELS[r] || 999));
    if (userLevel < required) {
      return next(createError(403, 'Insufficient permissions'));
    }
    next();
  };
};

/**
 * Require premium plan.
 */
const requirePremium = (req, _res, next) => {
  if (!req.user) return next(createError(401, 'Not authenticated'));
  if (req.user.plan !== 'premium') {
    return next(createError(403, 'This feature requires a premium plan'));
  }
  next();
};

/**
 * Workspace-level membership check.
 * Requires `req.workspace` to be set by earlier middleware.
 */
const requireWorkspaceMember = (req, _res, next) => {
  if (!req.workspace) return next(createError(404, 'Workspace not found'));
  const isMember = req.workspace.members.some(
    (m) => m.user.toString() === req.user.id
  );
  const isOwner = req.workspace.owner.toString() === req.user.id;
  const isAdmin = req.user.role === 'admin';

  if (!isMember && !isOwner && !isAdmin) {
    return next(createError(403, 'Not a workspace member'));
  }
  next();
};

module.exports = { requireRole, requirePremium, requireWorkspaceMember };
