import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useAuthContext } from '../context/AuthContext';
import { summarizeTasks } from '../utils/taskStats';
import { sanitizeText } from '../utils/sanitize';

const VALID_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' }
];

const getStatusLabel = (value) => VALID_STATUSES.find((status) => status.value === value)?.label ?? value;

const Tasks = () => {
  const { user, logout } = useAuthContext();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', description: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [taskLoadingId, setTaskLoadingId] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, totalPages: 1 });

  const fetchTasks = async (targetPage = pagination.page) => {
    setLoading(true);
    setError('');
    try {
      const pageToFetch = Math.max(1, targetPage);
      const response = await api.get('/tasks', { params: { page: pageToFetch, limit: pagination.limit } });
      const { meta, data } = response.data;
      setTasks(data ?? []);
      setPagination((prev) => ({
        ...prev,
        ...meta,
        page: meta?.page ?? pageToFetch,
        limit: meta?.limit ?? prev.limit,
        totalPages: Math.max(1, meta?.totalPages ?? prev.totalPages)
      }));
    } catch (err) {
      setTasks([]);
      setError(err?.response?.data?.error || 'Unable to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!form.title.trim()) {
      setError('Task needs a title.');
      return;
    }

    try {
      // Sanitize inputs client-side before sending
      const safeTitle = sanitizeText(form.title);
      const safeDescription = sanitizeText(form.description);

      await api.post('/tasks', {
        title: safeTitle,
        description: safeDescription
      });
      setForm({ title: '', description: '' });
      await fetchTasks(1);
      setMessage('Task added.');
    } catch (err) {
      setError(err?.response?.data?.error || 'Unable to add task');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    setTaskLoadingId(taskId);
    setError('');
    setMessage('');
    try {
      await api.put(`/tasks/${taskId}`, { status });
      await fetchTasks(pagination.page);
      setMessage('Task status updated.');
    } catch (err) {
      setError(err?.response?.data?.error || 'Unable to update task');
    } finally {
      setTaskLoadingId(null);
    }
  };

  const handleDelete = async (taskId) => {
    setTaskLoadingId(taskId);
    setError('');
    setMessage('');
    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchTasks(pagination.page);
      setMessage('Task deleted.');
    } catch (err) {
      setError(err?.response?.data?.error || 'Unable to delete task');
    } finally {
      setTaskLoadingId(null);
    }
  };

  const summary = useMemo(() => summarizeTasks(tasks), [tasks]);
  const noTasks = useMemo(() => !loading && tasks.length === 0, [loading, tasks]);
  const canPrev = pagination.page > 1;
  const canNext = pagination.page < pagination.totalPages;

  const handlePageChange = (newPage) => {
    if (newPage === pagination.page || newPage < 1 || newPage > pagination.totalPages) {
      return;
    }
    fetchTasks(newPage);
  };

  return (
    <div className="page-shell">
      <header className="header">
        <div>
          <p className="muted">Hi {user?.name || 'there'}, manage your todo list below.</p>
          <h1>My Tasks</h1>
        </div>
        <button type="button" className="ghost" onClick={logout}>
          Sign out
        </button>
      </header>

      <section className="card form-panel">
        <form className="stack" onSubmit={handleSubmit}>
          <div className="stack-sm">
            <label>
              <span>Title</span>
              <input name="title" value={form.title} onChange={handleChange} placeholder="Finish sprint work" required />
            </label>
            <label>
              <span>Description (optional)</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add details for the team"
              />
            </label>
          </div>
          <button type="submit" className="primary">
            Add task
          </button>
        </form>
      </section>

      <section className="stats-grid">
        <article className="stats-card stats-card--primary">
          <span>Total tasks</span>
          <strong>{summary.total}</strong>
          <small>Updated as you interact</small>
        </article>
        <article className="stats-card">
          <span>Pending</span>
          <strong>{summary.pending}</strong>
          <small>Need your attention</small>
        </article>
        <article className="stats-card">
          <span>In progress</span>
          <strong>{summary.inProgress}</strong>
          <small>Currently active</small>
        </article>
        <article className="stats-card">
          <span>Done</span>
          <strong>{summary.done}</strong>
          <small>Completed tasks</small>
        </article>
      </section>

      <section className="card task-board">
        <div className="task-board-header">
          <h2>Task list</h2>
          <p className="muted">All tasks are scoped to you and updated instantly.</p>
        </div>
        {loading && <p className="muted">Loading tasks…</p>}
        {noTasks && <p className="muted">You have no tasks yet. Create one to get started.</p>}
        {!loading && tasks.length > 0 && (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-card">
                <div className="task-card-header">
                  <p className="task-title">{task.title}</p>
                  <span className={`status-pill status-pill--${task.status}`}>
                    {getStatusLabel(task.status)}
                  </span>
                </div>
                {task.description && <p className="muted">{task.description}</p>}
                <p className="meta">Created {new Date(task.createdAt).toLocaleString()}</p>
                <div className="task-actions">
                  <select
                    value={task.status}
                    onChange={(event) => handleStatusChange(task.id, event.target.value)}
                    disabled={taskLoadingId === task.id}
                  >
                    {VALID_STATUSES.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="ghost"
                    disabled={taskLoadingId === task.id}
                    onClick={() => handleDelete(task.id)}
                  >
                    {taskLoadingId === task.id ? 'Working…' : 'Delete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="alert danger">{error}</p>}
        {message && <p className="alert success">{message}</p>}
        <div className="pagination-controls">
          <button
            type="button"
            className="pagination-button"
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={!canPrev || loading}
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            className="pagination-button"
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={!canNext || loading}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
};

export default Tasks;
