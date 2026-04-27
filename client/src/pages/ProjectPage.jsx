import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { projectsAPI } from '../api';
import { useTaskStore } from '../store/taskStore';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const COLUMN_META = {
  todo:        { label: 'To Do',       color: 'hsl(220, 14%, 40%)', emoji: '📋' },
  in_progress: { label: 'In Progress', color: 'hsl(199, 89%, 48%)', emoji: '🔄' },
  review:      { label: 'Review',      color: 'hsl(38, 92%, 50%)',  emoji: '👁' },
  done:        { label: 'Done',        color: 'hsl(142, 71%, 45%)', emoji: '✅' },
};

const PRIORITY_COLOR = {
  low:    'var(--clr-priority-low)',
  medium: 'var(--clr-priority-medium)',
  high:   'var(--clr-priority-high)',
  urgent: 'var(--clr-priority-urgent)',
};

function TaskCard({ task, isDragging }) {
  return (
    <Link to={`/task/${task._id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: 'var(--clr-bg-raised)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 16px',
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.5 : 1,
        boxShadow: isDragging ? 'var(--shadow-lg)' : 'none',
        transition: 'box-shadow var(--transition-fast)',
        marginBottom: 8,
      }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--clr-brand-500)'}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--clr-border)'}
      >
        {/* Priority + Tags */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <div className="priority-dot" style={{ background: PRIORITY_COLOR[task.priority] }} />
          {task.tags?.slice(0, 2).map((tag) => (
            <span key={tag} className="badge badge-neutral" style={{ fontSize: '10px', padding: '1px 6px' }}>{tag}</span>
          ))}
        </div>

        {/* Title */}
        <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--clr-text-primary)', marginBottom: 10, lineHeight: 1.4 }}>
          {task.title}
        </p>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Assignees */}
          <div style={{ display: 'flex' }}>
            {task.assignees?.slice(0, 3).map((a, i) => {
              const name = a.name || '?';
              const bg = `hsl(${name.charCodeAt(0) * 7 % 360}, 60%, 45%)`;
              return (
                <div key={a._id || i} className="avatar avatar-sm" title={name}
                  style={{ background: bg, color: '#fff', marginLeft: i > 0 ? -6 : 0, border: '2px solid var(--clr-bg-raised)' }}>
                  {name[0].toUpperCase()}
                </div>
              );
            })}
          </div>

          {/* Due date */}
          {task.dueDate && (
            <span style={{ fontSize: '11px', color: new Date(task.dueDate) < new Date() ? 'var(--clr-danger)' : 'var(--clr-text-muted)' }}>
              {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function SortableTaskCard({ task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: { task },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
    >
      <TaskCard task={task} isDragging={isDragging} />
    </div>
  );
}

export default function ProjectPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' });
  const [creating, setCreating] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const { setTasks, getTasksByStatus, updateTask, addTask } = useTaskStore();
  const { joinProject, leaveProject, emitTaskMove } = useSocket();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const tasksByStatus = getTasksByStatus(id);

  useEffect(() => {
    Promise.all([projectsAPI.get(id), projectsAPI.listTasks(id)])
      .then(([projRes, tasksRes]) => {
        setProject(projRes.data.data);
        setTasks(id, tasksRes.data.data);
      })
      .catch(() => toast.error('Failed to load project'))
      .finally(() => setLoading(false));
    joinProject(id);
    return () => leaveProject(id);
  }, [id]);

  const handleDragStart = (event) => {
    const { active } = event;
    // find task across all columns
    for (const col of Object.values(tasksByStatus)) {
      const found = col.find((t) => t._id === active.id);
      if (found) { setActiveTask(found); break; }
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over || active.id === over.id) return;

    // Determine target column
    let targetStatus = null;
    for (const [status, tasks] of Object.entries(tasksByStatus)) {
      if (tasks.some((t) => t._id === over.id) || over.id === status) {
        targetStatus = status;
        break;
      }
    }
    if (!targetStatus) targetStatus = over.id; // dropped on column itself

    const task = Object.values(tasksByStatus).flat().find((t) => t._id === active.id);
    if (!task || task.status === targetStatus) return;

    // Optimistic update
    updateTask({ ...task, status: targetStatus });

    try {
      await projectsAPI.listTasks && tasksAPI.move(task._id, { status: targetStatus, position: 0 });
      emitTaskMove({ taskId: task._id, status: targetStatus, position: 0, projectId: id });
    } catch (err) {
      // Revert
      updateTask(task);
      toast.error('Failed to move task');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await projectsAPI.createTask(id, { ...newTask, workspace: project?.workspace });
      addTask(data.data);
      toast.success('Task created!');
      setShowCreate(false);
      setNewTask({ title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div style={{ padding: 40, display: 'flex', gap: 16 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ flex: 1, height: 500 }} />)}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '24px 32px 0', borderBottom: '1px solid var(--clr-border)', background: 'var(--clr-bg-card)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: project?.color || '#6366f1', boxShadow: `0 0 8px ${project?.color || '#6366f1'}` }} />
            <h1 style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>{project?.name}</h1>
            <span className={`badge ${project?.status === 'active' ? 'badge-success' : 'badge-neutral'}`}>{project?.status}</span>
          </div>
          <button id="create-task-btn" onClick={() => setShowCreate(true)} className="btn btn-primary btn-sm">+ Task</button>
        </div>
      </div>

      {/* Kanban board */}
      <div style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden', padding: '24px 32px' }}>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div style={{ display: 'flex', gap: 16, height: '100%', minWidth: 'max-content' }}>
            {Object.entries(COLUMN_META).map(([status, meta]) => {
              const tasks = tasksByStatus[status] || [];
              return (
                <div
                  key={status}
                  id={`column-${status}`}
                  style={{
                    width: 290, flexShrink: 0, display: 'flex', flexDirection: 'column',
                    background: 'var(--clr-bg-card)', borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--clr-border)', overflow: 'hidden',
                  }}
                >
                  {/* Column header */}
                  <div style={{
                    padding: '14px 16px', borderBottom: '1px solid var(--clr-border)',
                    display: 'flex', alignItems: 'center', gap: 8,
                    borderTop: `3px solid ${meta.color}`,
                  }}>
                    <span>{meta.emoji}</span>
                    <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{meta.label}</span>
                    <span className="badge badge-neutral" style={{ marginLeft: 'auto', fontSize: '11px' }}>{tasks.length}</span>
                  </div>

                  {/* Tasks */}
                  <div style={{ flex: 1, overflowY: 'auto', padding: '12px 12px' }}>
                    <SortableContext id={status} items={tasks.map((t) => t._id)} strategy={verticalListSortingStrategy}>
                      {tasks.map((task) => (
                        <SortableTaskCard key={task._id} task={task} />
                      ))}
                    </SortableContext>
                    {tasks.length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--clr-text-muted)', fontSize: 'var(--text-xs)', padding: '24px 0' }}>
                        No tasks
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <DragOverlay>
            {activeTask && <TaskCard task={activeTask} isDragging />}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Create Task Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'hsl(224, 20%, 3% / 0.7)', backdropFilter: 'blur(8px)', padding: 24 }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card" style={{ width: '100%', maxWidth: 520, padding: 40 }}>
            <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 24 }}>New Task</h2>
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-title">Title</label>
                <input id="task-title" className="form-input" value={newTask.title} onChange={(e) => setNewTask((t) => ({ ...t, title: e.target.value }))} placeholder="What needs to be done?" required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="task-desc">Description</label>
                <textarea id="task-desc" className="form-input" value={newTask.description} onChange={(e) => setNewTask((t) => ({ ...t, description: e.target.value }))} style={{ minHeight: 80 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="task-priority">Priority</label>
                  <select id="task-priority" className="form-input" value={newTask.priority} onChange={(e) => setNewTask((t) => ({ ...t, priority: e.target.value }))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="task-status">Column</label>
                  <select id="task-status" className="form-input" value={newTask.status} onChange={(e) => setNewTask((t) => ({ ...t, status: e.target.value }))}>
                    {Object.entries(COLUMN_META).map(([v, m]) => <option key={v} value={v}>{m.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="task-due">Due Date</label>
                <input id="task-due" type="datetime-local" className="form-input" value={newTask.dueDate} onChange={(e) => setNewTask((t) => ({ ...t, dueDate: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating} id="task-create-submit">
                  {creating ? <span className="spinner" /> : 'Create Task →'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
