import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { adminApi } from '../api/client';

export default function AdminRequestsPanel() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const loadRequests = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const data = await adminApi.listRequests();
      setRequests(data);
    } catch (err) {
      setError(err.message || 'Failed to load pending admin requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleReview = async (userId, status) => {
    setError('');
    setProcessingId(userId);
    try {
      await adminApi.reviewRequest(userId, status);
      setRequests((prev) => prev.filter((item) => item.user_id !== userId));
    } catch (err) {
      setError(err.message || 'Failed to update admin request');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Requests</h1>
          <p className="page-subtitle">
            Review and approve or reject pending administrator sign-up requests
          </p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={loadRequests} disabled={loading}>
          <RefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="empty-state">
          <p>Loading pending requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ShieldCheck size={22} />
          </div>
          <h3>No pending requests</h3>
          <p>All administrator signup requests have been reviewed.</p>
        </div>
      ) : (
        <div className="request-list">
          {requests.map((req) => {
            const busy = processingId === req.user_id;
            return (
              <div key={req.user_id} className="request-card">
                <div className="request-info">
                  <div className="request-name-row">
                    <span className="request-name">{req.user_name}</span>
                    <span className="badge badge-pending">{req.approval_status}</span>
                  </div>
                  <div className="request-email">{req.email}</div>
                  <div className="request-date">
                    Requested on{' '}
                    {new Date(req.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>

                <div className="request-actions">
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    disabled={busy}
                    onClick={() => handleReview(req.user_id, 'rejected')}
                  >
                    <X size={16} />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-success"
                    disabled={busy}
                    onClick={() => handleReview(req.user_id, 'approved')}
                  >
                    <Check size={16} />
                    <span>Approve</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
