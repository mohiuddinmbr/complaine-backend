import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getMyComplaints, submitComplaintFeedback, toggleUpvote } from '../api/complaints';
import ComplaintCard from '../components/ComplaintCard';
import FeedbackModal from '../components/FeedbackModal';
import { CardSkeleton } from '../components/SkeletonLoader';
import {
  PlusCircle,
  FileText,
  Star,
  CheckCircle2,
  Clock,
  Inbox,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const MyComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFeedbackComplaint, setActiveFeedbackComplaint] = useState(null);

  const fetchMine = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyComplaints();
      setComplaints(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load your complaints.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMine();
  }, [fetchMine]);

  const handleUpvote = async (id) => {
    try {
      const updated = await toggleUpvote(id);
      setComplaints((prev) =>
        prev.map((c) => (c._id === id ? { ...c, ...updated } : c))
      );
    } catch (err) {
      console.error('Error upvoting:', err);
    }
  };

  const handleFeedbackSubmit = async (complaintId, payload) => {
    await submitComplaintFeedback(complaintId, payload);
    fetchMine();
  };

  const pendingFeedbackComplaints = complaints.filter(
    (c) => c.status === 'resolved' && c.feedbackPending
  );

  const pendingCount = complaints.filter((c) => c.status === 'pending' || c.status === 'in-progress').length;
  const resolvedCount = complaints.filter((c) => c.status === 'resolved').length;

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1.25rem',
          marginBottom: '1.75rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.35rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary-900)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={20} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary-950)', letterSpacing: '-0.025em' }}>
                My Filed Grievances
              </h1>
            </div>
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.925rem' }}>
            Track resolution progress, review official municipal response statements, and grade work quality.
          </p>
        </div>

        <Link to="/new-complaint" className="btn btn-primary">
          <PlusCircle size={16} />
          <span>Report New Grievance</span>
        </Link>
      </div>

      {/* Citizen Personal Metrics */}
      <div className="grid-cols-3" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-box">
          <div className="stat-content">
            <span className="stat-label">Total Submissions</span>
            <span className="stat-value">{complaints.length}</span>
            <span className="stat-subtext">Filed under your account</span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-surface-subtle)', color: 'var(--color-text-muted)' }}>
            <FileText size={20} />
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-content">
            <span className="stat-label" style={{ color: '#b45309' }}>In Triage / Fieldwork</span>
            <span className="stat-value" style={{ color: '#b45309' }}>{pendingCount}</span>
            <span className="stat-subtext">Under active municipal action</span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Clock size={20} />
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-content">
            <span className="stat-label" style={{ color: '#15803d' }}>Resolved Defects</span>
            <span className="stat-value" style={{ color: '#16a34a' }}>{resolvedCount}</span>
            <span className="stat-subtext">Completed works</span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <CheckCircle2 size={20} />
          </div>
        </div>
      </div>

      {/* Resolution Feedback Alert Banner */}
      {pendingFeedbackComplaints.length > 0 && (
        <div
          className="alert alert-warning"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.875rem',
            marginBottom: '1.75rem',
            padding: '1rem 1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Star size={20} color="#d97706" fill="#d97706" />
            <div>
              <strong style={{ color: '#92400e' }}>Action Required:</strong> You have{' '}
              <strong>{pendingFeedbackComplaints.length}</strong> resolved issue(s) awaiting your citizen satisfaction rating.
            </div>
          </div>
          <button
            onClick={() => setActiveFeedbackComplaint(pendingFeedbackComplaints[0])}
            className="btn btn-primary btn-sm"
          >
            <span>Rate Now</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: 'center',
            padding: '4rem 1.5rem',
            color: 'var(--color-text-muted)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-subtle)',
              marginBottom: '1rem',
            }}
          >
            <Inbox size={28} />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text-main)', letterSpacing: '-0.015em' }}>
            You haven't filed any grievances yet
          </h3>
          <p style={{ marginTop: '0.35rem', maxWidth: '440px', fontSize: '0.9rem' }}>
            Spotted an open pothole, overflowing garbage bin, or broken streetlamp? Report it directly to municipal teams.
          </p>
          <Link to="/new-complaint" className="btn btn-primary" style={{ marginTop: '1.25rem' }}>
            <PlusCircle size={16} />
            <span>File Your First Grievance</span>
          </Link>
        </div>
      ) : (
        <div className="grid-cols-3">
          {complaints.map((complaint) => (
            <ComplaintCard
              key={complaint._id}
              complaint={complaint}
              onUpvote={handleUpvote}
              showFeedbackPrompt={true}
              onOpenFeedback={(c) => setActiveFeedbackComplaint(c)}
            />
          ))}
        </div>
      )}

      {activeFeedbackComplaint && (
        <FeedbackModal
          complaint={activeFeedbackComplaint}
          onClose={() => setActiveFeedbackComplaint(null)}
          onSubmit={handleFeedbackSubmit}
        />
      )}
    </div>
  );
};

export default MyComplaintsPage;
