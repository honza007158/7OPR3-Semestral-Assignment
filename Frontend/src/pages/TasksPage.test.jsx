import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import TasksPage from './TasksPage';

vi.mock('../api/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('TasksPage and Navbar', () => {
  const logoutMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({
      username: 'admin',
      role: 'ADMIN',
      logout: logoutMock,
    });
  });

  it('renders loading state then displays fetched tasks with status badges', async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: 'Review project setup',
          description: 'Verify MariaDB schema and JWT configuration',
          done: true,
          createdAt: '2026-12-07T18:00:00',
        },
        {
          id: 2,
          title: 'Prepare demo tasks',
          description: 'Test CRUD endpoints',
          done: false,
          createdAt: '2026-12-07T18:05:00',
        },
      ],
    });

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/loading tasks/i)).toBeInTheDocument();

    expect(await screen.findByText('Review project setup')).toBeInTheDocument();
    expect(screen.getByText('Verify MariaDB schema and JWT configuration')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
    expect(screen.getByText('Prepare demo tasks')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('admin')).toBeInTheDocument();
  });

  it('renders "No tasks yet." when GET /tasks returns an empty array', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('No tasks yet.')).toBeInTheDocument();
  });

  it('renders error alert when GET /tasks fails', async () => {
    api.get.mockRejectedValueOnce(new Error('Network Error'));

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load tasks.');
  });

  it('clicking Log out calls logout() and navigates to /login', async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(
      <MemoryRouter initialEntries={['/tasks']}>
        <Routes>
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/login" element={<div>Login Destination</div>} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText('No tasks yet.');
    await userEvent.click(screen.getByRole('button', { name: /log out/i }));

    expect(logoutMock).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByText('Login Destination')).toBeInTheDocument());
  });

  it('creates a new task via POST /tasks and adds it to the list', async () => {
    api.get.mockResolvedValueOnce({ data: [] });
    api.post.mockResolvedValueOnce({
      data: {
        id: 10,
        title: 'Write unit tests',
        description: 'Cover CRUD operations',
        done: false,
        createdAt: '2026-12-07T19:00:00',
      },
    });

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    await screen.findByText('No tasks yet.');

    await userEvent.type(screen.getByLabelText(/title/i), 'Write unit tests');
    await userEvent.type(screen.getByLabelText(/description/i), 'Cover CRUD operations');
    await userEvent.click(screen.getByRole('button', { name: /add task/i }));

    expect(await screen.findByText('Write unit tests')).toBeInTheDocument();
    expect(screen.getByText('Cover CRUD operations')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/tasks', {
      title: 'Write unit tests',
      description: 'Cover CRUD operations',
      done: false,
    });
  });

  it('toggles a task done status via PUT /tasks/{id}', async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 2,
          title: 'Prepare demo tasks',
          description: 'Test CRUD endpoints',
          done: false,
          createdAt: '2026-12-07T18:05:00',
        },
      ],
    });
    api.put.mockResolvedValueOnce({
      data: {
        id: 2,
        title: 'Prepare demo tasks',
        description: 'Test CRUD endpoints',
        done: true,
        createdAt: '2026-12-07T18:05:00',
      },
    });

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    await screen.findByText('Prepare demo tasks');
    await userEvent.click(screen.getByRole('button', { name: /mark done/i }));

    await waitFor(() => expect(screen.getByText('Done')).toBeInTheDocument());
    expect(api.put).toHaveBeenCalledWith('/tasks/2', {
      title: 'Prepare demo tasks',
      description: 'Test CRUD endpoints',
      done: true,
    });
  });

  it('edits a task title and description via PUT /tasks/{id}', async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 3,
          title: 'Old title',
          description: 'Old desc',
          done: false,
          createdAt: '2026-12-07T18:05:00',
        },
      ],
    });
    api.put.mockResolvedValueOnce({
      data: {
        id: 3,
        title: 'Updated title',
        description: 'Updated desc',
        done: false,
        createdAt: '2026-12-07T18:05:00',
      },
    });

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    await screen.findByText('Old title');
    await userEvent.click(screen.getByRole('button', { name: /edit/i }));

    const editTitle = screen.getByDisplayValue('Old title');
    const editDesc = screen.getByDisplayValue('Old desc');
    await userEvent.clear(editTitle);
    await userEvent.type(editTitle, 'Updated title');
    await userEvent.clear(editDesc);
    await userEvent.type(editDesc, 'Updated desc');
    await userEvent.click(screen.getByRole('button', { name: /save/i }));

    expect(await screen.findByText('Updated title')).toBeInTheDocument();
    expect(screen.getByText('Updated desc')).toBeInTheDocument();
    expect(api.put).toHaveBeenCalledWith('/tasks/3', {
      title: 'Updated title',
      description: 'Updated desc',
      done: false,
    });
  });

  it('deletes a task via DELETE /tasks/{id} and removes it from the list', async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 4,
          title: 'Task to delete',
          description: '',
          done: false,
          createdAt: '2026-12-07T18:05:00',
        },
      ],
    });
    api.delete.mockResolvedValueOnce({});

    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>
    );

    await screen.findByText('Task to delete');
    await userEvent.click(screen.getByRole('button', { name: /delete/i }));

    await waitFor(() => expect(screen.queryByText('Task to delete')).not.toBeInTheDocument());
    expect(screen.getByText('No tasks yet.')).toBeInTheDocument();
    expect(api.delete).toHaveBeenCalledWith('/tasks/4');
  });
});
