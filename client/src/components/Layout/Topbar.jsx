import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Badge from '../Badge';

/**
 * Top bar with page title, greeting, and mobile menu button
 */
export default function Topbar({ sidebarCollapsed, onMobileMenuClick }) {
  const { user } = useAuth();
  const location = useLocation();

  // Figure out the page title based on the current route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/projects') return 'Projects';
    if (path.startsWith('/projects/') && path.includes('/tasks/')) return 'Task Details';
    if (path.startsWith('/projects/')) return 'Project Details';
    if (path === '/team') return 'Team Management';
    if (path === '/profile') return 'My Profile';
    return 'ProjectFlow';
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className={`topbar ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
        {/* Mobile menu button */}
        <button
          className="btn btn-ghost btn-icon"
          onClick={onMobileMenuClick}
          style={{ display: 'none' }}
          id="mobile-menu-btn"
        >
          <Menu size={20} />
        </button>
        <span>{getPageTitle()}</span>
      </div>
      <div className="topbar-right">
        <span className="topbar-greeting">Hey, {firstName}! 👋</span>
        <Badge value={user?.role} />
      </div>
      <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
