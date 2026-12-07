import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/tasks')
      .then((res) => {
        if (active) setTasks(res.data);
      })
      .catch(() => {
        if (active) setError('Failed to load tasks. Please check your connection and try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;

    setActionError('');
    setCreating(true);
    try {
      const { data } = await api.post('/tasks', {
        title,
        description: newDescription.trim(),
        done: false,
      });
      setTasks((prev) => [data, ...prev]);
      setNewTitle('');
      setNewDescription('');
    } catch (err) {
      setActionError(err.response?.data?.error ?? 'Failed to create task.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (task) => {
    setActionError('');
    setBusyId(task.id);
    try {
      const { data } = await api.put(`/tasks/${task.id}`, {
        title: task.title,
        description: task.description ?? '',
        done: !task.done,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
    } catch (err) {
      setActionError(err.response?.data?.error ?? 'Failed to update task.');
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (task) => {
    setActionError('');
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description ?? '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  };

  const handleSaveEdit = async (e, task) => {
    e.preventDefault();
    const title = editTitle.trim();
    if (!title) return;

    setActionError('');
    setBusyId(task.id);
    try {
      const { data } = await api.put(`/tasks/${task.id}`, {
        title,
        description: editDescription.trim(),
        done: task.done,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
      cancelEdit();
    } catch (err) {
      setActionError(err.response?.data?.error ?? 'Failed to update task.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (taskId) => {
    setActionError('');
    setBusyId(taskId);
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (editingId === taskId) {
        cancelEdit();
      }
    } catch (err) {
      setActionError(err.response?.data?.error ?? 'Failed to delete task.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="container">
        <div className="page-header">
          <h1>My Tasks</h1>
          {!loading && !error && (
            <span className="task-count">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
          )}
        </div>

        <form onSubmit={handleCreate} className="task-create-form" aria-label="Add task">
          <div className="task-create-fields">
            <div className="field">
              <label htmlFor="new-task-title">Title</label>
              <input
                id="new-task-title"
                name="title"
                type="text"
                maxLength={100}
                placeholder="What needs to be done?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="new-task-description">Description</label>
              <input
                id="new-task-description"
                name="description"
                type="text"
                maxLength={500}
                placeholder="Optional details"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={creating}>
            {creating ? 'Adding…' : 'Add task'}
          </button>
        </form>

        {actionError && (
          <p className="error action-error" role="alert">
            {actionError}
          </p>
        )}

        {loading && (
          <p className="status-message" role="status">
            Loading tasks…
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && tasks.length === 0 && (
          <p className="empty-state">No tasks yet.</p>
        )}

        {!loading && !error && tasks.length > 0 && (
          <ul className="task-list">
            {tasks.map((task) => {
              const isBusy = busyId === task.id;
              const isEditing = editingId === task.id;

              return (
                <li key={task.id} className={`task-item${task.done ? ' done' : ''}`}>
                  {isEditing ? (
                    <form onSubmit={(e) => handleSaveEdit(e, task)} className="task-edit-form">
                      <div className="field">
                        <label htmlFor={`edit-title-${task.id}`}>Title</label>
                        <input
                          id={`edit-title-${task.id}`}
                          type="text"
                          maxLength={100}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label htmlFor={`edit-desc-${task.id}`}>Description</label>
                        <input
                          id={`edit-desc-${task.id}`}
                          type="text"
                          maxLength={500}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                        />
                      </div>
                      <div className="task-actions">
                        <button type="submit" className="btn-primary btn-sm" disabled={isBusy}>
                          {isBusy ? 'Saving…' : 'Save'}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={cancelEdit}
                          disabled={isBusy}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="task-item-header">
                        <h2 className="task-title">{task.title}</h2>
                        <span className={`status-badge ${task.done ? 'status-done' : 'status-pending'}`}>
                          {task.done ? 'Done' : 'Pending'}
                        </span>
                      </div>
                      {task.description && <p className="task-description">{task.description}</p>}
                      <div className="task-item-footer">
                        <time className="task-date" dateTime={task.createdAt}>
                          Created {new Date(task.createdAt).toLocaleString('en-US')}
                        </time>
                        <div className="task-actions">
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => handleToggle(task)}
                            disabled={isBusy}
                          >
                            {task.done ? 'Mark pending' : 'Mark done'}
                          </button>
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => startEdit(task)}
                            disabled={isBusy}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-danger btn-sm"
                            onClick={() => handleDelete(task.id)}
                            disabled={isBusy}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
