import { useState, useEffect } from 'react';
import { Search, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate } from '../utils/helpers';

/**
 * Team management page — admin only
 * Lists all users with role management
 */
export default function Team() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data.data.users);
    } catch {
      addToast('Failed to load team members', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}`, { role: newRole });
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
      addToast('Role updated!', 'success');
    } catch {
      addToast('Failed to update role', 'error');
    }
  };

  const handleDelete = async (userId, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      addToast('User deleted', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Team Management</h1>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{users.length} members</span>
      </div>

      {/* Search */}
      <div className="filter-bar">
        <div className="search-input-wrapper" style={{ maxWidth: '400px' }}>
          <Search size={18} />
          <input className="input-field" placeholder="Search team members..." value={search} onChange={(e) => setSearch(e.target.value)} id="team-search" />
        </div>
      </div>

      {/* Users table */}
      <div className="glass-card no-hover" style={{ overflow: 'auto' }}>
        <table className="team-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
              <th style={{ width: '60px' }}></th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="team-user-cell">
                    <Avatar name={u.name} avatar={u.avatar} size="md" />
                    <div>
                      <div style={{ fontWeight: '500' }}>{u.name}</div>
                      {u.id === user.id && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>You</span>
                      )}
                    </div>
                  </div>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                <td>
                  {u.id === user.id ? (
                    <Badge value={u.role} />
                  ) : (
                    <select
                      className="select-field"
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ width: '130px', padding: '6px 10px', fontSize: '0.82rem' }}
                    >
                      <option value="member">Member</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  )}
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {formatDate(u.createdAt)}
                </td>
                <td>
                  {u.id !== user.id && (
                    <button className="btn btn-ghost btn-icon" onClick={() => handleDelete(u.id, u.name)} title="Delete user">
                      <Trash2 size={16} style={{ color: 'var(--danger)' }} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
