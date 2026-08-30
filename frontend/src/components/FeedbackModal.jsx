import React, { useState } from 'react';
import { Star, X, CheckCircle2, MessageSquare } from 'lucide-react';

const RATING_LABELS = {
  5: { text: 'Excellent / Completely Resolved', color: '#166534', bg: '#f0fdf4' },
  4: { text: 'Good / Satisfied with Response', color: '#15803d', bg: '#f0fdf4' },
  3: { text: 'Neutral / Acceptable Resolution', color: '#854d0e', bg: '#fefce8' },
  2: { text: 'Poor / Partially Unresolved', color: '#9a3412', bg: '#fff7ed' },
  1: { text: 'Very Poor / Issue Not Fixed', color: '#991b1b', bg: '#fef2f2' },
};

const FeedbackModal = ({ complaint, onClose, onSubmit }) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!complaint) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await onSubmit(complaint._id, {
        rating,
        feedbackComment,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeRating = hoverRating || rating;
  const ratingInfo = RATING_LABELS[activeRating] || RATING_LABELS[5];

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Star size={18} fill="#d97706" />
            </div>
            <h3 className="modal-title">Rate Resolution Quality</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            marginBottom: '1.25rem',
            fontSize: '0.875rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <div style={{ fontWeight: 700, color: 'var(--color-text-main)', marginBottom: '0.2rem' }}>
            {complaint.title}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
            Locality: {complaint.area} • Category: {complaint.category}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Interactive Star Rating */}
          <div className="form-group" style={{ textAlign: 'center', margin: '1.25rem 0' }}>
            <label className="form-label" style={{ justifyContent: 'center', marginBottom: '0.75rem' }}>
              Your Citizen Satisfaction Rating
            </label>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = activeRating >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      transform: activeRating === star ? 'scale(1.1)' : 'scale(1)',
                      transition: 'transform 0.15s ease',
                    }}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star
                      size={32}
                      color={isFilled ? '#eab308' : '#cbd5e1'}
                      fill={isFilled ? '#eab308' : 'none'}
                    />
                  </button>
                );
              })}
            </div>

            {/* Satisfaction descriptor pill */}
            <div
              style={{
                display: 'inline-block',
                fontSize: '0.8125rem',
                fontWeight: 700,
                color: ratingInfo.color,
                backgroundColor: ratingInfo.bg,
                padding: '0.3rem 0.75rem',
                borderRadius: 'var(--radius-full)',
                border: `1px solid ${ratingInfo.color}33`,
              }}
            >
              {ratingInfo.text}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>Citizen Comments / Resolution Notes</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', fontWeight: 400 }}>
                Optional
              </span>
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Was the work done properly? How quickly did municipal crews respond?"
              value={feedbackComment}
              onChange={(e) => setFeedbackComment(e.target.value)}
              maxLength={1000}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Resolution Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackModal;
