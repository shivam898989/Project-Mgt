import { useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import Badge from './Badge';
import Avatar from './Avatar';
import { truncateText, formatDate } from '../utils/helpers';

/**
 * Project card for the projects grid
 * Shows title, description, progress, members, and status/priority
 */
export default function ProjectCard({ project }) {
  const navigate = useNavigate();

  const progress = project.progress || 0;
  const members = project.members || [];

  return (
    <div
      className="glass-card"
      style={{ padding: 'var(--space-lg)', cursor: 'pointer' }}
      onClick={() => navigate(`/projects/${project.id}`)}
      id={`project-card-${project.id}`}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '600', flex: 1, marginRight: 'var(--space-sm)' }}>
          {project.title}
        </h3>
        <Badge value={project.priority} type="priority" />
      </div>

      {/* Description */}
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', lineHeight: 1.5 }}>
        {truncateText(project.description, 120) || 'No description'}
      </p>

      {/* Status */}
      <div style={{ marginBottom: 'var(--space-md)' }}>
        <Badge value={project.status} />
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: 'var(--space-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Progress</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Footer: Members + Due date */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="avatar-stack">
          {members.slice(0, 3).map((m) => (
            <Avatar key={m.user?.id || m.id} name={m.user?.name} avatar={m.user?.avatar} size="sm" />
          ))}
          {members.length > 3 && (
            <div className="avatar avatar-sm avatar-count">+{members.length - 3}</div>
          )}
        </div>
        {project.endDate && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <Calendar size={13} />
            {formatDate(project.endDate)}
          </div>
        )}
      </div>
    </div>
  );
}
