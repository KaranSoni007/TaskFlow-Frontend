import { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

const MAX_TITLE_LEN = 20;

export default function TaskModal({ isOpen, initialTask, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(initialTask?.title || '');
      setDescription(initialTask?.description || '');
      setIsCompleted(Boolean(initialTask?.is_completed));
      setError('');
    }
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const trimmedTitle = title.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!trimmedTitle) {
      setError('Title is required.');
      return;
    }
    if (trimmedTitle.length > MAX_TITLE_LEN) {
      setError(`Title must be at most ${MAX_TITLE_LEN} characters.`);
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim() ? description.trim() : null,
        is_completed: isCompleted,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialTask ? 'Edit Task' : 'New Task'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-field">
            <div className="form-label-row">
              <label className="form-label" htmlFor="task-title">
                Title
              </label>
              <span className={`char-counter ${title.length >= MAX_TITLE_LEN ? 'limit' : ''}`}>
                {title.length}/{MAX_TITLE_LEN}
              </span>
            </div>
            <input
              id="task-title"
              type="text"
              className="form-input"
              placeholder="e.g. Ship v1 release"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE_LEN}
              required
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="task-desc">
              Description (optional)
            </label>
            <textarea
              id="task-desc"
              className="form-textarea"
              placeholder="Add any notes, links, or details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isCompleted}
              onChange={(e) => setIsCompleted(e.target.checked)}
            />
            <span>Mark as completed</span>
          </label>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
