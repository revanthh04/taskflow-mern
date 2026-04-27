const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { createError } = require('../utils/errors');
const { invalidateCache } = require('../middleware/cache');

// GET /api/projects/:projectId/tasks
const listTasks = async (req, res, next) => {
  try {
    const { status, priority, assignee, search, page = 1, limit = 100 } = req.query;
    const filter = { project: req.params.projectId, isArchived: false };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignees = assignee;
    if (search) filter.$text = { $search: search };

    const skip = (Math.max(1, parseInt(page)) - 1) * Math.min(100, parseInt(limit));

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignees', 'name avatar email')
        .populate('creator', 'name avatar')
        .sort({ status: 1, position: 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Task.countDocuments(filter),
    ]);

    res.json({ success: true, data: tasks, meta: { total } });
  } catch (err) {
    next(err);
  }
};

// POST /api/projects/:projectId/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, assignees, dueDate, tags, estimatedHours } =
      req.body;

    // Get max position in column
    const lastTask = await Task.findOne({ project: req.params.projectId, status: status || 'todo' })
      .sort({ position: -1 })
      .lean();
    const position = lastTask ? lastTask.position + 1 : 0;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      assignees,
      dueDate,
      tags,
      estimatedHours,
      position,
      project: req.params.projectId,
      workspace: req.body.workspace,
      creator: req.user.id,
    });

    const populated = await task.populate([
      { path: 'assignees', select: 'name avatar email' },
      { path: 'creator', select: 'name avatar' },
    ]);

    // Notify assignees
    if (assignees?.length) {
      const notifications = assignees
        .filter((a) => a.toString() !== req.user.id)
        .map((userId) => ({
          user: userId,
          type: 'task_assigned',
          title: 'You were assigned a task',
          body: title,
          payload: { taskId: task._id },
          link: `/task/${task._id}`,
        }));
      if (notifications.length) await Notification.insertMany(notifications);
    }

    // Emit via socket (populated on the request by socket setup)
    req.io?.to(`project:${req.params.projectId}`).emit('task:created', populated);

    await invalidateCache(`/api/projects/${req.params.projectId}/tasks`);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'name avatar email')
      .populate('creator', 'name avatar email')
      .lean();
    if (!task) return next(createError(404, 'Task not found'));
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('assignees', 'name avatar email')
      .populate('creator', 'name avatar');
    if (!task) return next(createError(404, 'Task not found'));

    req.io?.to(`project:${task.project}`).emit('task:updated', task);
    await invalidateCache(`/api/projects/${task.project}/tasks`);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, { isArchived: true }, { new: true });
    if (!task) return next(createError(404, 'Task not found'));
    req.io?.to(`project:${task.project}`).emit('task:deleted', { id: task._id });
    res.json({ success: true, message: 'Task archived' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:id/move — for Kanban drag-and-drop
const moveTask = async (req, res, next) => {
  try {
    const { status, position } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status, position },
      { new: true }
    ).populate('assignees', 'name avatar email');
    if (!task) return next(createError(404, 'Task not found'));
    req.io?.to(`project:${task.project}`).emit('task:updated', task);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id/comments
const listComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ task: req.params.id })
      .populate('author', 'name avatar email')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ success: true, data: comments });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks/:id/comments
const createComment = async (req, res, next) => {
  try {
    const { body, mentions } = req.body;
    const comment = await Comment.create({
      task: req.params.id,
      author: req.user.id,
      body,
      mentions,
    });
    const populated = await comment.populate('author', 'name avatar email');
    req.io?.to(`task:${req.params.id}`).emit('comment:new', populated);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  listComments,
  createComment,
};
