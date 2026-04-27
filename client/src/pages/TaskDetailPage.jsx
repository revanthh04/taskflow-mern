import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { tasksAPI } from '../api';
import { useSocket } from '../hooks/useSocket';
import { useAuthStore } from '../store/authStore';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';

const PRIORITY_COLOR = {
  low: 'var(--clr-priority-low)',
  medium: 'var(--clr-priority-medium)',
  high: 'var(--clr-priority-high)',
  urgent: 'var(--clr-priority-urgent)',
};
const STATUS_META = {
  todo:        { label: 'To Do',       badge: 'badge-neutral' },
  in_progress: { label: 'In Progress', badge: 'badge-info' },
  review:      { label: 'Review',      badge: 'badge-warning' },
  done:        { label: 'Done',        badge: 'badge-success' },
};

export default function TaskDetailPage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [typing, setTyping] = useState(null);
  const { joinTask, leaveTask, startTyping, stopTyping } = useSocket();
  const typingTimer = useRef(null);
  const commentsRef = useRef(null);

  useEffect(() => {
    Promise.all([tasksAPI.get(id), tasksAPI.listComments(id)])
      .then(([taskRes, commRes]) => {
        setTask(taskRes.data.data);
        setComments(commRes.data.data);
      })
      .catch(() => toast.error('Failed to load task'))
      .finally(() => setLoading(false));
    joinTask(id);
    return () => leaveTask(id);
  }, [id]);

  const handleCommentChange = (e) => {
    setComment(e.target.value);
    startTyping(id);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => stopTyping(id), 1500);
  };

  const postComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPosting(true);
    try {
      const { data } = await tasksAPI.createComment(id, { body: comment });
      setComments((c) => [...c, data.data]);
      setComment('');
      setTimeout(() => commentsRef.current?.scrollTo({ top: 9999, behavior: 'smooth' }), 100);
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setPosting(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      const { data } = await tasksAPI.update(id, { status });
      setTask((t) => ({ ...t, status: data.data.status }));
      toast.success('Status updated');
    } catch { toast.error('Failed'); }
  };

  if (loading) return (
    <div style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48 }} />)}
    </div>
  );

  if (!task) return <div style={{ padding: 40, color: 'var(--clr-text-muted)', textAlign: 'center' }}>Task not found.</div>;

  const sm = STATUS_META[task.status] || STATUS_META.todo;

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Main */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24 }}>
            <div className="priority-dot" style={{ background: PRIORITY_COLOR[task.priority], marginTop: 8, flexShrink: 0 }} />
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, flex: 1 }}>{task.title}</h1>
          </div>

          {/* Meta chips */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32 }}>
            <span className={`badge ${sm.badge}`}>{sm.label}</span>
            <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
              {task.priority} priority
            </span>
            {task.dueDate && (
              <span className={`badge ${new Date(task.dueDate) < new Date() ? 'badge-danger' : 'badge-neutral'}`}>
                Due {format(new Date(task.dueDate), 'MMM d, yyyy')}
              </span>
            )}
            {task.tags?.map((tag) => (
              <span key={tag} className="badge badge-brand">{tag}</span>
            ))}
          </div>

          {/* Change status */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
            {Object.entries(STATUS_META).map(([s, m]) => (
              <button
                key={s}
                onClick={() => updateStatus(s)}
                className={`btn btn-sm ${task.status === s ? 'btn-primary' : 'btn-secondary'}`}
                id={`status-${s}`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Description */}
          {task.description && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 12, color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Description</h3>
              <p style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{task.description}</p>
            </div>
          )}

          {/* Assignees */}
          {task.assignees?.length > 0 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 16, color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Assignees</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {task.assignees.map((a) => {
                  const bg = `hsl(${a.name?.charCodeAt(0) * 7 % 360}, 60%, 45%)`;
                  return (
                    <div key={a._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="avatar avatar-sm" style={{ background: bg, color: '#fff' }}>{a.name?.[0]?.toUpperCase()}</div>
                      <div>
                        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{a.name}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)' }}>{a.email}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Comments sidebar */}
      <div style={{ width: 380, borderLeft: '1px solid var(--clr-border)', display: 'flex', flexDirection: 'column', background: 'var(--clr-bg-card)', flexShrink: 0 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--clr-border)' }}>
          <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
            Comments <span className="badge badge-neutral" style={{ marginLeft: 8 }}>{comments.length}</span>
          </h2>
        </div>

        <div ref={commentsRef} style={{ flex: 1, overflowY: 'auto', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {comments.map((c) => {
            const bg = `hsl(${c.author?.name?.charCodeAt(0) * 7 % 360}, 60%, 45%)`;
            const isMe = c.author?._id === user?.id || c.author?._id === user?._id;
            return (
              <div key={c._id} style={{ display: 'flex', gap: 10 }}>
                <div className="avatar avatar-sm" style={{ background: bg, color: '#fff', flexShrink: 0 }}>
                  {c.author?.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{c.author?.name}</span>
                    {isMe && <span className="badge badge-brand" style={{ fontSize: '9px' }}>You</span>}
                    <span style={{ fontSize: '11px', color: 'var(--clr-text-muted)', marginLeft: 'auto' }}>
                      {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <div style={{
                    background: 'var(--clr-bg-raised)', borderRadius: 'var(--radius-md)',
                    padding: '10px 14px', fontSize: 'var(--text-sm)', lineHeight: 1.6, whiteSpace: 'pre-wrap',
                  }}>
                    {c.body}
                  </div>
                </div>
              </div>
            );
          })}
          {comments.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--clr-text-muted)', padding: '40px 0' }}>No comments yet</div>
          )}
        </div>

        {/* Typing indicator */}
        {typing && (
          <div style={{ padding: '0 24px 8px', fontSize: 'var(--text-xs)', color: 'var(--clr-text-muted)', fontStyle: 'italic' }}>
            {typing} is typing…
          </div>
        )}

        {/* Comment input */}
        <form onSubmit={postComment} style={{ padding: '16px 24px', borderTop: '1px solid var(--clr-border)' }}>
          <textarea
            id="comment-input"
            className="form-input"
            placeholder="Add a comment…"
            value={comment}
            onChange={handleCommentChange}
            style={{ minHeight: 72, resize: 'none', marginBottom: 10 }}
          />
          <button type="submit" className="btn btn-primary btn-sm w-full" style={{ justifyContent: 'center' }} disabled={posting || !comment.trim()} id="comment-submit">
            {posting ? <span className="spinner" /> : 'Post Comment'}
          </button>
        </form>
      </div>
    </div>
  );
}
