import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getComplaintById, toggleUpvote, updateComplaintStatus, submitComplaintFeedback } from '../api/complaints';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import StatusUpdateModal from '../components/StatusUpdateModal';
import FeedbackModal from '../components/FeedbackModal';
import { DetailSkeleton } from '../components/SkeletonLoader';
import {
  ArrowLeft,
  ThumbsUp,
  MapPin,
  Calendar,
  User,
  ShieldCheck,
  Star,
  CheckCircle2,
  Clock,
  Flame,
  FileCheck2,
  Share2,
  Check,
  HelpCircle,
  Construction,
  Trash2,
  Droplet,
  Zap,
  Maximize2,
  X,
  Printer,
} from 'lucide-react';

const getCategoryIcon = (category) => {
  switch ((category || '').toLowerCase()) {
    case 'road':
      return <Construction size={13} />;
    case 'garbage':
      return <Trash2 size={13} />;
    case 'water':
      return <Droplet size={13} />;
    case 'electricity':
      return <Zap size={13} />;
    default:
      return <HelpCircle size={13} />;
  }
};

const ComplaintDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isOfficer } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Modals
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const fetchComplaint = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getComplaintById(id);
      setComplaint(data);
    } catch (err) {
      setError(err.message || 'Complaint not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  const handleUpvote = async () => {
    if (!isAuthenticated) {
      alert('Please log in to upvote complaints.');
      return;
    }

    try {
      const updated = await toggleUpvote(id);
      setComplaint(updated);
    } catch (err) {
      alert(err.message || 'Failed to upvote.');
    }
  };

  const handleOfficerUpdate = async (complaintId, payload) => {
    const updated = await updateComplaintStatus(complaintId, payload);
    setComplaint(updated);
  };

  const handleCitizenFeedback = async (complaintId, payload) => {
    const updated = await submitComplaintFeedback(complaintId, payload);
    setComplaint(updated);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !complaint) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '4rem 1.5rem', maxWidth: '600px', margin: '2rem auto' }}>
        <h2 style={{ color: '#991b1b', marginBottom: '0.5rem', fontSize: '1.4rem', fontWeight: 700 }}>
          Grievance Not Found
        </h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.925rem' }}>
          {error || 'The requested issue record does not exist or has been removed from the registry.'}
        </p>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Return to Civic Feed</span>
        </Link>
      </div>
    );
  }

  const isOwner =
    user &&
    complaint.createdBy &&
    (complaint.createdBy._id === user.id || complaint.createdBy._id === user._id);

  const formattedDate = new Date(complaint.createdAt).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const statusKey = (complaint.status || 'pending').toLowerCase();
  const stepIndex = statusKey === 'resolved' ? 3 : statusKey === 'in-progress' ? 2 : 1;

  const backendBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  const fullImageUrl = complaint.imageUrl
    ? complaint.imageUrl.startsWith('http')
      ? complaint.imageUrl
      : `${backendBase}${complaint.imageUrl.startsWith('/') ? '' : '/'}${complaint.imageUrl}`
    : null;

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto' }}>
      {/* Navigation Breadcrumb / Top Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary btn-sm"
          aria-label="Back to previous page"
        >
          <ArrowLeft size={14} />
          <span>Back</span>
        </button>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            onClick={handleShare}
            className="btn btn-secondary btn-sm"
            title="Copy link to this grievance"
          >
            {copied ? <Check size={14} color="#16a34a" /> : <Share2 size={14} />}
            <span>{copied ? 'Link Copied' : 'Share Issue'}</span>
          </button>

          {isOfficer && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="btn btn-secondary btn-sm"
            >
              <ShieldCheck size={14} color="var(--color-accent)" />
              <span>Update Status</span>
            </button>
          )}

          {isOwner && complaint.status === 'resolved' && (
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="btn btn-primary btn-sm"
            >
              <Star size={14} />
              <span>{complaint.feedbackGiven ? 'Edit Rating' : 'Rate Resolution'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Details Card */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '2rem' }}>
        {/* Header Badges */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="badge badge-category">
              {getCategoryIcon(complaint.category)}
              <span>{complaint.category}</span>
            </span>
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
          </div>

          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--color-text-subtle)',
              fontFamily: 'var(--font-mono)',
              backgroundColor: 'var(--color-surface-subtle)',
              padding: '0.2rem 0.55rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
            }}
          >
            TICKET #{complaint._id.slice(-8).toUpperCase()}
          </div>
        </div>

        {/* Title */}
        <h1
          style={{
            fontSize: '1.85rem',
            fontWeight: 800,
            lineHeight: 1.3,
            color: 'var(--color-primary-950)',
            letterSpacing: '-0.025em',
            marginBottom: '1.25rem',
          }}
        >
          {complaint.title}
        </h1>

        {/* 3-Step Lifecycle Workflow Tracker */}
        <div className="workflow-tracker">
          <div className="workflow-line">
            <div
              className="workflow-line-fill"
              style={{
                width: stepIndex === 3 ? '100%' : stepIndex === 2 ? '50%' : '0%',
              }}
            />
          </div>

          {/* Step 1 */}
          <div className={`workflow-step ${stepIndex >= 1 ? (stepIndex > 1 ? 'completed' : 'active') : ''}`}>
            <div className="workflow-node">
              {stepIndex > 1 ? <Check size={16} /> : '1'}
            </div>
            <span className="workflow-label">1. Reported</span>
          </div>

          {/* Step 2 */}
          <div className={`workflow-step ${stepIndex >= 2 ? (stepIndex > 2 ? 'completed' : 'active') : ''}`}>
            <div className="workflow-node">
              {stepIndex > 2 ? <Check size={16} /> : '2'}
            </div>
            <span className="workflow-label">2. Crew Dispatched</span>
          </div>

          {/* Step 3 */}
          <div className={`workflow-step ${stepIndex >= 3 ? 'completed' : ''}`}>
            <div className="workflow-node">
              {stepIndex >= 3 ? <Check size={16} /> : '3'}
            </div>
            <span className="workflow-label">3. Resolved & Verified</span>
          </div>
        </div>

        {/* Meta Info Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.25rem',
            fontSize: '0.8125rem',
            color: 'var(--color-text-subtle)',
            padding: '0.875rem 1.125rem',
            backgroundColor: 'var(--color-surface-subtle)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.75rem',
            border: '1px solid var(--color-border)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MapPin size={15} color="var(--color-accent)" /> Locality: <strong style={{ color: 'var(--color-text-main)' }}>{complaint.area}</strong>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={15} /> Filed: {formattedDate}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <User size={15} /> Reporter: {complaint.createdBy?.name || 'Citizen'}
          </span>
        </div>

        {/* Grievance Description */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h2
            style={{
              fontSize: '0.875rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.5rem',
              color: 'var(--color-text-subtle)',
            }}
          >
            Description of Grievance
          </h2>
          <p
            style={{
              lineHeight: 1.7,
              color: 'var(--color-text-main)',
              fontSize: '0.975rem',
              whiteSpace: 'pre-line',
            }}
          >
            {complaint.description}
          </p>
        </div>

        {/* Photo Evidence Gallery with Lightbox trigger */}
        {fullImageUrl && (
          <div style={{ marginBottom: '1.75rem' }}>
            <h2
              style={{
                fontSize: '0.875rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.5rem',
                color: 'var(--color-text-subtle)',
              }}
            >
              Photographic Evidence
            </h2>
            <div
              onClick={() => setLightboxOpen(true)}
              style={{
                position: 'relative',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                border: '1px solid var(--color-border)',
                backgroundColor: '#0f172a',
                maxHeight: '440px',
                cursor: 'zoom-in',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Click to view full screen"
            >
              <img
                src={fullImageUrl}
                alt={complaint.title}
                style={{
                  width: '100%',
                  maxHeight: '440px',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '12px',
                  right: '12px',
                  backgroundColor: 'rgba(15, 23, 42, 0.75)',
                  color: '#ffffff',
                  padding: '0.35rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  backdropFilter: 'blur(4px)',
                }}
              >
                <Maximize2 size={13} />
                <span>Enlarge Photo</span>
              </div>
            </div>
          </div>
        )}

        {/* Upvote & Urgency Bar */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={handleUpvote}
              className={`upvote-button ${complaint.hasUpvoted ? 'upvoted' : ''}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
            >
              <ThumbsUp size={15} fill={complaint.hasUpvoted ? 'currentColor' : 'none'} />
              <span>{complaint.upvotes || 0} Upvotes</span>
            </button>
            <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)' }}>
              {complaint.hasUpvoted
                ? 'You endorsed this issue for priority repair.'
                : 'Upvote to raise urgency score and municipal visibility.'}
            </span>
          </div>

          {complaint.priorityScore !== undefined && (
            <div
              style={{
                fontSize: '0.8125rem',
                color: 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <Flame size={15} color="#ea580c" />
              <span>
                Algorithmic Urgency Index: <strong style={{ color: 'var(--color-text-main)' }}>{complaint.priorityScore}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Official Response & Remarks Section */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-primary-50)',
              color: 'var(--color-primary-900)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck size={20} color="var(--color-accent)" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary-900)' }}>
              Official Municipal Response & Statement
            </h2>
          </div>
        </div>

        {complaint.officerRemark ? (
          <div
            style={{
              backgroundColor: 'var(--color-primary-50)',
              border: '1px solid var(--color-accent-border)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8125rem',
                color: 'var(--color-primary-900)',
                marginBottom: '0.5rem',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <span>
                <strong>Assigned Authority:</strong> {complaint.assignedOfficer?.name || 'Municipal Officer'} ({complaint.assignedOfficer?.department || 'Operations Bureau'})
              </span>
              {complaint.officerRemarkUpdatedAt && (
                <span style={{ color: 'var(--color-text-subtle)' }}>
                  Statement Recorded: {new Date(complaint.officerRemarkUpdatedAt).toLocaleDateString()}
                </span>
              )}
            </div>
            <p style={{ color: 'var(--color-text-main)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
              {complaint.officerRemark}
            </p>
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-subtle)', fontSize: '0.875rem' }}>
            No official officer statement has been recorded yet. The grievance is currently queued for triage by the municipal zonal officer.
          </p>
        )}
      </div>

      {/* Citizen Feedback Rating Section */}
      {complaint.feedbackGiven && (
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
            <CheckCircle2 size={20} color="#16a34a" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Citizen Resolution Satisfaction</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={20}
                color={complaint.feedbackRating >= star ? '#eab308' : '#cbd5e1'}
                fill={complaint.feedbackRating >= star ? '#eab308' : 'none'}
              />
            ))}
            <span style={{ fontWeight: 700, color: 'var(--color-text-main)', marginLeft: '0.35rem' }}>
              {complaint.feedbackRating} / 5 Satisfaction
            </span>
          </div>

          {complaint.feedbackComment && (
            <div
              style={{
                backgroundColor: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '0.875rem 1.125rem',
                fontSize: '0.875rem',
                color: 'var(--color-text-muted)',
                fontStyle: 'italic',
                marginTop: '0.75rem',
              }}
            >
              "{complaint.feedbackComment}"
            </div>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && fullImageUrl && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxOpen(false)}
          style={{ zIndex: 100 }}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={fullImageUrl}
              alt={complaint.title}
              style={{
                maxWidth: '90vw',
                maxHeight: '85vh',
                objectFit: 'contain',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-xl)',
              }}
            />
            <button
              onClick={() => setLightboxOpen(false)}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: 'none',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              <X size={20} />
              <span>Close</span>
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showStatusModal && (
        <StatusUpdateModal
          complaint={complaint}
          onClose={() => setShowStatusModal(false)}
          onUpdate={handleOfficerUpdate}
        />
      )}

      {showFeedbackModal && (
        <FeedbackModal
          complaint={complaint}
          onClose={() => setShowFeedbackModal(false)}
          onSubmit={handleCitizenFeedback}
        />
      )}
    </div>
  );
};

export default ComplaintDetailPage;
