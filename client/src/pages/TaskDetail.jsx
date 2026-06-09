import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Trash2, Calendar, User } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/Badge';
import Avatar from '../components/Avatar';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, timeAgo, isOverdue } from '../utils/helpers';
import { STATUS_OPTIONS } from '../utils/constants';

export default function TaskDetail() {
  const { projectId, taskId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchTask = async () => {
    try {
      const { data } = await api.get(`/projects/${projectId}/tasks/${taskId}`);
      setTask(data.data.task);
      setComments(data.data.task.comments || []);
    } catch {
      addToast('Task not found', 'error');
      navigate(`/projects/${projectId}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [projectId, taskId]);

  const handleStatusChange = async (newStatus) => {
    try {
      await api.patch(`/projects/${projectId}/tasks/${taskId}/status`, { status: newStatus });
      setTask((prev) => ({ ...prev, status: newStatus }));
      addToast(`Status updated to ${newStatus.replace(/_/g, ' ')}`, 'success');
    } catch {
      addToast('Failed to update status', 'error');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/tasks/${taskId}/comments`, { content: newComment });
      setComments((prev) => [...prev, data.data.comment]);
      setNewComment('');
      addToast('Comment added', 'success');
    } catch {
      addToast('Failed to add comment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/tasks/${taskId}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      addToast('Comment deleted', 'success');
    } catch {
      addToast('Failed to delete comment', 'error');
    }
  };

  const handleDeleteTask = async () => {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    try {
      await api.delete(`/projects/${projectId}/tasks/${taskId}`);
      addToast('Task deleted', 'success');
      navigate(`/projects/${projectId}`);
    } catch {
      addToast('Failed to delete task', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="task-detail animate-fade-in">
      {/* Back button */}
      <button className="btn btn-ghost" onClick={() => navigate(`/projects/${projectId}`)} style={{ marginBottom: 'var(--space-md)' }}>
        <ArrowLeft size={18} /> Back to Project
      </button>

      {/* Header */}
      <div className="task-detail-header">
        <h1 className="task-detail-title">{task?.title}</h1>
        <button className="btn btn-danger btn-sm" onClick={handleDeleteTask}>
          <Trash2 size={16} /> Delete
        </button>
      </div>

      {/* Meta info row */}
      <div className="task-detail-meta">
        <div className="task-meta-item">
          <span className="task-meta-label">Status</span>
          <div className="task-meta-value">
            <select
              className="select-field"
              value={task?.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              style={{ width: '160px', padding: '8px 12px', fontSize: '0.85rem' }}
              id="task-status-select"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="task-meta-item">
          <span className="task-meta-label">Priority</span>
          <div className="task-meta-value">
            <Badge value={task?.priority} type="priority" />
          </div>
        </div>

        <div className="task-meta-item">
          <span className="task-meta-label">Assignee</span>
          <div className="task-meta-value">
            {task?.assignee ? (
              <>
                <Avatar name={task.assignee.name} avatar={task.assignee.avatar} size="sm" />
                <span>{task.assignee.name}</span>
              </>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
            )}
          </div>
        </div>

        <div className="task-meta-item">
          <span className="task-meta-label">Due Date</span>
          <div className="task-meta-value">
            <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
            <span className={task?.dueDate && isOverdue(task.dueDate) && task?.status !== 'done' ? 'task-overdue' : ''}>
              {task?.dueDate ? formatDate(task.dueDate) : 'No due date'}
            </span>
          </div>
        </div>

        <div className="task-meta-item">
          <span className="task-meta-label">Created By</span>
          <div className="task-meta-value">
            {task?.creator ? (
              <>
                <Avatar name={task.creator.name} avatar={task.creator.avatar} size="sm" />
                <span>{task.creator.name}</span>
              </>
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Unknown</span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {task?.description && (
        <div className="glass-card no-hover task-description">
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: 'var(--space-sm)', color: 'var(--text-primary)' }}>
            Description
          </h3>
          {task.description}
        </div>
      )}

      {/* Comments Section */}
      <div className="comments-section">
        <h3>💬 Comments ({comments.length})</h3>

        {/* Comment list */}
        <div className="glass-card no-hover" style={{ padding: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
          {comments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No comments yet. Be the first to share your thoughts!
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="comment-item">
                <Avatar name={comment.user?.name} avatar={comment.user?.avatar} size="sm" />
                <div className="comment-content">
                  <div className="comment-header">
                    <span className="comment-author">{comment.user?.name}</span>
                    <span className="comment-time">{timeAgo(comment.createdAt)}</span>
                  </div>
                  <div className="comment-text">{comment.content}</div>
                </div>
                {/* Delete button — only for your own comments or admin */}
                {(comment.userId === user?.id || user?.role === 'admin') && (
                  <button
                    className="btn btn-ghost btn-icon"
                    style={{ opacity: 0.5 }}
                    onClick={() => handleDeleteComment(comment.id)}
                    title="Delete comment"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))
          )}

          {/* Add comment input */}
          <form className="comment-input-row" onSubmit={handleAddComment} style={{ marginTop: 'var(--space-md)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--glass-border)' }}>
            <input
              className="input-field"
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              id="comment-input"
            />
            <button type="submit" className="btn btn-primary" disabled={submitting || !newComment.trim()} id="submit-comment">
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
