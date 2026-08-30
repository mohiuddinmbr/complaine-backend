import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Info } from 'lucide-react';

const StatusUpdateModal = ({ complaint, onClose, onUpdate }) => {
  const [status, setStatus] = useState('pending');
  const [officerRemark, setOfficerRemark] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status || 'pending');
      setOfficerRemark(complaint.officerRemark || '');
    }
  }, [complaint]);

  if (!complaint) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await onUpdate(complaint._id, {
        status,
        officerRemark,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update complaint.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-primary-50)',
                color: 'var(--color-primary-900)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={18} color="var(--color-accent)" />
            </div>
            <h3 className="modal-title">Update Grievance Status</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Complaint Info Snippet */}
        <div
          style={{
            marginBottom: '1.25rem',
            padding: '0.75rem 1rem',
            background: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
            {complaint.title}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', marginTop: '0.2rem' }}>
            Category: <strong>{complaint.category}</strong> • Locality: <strong>{complaint.area}</strong>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <span>Lifecycle Workflow Status</span>
            </label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="pending">🟡 Pending Review (Under Municipal Triage)</option>
              <option value="in-progress">🔵 In Progress (Field Crew Dispatched)</option>
              <option value="resolved">🟢 Resolved (Work Inspected & Completed)</option>
            </select>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.4rem',
                fontSize: '0.75rem',
                color: 'var(--color-text-subtle)',
                marginTop: '0.45rem',
                lineHeight: 1.4,
              }}
            >
              <Info size={14} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <span>
                Setting status to <strong>Resolved</strong> notifies the citizen and opens their satisfaction feedback survey.
              </span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>Official Officer Remark / Public Statement</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 400 }}>
                Visible to citizen
              </span>
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Municipal repair crew dispatched with asphalt patcher. Works completed and verified by inspector on site."
              value={officerRemark}
              onChange={(e) => setOfficerRemark(e.target.value)}
              maxLength={1500}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Updating Record...' : 'Save & Publish Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StatusUpdateModal;
