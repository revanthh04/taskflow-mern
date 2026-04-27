const Task = require('../models/Task');
const User = require('../models/User');
const Project = require('../models/Project');
const Workspace = require('../models/Workspace');
const AuditLog = require('../models/AuditLog');
const { getRedisClient } = require('../config/redis');

const CACHE_TTL = 300; // 5 minutes

// GET /api/analytics — admin
const getAnalytics = async (req, res, next) => {
  try {
    const redis = getRedisClient();
    const cacheKey = 'analytics:global';

    // Try cache first
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return res.json({ success: true, data: JSON.parse(cached), cached: true });
    } catch (_) {}

    const [
      totalUsers,
      premiumUsers,
      totalWorkspaces,
      totalProjects,
      totalTasks,
      tasksByStatus,
      tasksByPriority,
      recentActivity,
      tasksPerDay,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ plan: 'premium' }),
      Workspace.countDocuments({ isArchived: false }),
      Project.countDocuments({ isArchived: false }),
      Task.countDocuments({ isArchived: false }),
      Task.aggregate([
        { $match: { isArchived: false } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { isArchived: false } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).populate('actor', 'name avatar').lean(),
      Task.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const data = {
      totalUsers,
      premiumUsers,
      totalWorkspaces,
      totalProjects,
      totalTasks,
      tasksByStatus,
      tasksByPriority,
      recentActivity,
      tasksPerDay,
    };

    try {
      await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(data));
    } catch (_) {}

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/analytics/workspace/:workspaceId
const getWorkspaceAnalytics = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;

    const [tasksByStatus, tasksByPriority, memberActivity] = await Promise.all([
      Task.aggregate([
        { $match: { workspace: require('mongoose').Types.ObjectId.createFromHexString(workspaceId), isArchived: false } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { workspace: require('mongoose').Types.ObjectId.createFromHexString(workspaceId), isArchived: false } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      AuditLog.aggregate([
        { $match: { workspace: require('mongoose').Types.ObjectId.createFromHexString(workspaceId) } },
        { $group: { _id: '$actor', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.json({ success: true, data: { tasksByStatus, tasksByPriority, memberActivity } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAnalytics, getWorkspaceAnalytics };
