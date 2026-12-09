import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { tasksApi } from '../api/client';
import TaskModal from './TaskModal';

export default function TasksDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const fetchTasks = useCallback(async () => {
    setError('');
    try {
      const data = await tasksApi.list();
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.is_completed).length;
    const active = total - completed;
    return { total, active, completed };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'active' && task.is_completed) return false;
      if (filter === 'completed' && !task.is_completed) return false;
      if (!q) return true;
      return (
        task.title.toLowerCase().includes(q) ||
        (task.description && task.description.toLowerCase().includes(q))
      );
    });
  }, [tasks, search, filter]);

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      const updated = await tasksApi.update(editingTask.task_id, payload);
      setTasks((prev) => prev.map((t) => (t.task_id === updated.task_id ? updated : t)));
    } else {
      const created = await tasksApi.create(payload);
      setTasks((prev) => [created, ...prev]);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const updated = await tasksApi.update(task.task_id, {
        title: task.title,
        description: task.description,
        is_completed: !task.is_completed,
      });
      setTasks((prev) => prev.map((t) => (t.task_id === updated.task_id ? updated : t)));
    } catch (err) {
      setError(err.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await tasksApi.remove(taskId);
      setTasks((prev) => prev.filter((t) => t.task_id !== taskId));
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  const handleClearAll = async () => {
    try {
      await tasksApi.removeAll();
      setTasks([]);
      setConfirmClear(false);
    } catch (err) {
      setError(err.message || 'Failed to delete all tasks');
    }
  };

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">Organize, track, and complete your personal work</p>
        </div>

        <div className="header-actions">
          {tasks.length > 0 && !confirmClear && (
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={16} />
              <span>Clear All</span>
            </button>
          )}
          {confirmClear && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-danger-outline" onClick={handleClearAll}>
                Confirm Delete All
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat-icon blue">
            <ClipboardList size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">In Progress</div>
            <div className="stat-value">{stats.active}</div>
          </div>
          <div className="stat-icon amber">
            <Clock size={20} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Completed</div>
            <div className="stat-value">{stats.completed}</div>
          </div>
          <div className="stat-icon teal">
            <CheckCircle2 size={20} />
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by title or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter tasks">
          {['all', 'active', 'completed'].map((key) => (
            <button
              key={key}
              type="button"
              className={`filter-pill ${filter === key ? 'active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {key === 'all' ? 'All' : key === 'active' ? 'Active' : 'Completed'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Loading your tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ClipboardList size={22} />
          </div>
          <h3>{tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}</h3>
          <p>
            {tasks.length === 0
              ? 'Create your first task to get started.'
              : 'Try adjusting your search or filter.'}
          </p>
          {tasks.length === 0 && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} />
              <span>Create Task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <article
              key={task.task_id}
              className={`task-card ${task.is_completed ? 'completed' : ''}`}
            >
              <div className="task-left">
                <button
                  type="button"
                  className={`task-check ${task.is_completed ? 'checked' : ''}`}
                  onClick={() => handleToggleComplete(task)}
                  aria-label={task.is_completed ? 'Mark as incomplete' : 'Mark as completed'}
                >
                  {task.is_completed && <Check size={14} strokeWidth={3} />}
                </button>

                <div className="task-body">
                  <div className="task-title-row">
                    <h3 className="task-title">{task.title}</h3>
                    {task.is_completed && <span className="badge badge-success">Done</span>}
                  </div>
                  {task.description && <p className="task-desc">{task.description}</p>}
                  <div className="task-meta">
                    Created {new Date(task.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>

              <div className="task-actions">
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => openEdit(task)}
                  title="Edit task"
                  aria-label={`Edit ${task.title}`}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="btn-icon danger"
                  onClick={() => handleDeleteTask(task.task_id)}
                  title="Delete task"
                  aria-label={`Delete ${task.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        initialTask={editingTask}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
      />
    </section>
  );
}
