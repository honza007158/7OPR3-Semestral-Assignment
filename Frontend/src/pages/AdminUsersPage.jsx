import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/admin/users')
      .then((res) => {
        if (active) setUsers(res.data);
      })
      .catch(() => {
        if (active) setError('Failed to load users. Admin access is required.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container">
        <div className="page-header">
          <h1>Registered Users</h1>
          {!loading && !error && (
            <span className="task-count">
              {users.length} {users.length === 1 ? 'user' : 'users'}
            </span>
          )}
        </div>

        {loading && (
          <p className="status-message" role="status">
            Loading users…
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && users.length === 0 && (
          <p className="empty-state">No users found.</p>
        )}

        {!loading && !error && users.length > 0 && (
          <div className="table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Username</th>
                  <th scope="col">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="num-col">{user.id}</td>
                    <td>{user.username}</td>
                    <td>
                      <span className={`role-tag${user.role === 'ADMIN' ? ' role-admin' : ''}`}>
                        {user.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
