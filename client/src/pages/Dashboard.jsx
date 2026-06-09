import { useState, useEffect } from 'react';
import { FolderKanban, CheckSquare, AlertTriangle, ListTodo } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import { timeAgo, formatDate, isOverdue } from '../utils/helpers';
import { STATUS_LABELS } from '../utils/constants';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/activity'),
        ]);
        setStats(statsRes.data.data.stats);
        setActivities(activityRes.data.data.activities);

        // Also fetch tasks assigned to user across all projects
        const projectsRes = await api.get('/projects');
        const projects = projectsRes.data.data.projects;
        const allTasks = [];
        for (const project of projects.slice(0, 5)) {
          try {
            const tasksRes = await api.get(`/projects/${project.id}/tasks?assigneeId=${user.id}`);
            const tasks = tasksRes.data.data.tasks.map(t => ({ ...t, projectTitle: project.title, projectId: project.id }));
            allTasks.push(...tasks);
          } catch { /* skip */ }
        }
        setMyTasks(allTasks.filter(t => t.status !== 'done').slice(0, 10));
      } catch (err) {
        console.error('Dashboard fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user.id]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      {/* Welcome */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            Welcome back, {user.name}! Here's what's happening.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <StatCard icon={<FolderKanban size={24} />} label="Total Projects" value={stats?.totalProjects || 0} color="var(--accent-primary)" />
        <StatCard icon={<ListTodo size={24} />} label="Total Tasks" value={stats?.totalTasks || 0} color="var(--info)" />
        <StatCard icon={<CheckSquare size={24} />} label="Completed" value={stats?.completedTasks || 0} color="var(--success)" />
        <StatCard icon={<AlertTriangle size={24} />} label="Overdue" value={stats?.overdueTasks || 0} color="var(--danger)" />
      </div>

      {/* Two-column layout: My Tasks + Activity */}
      <div className="two-column-layout">
        {/* My Tasks */}
        <div className="glass-card no-hover" style={{ padding: 'var(--space-lg)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: 'var(--space-lg)' }}>
            📋 My Tasks
          </h3>
          {myTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)' }}>
              No tasks assigned to you right now.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {myTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-sm) var(--space-md)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    transition: 'background 150ms',
                  }}
                  onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.03)'}
                  onMouseLeave={(e) => e.target.style.background = 'transparent'}
                  onClick={() => window.location.href = `/projects/${task.projectId}/tasks/${task.id}`}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{task.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{task.projectTitle}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <Badge value={task.status} />
                    {task.dueDate && (
                      <span style={{ fontSize: '0.78rem', color: isOverdue(task.dueDate) ? 'var(--danger)' : 'var(--text-muted)' }}>
                        {formatDate(task.dueDate)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="glass-card no-hover" style={{ padding: 'var(--space-lg)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: 'var(--space-lg)' }}>
            ⚡ Recent Activity
          </h3>
          {activities.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)' }}>
              No activity yet.
            </div>
          ) : (
            <div>
              {activities.slice(0, 10).map((activity) => (
                <div key={activity.id} className="activity-item">
                  <Avatar name={activity.user?.name} avatar={activity.user?.avatar} size="sm" />
                  <div className="activity-content">
                    <div className="activity-text">
                      <strong>{activity.user?.name}</strong>{' '}
                      {activity.details || activity.action.replace(/_/g, ' ')}
                    </div>
                    <div className="activity-time">{timeAgo(activity.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
