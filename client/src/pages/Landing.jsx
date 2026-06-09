import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import {
  Kanban, Users, Shield, BarChart3, CheckCircle2, Zap,
  ArrowRight, Database, Server, Monitor, Container,
} from 'lucide-react';

/**
 * Landing page — first thing visitors see
 * Stunning hero + features + tech stack
 */
export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // If already logged in, skip straight to dashboard
  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const features = [
    { icon: <Kanban size={24} />, title: 'Kanban Boards', description: 'Drag-and-drop task management with intuitive columns for every stage of your workflow.' },
    { icon: <Users size={24} />, title: 'Team Collaboration', description: 'Add team members to projects, assign tasks, and keep everyone in sync.' },
    { icon: <Shield size={24} />, title: 'Role-Based Access', description: 'Admin, Manager, and Member roles with granular permissions for every action.' },
    { icon: <BarChart3 size={24} />, title: 'Project Analytics', description: 'Track progress with real-time stats, completion rates, and activity feeds.' },
    { icon: <CheckCircle2 size={24} />, title: 'Task Tracking', description: 'Create, assign, and track tasks with priorities, due dates, and comments.' },
    { icon: <Zap size={24} />, title: 'RESTful APIs', description: 'Clean, well-documented REST API architecture built with Express.js.' },
  ];

  const techStack = [
    { name: 'React.js', icon: <Monitor size={18} /> },
    { name: 'Node.js', icon: <Server size={18} /> },
    { name: 'Express', icon: <Zap size={18} /> },
    { name: 'PostgreSQL', icon: <Database size={18} /> },
    { name: 'Docker', icon: <Container size={18} /> },
  ];

  return (
    <div className="landing-page">
      {/* Floating background orbs */}
      <div className="landing-bg-orb landing-bg-orb-1" />
      <div className="landing-bg-orb landing-bg-orb-2" />
      <div className="landing-bg-orb landing-bg-orb-3" />

      {/* Hero Section */}
      <section className="landing-hero">
        <h1 className="landing-title animate-slide-up">
          Manage Projects<br /><span>Like a Pro</span>
        </h1>
        <p className="landing-subtitle animate-fade-in">
          A powerful, full-stack project management platform built for modern teams.
          Track tasks, collaborate with your crew, and ship faster.
        </p>
        <div className="landing-cta animate-fade-in">
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
            Get Started <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features">
        <h2 className="landing-features-title">
          Everything you need to <span style={{ color: 'var(--accent-secondary)' }}>manage projects</span>
        </h2>
        <div className="features-grid">
          {features.map((feature, i) => (
            <div key={i} className="glass-card feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="landing-tech">
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: 'var(--space-sm)' }}>
          Built with Modern Tech
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>Production-ready full-stack architecture</p>
        <div className="tech-stack">
          {techStack.map((tech, i) => (
            <div key={i} className="glass-card tech-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {tech.icon}
              {tech.name}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>Built with ❤️ — Full Stack Project Management System</p>
        <p style={{ marginTop: '4px' }}>React • Node.js • Express • PostgreSQL • Docker</p>
      </footer>
    </div>
  );
}
