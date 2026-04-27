const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. 'task.created', 'member.removed'
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resourceType: { type: String, required: true }, // 'task', 'workspace', 'project'
    resourceId: { type: mongoose.Schema.Types.ObjectId },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', index: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ workspace: 1, createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });
// Auto-delete after 1 year
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
