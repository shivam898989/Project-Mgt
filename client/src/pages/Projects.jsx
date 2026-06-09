import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProjectCard from '../components/ProjectCard';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { PRIORITY_OPTIONS, PROJECT_STATUS_OPTIONS } from '../utils/constants';

export default function Projects() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', startDate: '', endDate: '' });

  const fetchProjects = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/projects', { params });
      setProjects(data.data.projects);
    } catch (err) {
      addToast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [search, statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/projects', form);
      addToast('Project created! 🎉', 'success');
      setShowCreateModal(false);
      setForm({ title: '', description: '', priority: 'medium', startDate: '', endDate: '' });
      fetchProjects();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create project', 'error');
    } finally {
      setCreating(false);
    }
  };

  const canCreate = ['admin', 'manager'].includes(user?.role);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Projects</h1>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)} id="create-project-btn">
            <Plus size={18} /> New Project
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input className="input-field" placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} id="project-search" />
        </div>
        <select className="select-field" style={{ width: '180px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} id="status-filter">
          <option value="">All Statuses</option>
          {PROJECT_STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {/* Projects grid */}
      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects found</h3>
          <p>{canCreate ? 'Create your first project to get started!' : 'Ask a manager to add you to a project.'}</p>
          {canCreate && (
            <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
              <Plus size={18} /> Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Project"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={creating || !form.title}>
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Project Title *</label>
            <input className="input-field" placeholder="E.g., Website Redesign" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required id="project-title-input" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="textarea-field" placeholder="What's this project about?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} id="project-desc-input" />
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="select-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {PRIORITY_OPTIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" className="input-field" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" className="input-field" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
