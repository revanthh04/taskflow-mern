const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 5000 },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'review', 'done'],
      default: 'todo',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
      index: true,
    },
    tags: [{ type: String, trim: true, maxlength: 30 }],
    dueDate: { type: Date, default: null },
    estimatedHours: { type: Number, default: 0 },
    actualHours: { type: Number, default: 0 },
    position: { type: Number, default: 0 }, // for ordering within a column
    attachments: [
      {
        name: String,
        url: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Compound indexes for efficient queries
taskSchema.index({ project: 1, status: 1, position: 1 });
taskSchema.index({ project: 1, assignees: 1 });
taskSchema.index({ workspace: 1, dueDate: 1 });
taskSchema.index({ title: 'text', description: 'text', tags: 'text' }); // full-text search

module.exports = mongoose.model('Task', taskSchema);
