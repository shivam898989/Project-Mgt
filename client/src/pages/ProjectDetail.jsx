import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, UserPlus, Settings } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import KanbanBoard from '../components/KanbanBoard';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import Avatar from '../components/Avatar';
import LoadingSpinner from '../components/LoadingSpinner';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/constants';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [creating, setCreating] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assigneeId: '' });

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.data.project);
    } catch {
      addToast('Project not found', 'error');
      navigate('/projects');
    }
  };

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(`/projects/${id}/tasks`);
      setTasks(data.data.tasks);
    } catch {
      addToast('Failed to load tasks', 'error');
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      await Promise.all([fetchProject(), fetchTasks()]);
      setLoading(false);
    };
    loadAll();
  }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post(`/projects/${id}/tasks`, {
        ...taskForm,
        assigneeId: taskForm.assigneeId || undefined,
      });
      addToast('Task created! ✅', 'success');
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assigneeId: '' });
      fetchTasks();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create task', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!confirm('Are you sure you want to delete this project? This cannot be undone.')) return;
    try {
      await api.delete(`/projects/${id}`);
      addToast('Project deleted', 'success');
      navigate('/projects');
    } catch {
      addToast('Failed to delete project', 'error');
    }
  };

  const handleAddMember = async (userId) => {
    try {
      await api.post(`/projects/${id}/members`, { userId, role: 'editor' });
      addToast('Member added!', 'success');
      setShowMemberModal(false);
      fetchProject();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add member', 'error');
    }
  };

  const openMemberModal = async () => {
    try {
      const { data } = await api.get('/users');
      setAllUsers(data.data.users);
    } catch { /* user might not be admin */ }
    setShowMemberModal(true);
  };

  const handleTaskClick = (task) => {
    navigate(`/projects/${id}/tasks/${task.id}`);
  };

  const isOwner = project?.ownerId === user?.id || user?.role === 'admin';
  const members = project?.members || [];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      {/* Back button + Header */}
      <button className="btn btn-ghost" onClick={() => navigate('/projects')} style={{ marginBottom: 'var(--space-md)' }}>
        <ArrowLeft size={18} /> Back to Projects
      </button>

      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
          <h1>{project?.title}</h1>
          <Badge value={project?.status} />
          <Badge value={project?.priority} type="priority" />
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button className="btn btn-secondary" onClick={() => setShowTaskModal(true)} id="add-task-btn">
            <Plus size={18} /> Add Task
          </button>
          {isOwner && (
            <button className="btn btn-danger" onClick={handleDeleteProject} id="delete-project-btn">
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Description */}
      {project?.description && (
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)', lineHeight: 1.6, fontSize: '0.95rem' }}>
          {project.description}
        </p>
      )}

      {/* Members Section */}
      <div className="glass-card no-hover" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600' }}>Team Members ({members.length})</h3>
          {isOwner && (
            <button className="btn btn-ghost btn-sm" onClick={openMemberModal}>
              <UserPlus size={16} /> Add Member
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
          {members.map((m) => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: '6px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-full)' }}>
              <Avatar name={m.user?.name} avatar={m.user?.avatar} size="sm" />
              <span style={{ fontSize: '0.85rem' }}>{m.user?.name}</span>
              <Badge value={m.role} />
            </div>
          ))}
        </div>
      </div>

      {/* Kanban Board */}
      <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: 'var(--space-lg)' }}>📋 Task Board</h3>
      <KanbanBoard tasks={tasks} projectId={id} onTaskClick={handleTaskClick} onTaskUpdate={fetchTasks} />

      {/* Create Task Modal */}
      <Modal isOpen={showTaskModal} onClose={() => setShowTaskModal(false)} title="Create New Task"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreateTask} disabled={creating || !taskForm.title}>
              {creating ? 'Creating...' : 'Create Task'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreateTask}>
          <div className="form-group">
            <label className="form-label">Task Title *</label>
            <input className="input-field" placeholder="E.g., Build login page" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="textarea-field" placeholder="Describe the task..." value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="select-field" value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                {PRIORITY_OPTIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input type="date" className="input-field" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Assign To</label>
            <select className="select-field" value={taskForm.assigneeId} onChange={(e) => setTaskForm({ ...taskForm, assigneeId: e.target.value })}>
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m.user?.id} value={m.user?.id}>{m.user?.name}</option>)}
            </select>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal isOpen={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add Team Member">
        {allUsers.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {allUsers
              .filter((u) => !members.some((m) => m.user?.id === u.id))
              .map((u) => (
                <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-sm) var(--space-md)', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <Avatar name={u.name} size="sm" />
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{u.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </div>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => handleAddMember(u.id)}>Add</button>
                </div>
              ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
            Only admins can see the full user list. Share the project ID with your team.
          </p>
        )}
      </Modal>
    </div>
  );
}
