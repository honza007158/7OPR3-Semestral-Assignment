import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminUsersPage from './AdminUsersPage';

vi.mock('../api/axios', () => ({
  default: {
    get: vi.fn(),
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('AdminUsersPage and admin navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders users table for ADMIN user and hides loading once fetched', async () => {
    useAuth.mockReturnValue({
      username: 'admin',
      role: 'ADMIN',
      isAdmin: true,
      logout: vi.fn(),
    });

    api.get.mockResolvedValueOnce({
      data: [
        { id: 1, username: 'admin', role: 'ADMIN' },
        { id: 2, username: 'alice', role: 'USER' },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AdminUsersPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/loading users/i)).toBeInTheDocument();
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByText('alice')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /users/i })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/admin/users');
  });

  it('shows error alert when GET /admin/users fails', async () => {
    useAuth.mockReturnValue({
      username: 'admin',
      role: 'ADMIN',
      isAdmin: true,
      logout: vi.fn(),
    });

    api.get.mockRejectedValueOnce(new Error('Forbidden'));

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AdminUsersPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load users.');
  });

  it('hides Users nav link when user is not ADMIN', async () => {
    useAuth.mockReturnValue({
      username: 'alice',
      role: 'USER',
      isAdmin: false,
      logout: vi.fn(),
    });
    api.get.mockResolvedValueOnce({ data: [] });

    const { default: TasksPage } = await import('./TasksPage');

    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Routes>
          <Route path="/tasks" element={<TasksPage />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText('No tasks yet.');
    expect(screen.queryByRole('link', { name: /users/i })).not.toBeInTheDocument();
  });
});
