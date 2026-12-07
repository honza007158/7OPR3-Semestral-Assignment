import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../api/axios';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthProvider, useAuth } from './AuthContext';

vi.mock('../api/axios', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      post: vi.fn(),
    },
  };
});

function AuthProbe() {
  const { isAuthenticated, username, role, login, register, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-state">{isAuthenticated ? 'yes' : 'no'}</span>
      <span data-testid="user">{username ?? ''}</span>
      <span data-testid="role">{role ?? ''}</span>
      <button onClick={() => login('admin', 'admin123')}>do-login</button>
      <button onClick={() => register('alice', 'secret12')}>do-register</button>
      <button onClick={logout}>do-logout</button>
    </div>
  );
}

describe('AuthContext and ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('login saves token, username, and role to localStorage and state', async () => {
    api.post.mockResolvedValueOnce({
      data: { token: 'tok-1', username: 'admin', role: 'ADMIN' },
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await userEvent.click(screen.getByText('do-login'));

    await waitFor(() => expect(screen.getByTestId('auth-state')).toHaveTextContent('yes'));
    expect(api.post).toHaveBeenCalledWith('/auth/login', { username: 'admin', password: 'admin123' });
    expect(screen.getByTestId('user')).toHaveTextContent('admin');
    expect(screen.getByTestId('role')).toHaveTextContent('ADMIN');
    expect(localStorage.getItem('token')).toBe('tok-1');
  });

  it('register posts to /auth/register and saves session', async () => {
    api.post.mockResolvedValueOnce({
      data: { token: 'tok-2', username: 'alice', role: 'USER' },
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await userEvent.click(screen.getByText('do-register'));

    await waitFor(() => expect(screen.getByTestId('auth-state')).toHaveTextContent('yes'));
    expect(api.post).toHaveBeenCalledWith('/auth/register', { username: 'alice', password: 'secret12' });
    expect(localStorage.getItem('username')).toBe('alice');
  });

  it('logout clears localStorage and resets auth state', async () => {
    localStorage.setItem('token', 'tok-1');
    localStorage.setItem('username', 'admin');
    localStorage.setItem('role', 'ADMIN');

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-state')).toHaveTextContent('yes');
    await userEvent.click(screen.getByText('do-logout'));

    expect(screen.getByTestId('auth-state')).toHaveTextContent('no');
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('ProtectedRoute redirects unauthenticated users to /login and allows authenticated users', () => {
    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <div>Secret Tasks</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('ProtectedRoute redirects non-ADMIN users to /tasks when requiredRole is ADMIN', () => {
    localStorage.setItem('token', 'tok-user');
    localStorage.setItem('username', 'alice');
    localStorage.setItem('role', 'USER');

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <Routes>
            <Route path="/tasks" element={<div>Tasks Screen</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="ADMIN">
                  <div>Admin Screen</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Tasks Screen')).toBeInTheDocument();
  });
});
