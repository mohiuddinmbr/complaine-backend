import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import {
  ThumbsUp,
  MapPin,
  Calendar,
  MessageSquare,
  Star,
  ChevronRight,
  ShieldCheck,
  Zap,
  Droplet,
  Trash2,
  Construction,
  HelpCircle,
  Flame,
} from 'lucide-react';

const getCategoryIcon = (category) => {
  switch ((category || '').toLowerCase()) {
    case 'road':
      return <Construction size={12} />;
    case 'garbage':
      return <Trash2 size={12} />;
    case 'water':
      return <Droplet size={12} />;
    case 'electricity':
      return <Zap size={12} />;
    default:
      return <HelpCircle size={12} />;
  }
};

const getCategoryClass = (category) => {
  const cat = (category || 'other').toLowerCase();
  if (['road', 'garbage', 'water', 'electricity'].includes(cat)) {
    return `badge-category-${cat}`;
  }
  return 'badge-category';
};

const formatTimeAgo = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now - date;
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
};

const ComplaintCard = ({
  complaint,
  onUpvote,
  onOpenFeedback,
  showFeedbackPrompt = false,
}) => {
  const {
    _id,
    title,
    description,
    category,
    area,
    status,
    priority,
    priorityScore,
    upvotes = 0,
    hasUpvoted,
    imageUrl,
    createdAt,
    officerRemark,
    feedbackGiven,
    feedbackRating,
    feedbackPending,
  } = complaint;

  const timeAgo = formatTimeAgo(createdAt);

  return (
    <article className="card complaint-card">
      <div>
        {/* Top Badges Row */}
        <div className="complaint-header">
          <div className="complaint-badges">
            <span className={`badge ${getCategoryClass(category)}`}>
              {getCategoryIcon(category)}
              <span>{category}</span>
            </span>
            <StatusBadge status={status} />
            <PriorityBadge priority={priority} />
          </div>

          {priorityScore !== undefined && priorityScore > 0 && (
            <div
              title={`Algorithmic Urgency Score: ${priorityScore}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem',
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: priorityScore >= 70 ? '#b91c1c' : '#c2410c',
                backgroundColor: priorityScore >= 70 ? '#fef2f2' : '#fff7ed',
                border: `1px solid ${priorityScore >= 70 ? '#fecaca' : '#fed7aa'}`,
                padding: '0.15rem 0.45rem',
                borderRadius: 'var(--radius-full)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <Flame size={11} />
              <span>{priorityScore}</span>
            </div>
          )}
        </div>

        {/* Title */}
        <Link to={`/complaints/${_id}`}>
          <h3 className="complaint-title">{title}</h3>
        </Link>

        {/* Truncated Description */}
        <p className="complaint-desc">{description}</p>

        {/* Thumbnail Preview */}
        {imageUrl && (
          <div
            style={{
              marginBottom: '0.875rem',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              height: '150px',
              backgroundColor: '#f1f5f9',
              border: '1px solid var(--color-border)',
            }}
          >
            <img
              src={
                imageUrl.startsWith('http')
                  ? imageUrl
                  : `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`
              }
              alt={title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.3s ease',
              }}
              onError={(e) => {
                if (e.currentTarget.parentElement) {
                  e.currentTarget.parentElement.style.display = 'none';
                }
              }}
            />
          </div>
        )}

        {/* Metadata: Location & Relative Date */}
        <div className="complaint-meta">
          <span className="complaint-meta-item" title={`Location: ${area}`}>
            <MapPin size={13} color="var(--color-primary-600)" />
            <span>{area}</span>
          </span>
          <span style={{ color: 'var(--color-border-strong)' }}>•</span>
          <span className="complaint-meta-item" title={`Reported on ${new Date(createdAt).toLocaleString()}`}>
            <Calendar size={13} />
            <span>{timeAgo}</span>
          </span>
        </div>

        {/* Officer Remark Callout */}
        {officerRemark && (
          <div
            style={{
              backgroundColor: 'var(--color-primary-50)',
              border: '1px solid var(--color-accent-border)',
              borderLeft: '3px solid var(--color-accent)',
              padding: '0.625rem 0.75rem',
              borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
              fontSize: '0.8125rem',
              marginBottom: '0.875rem',
            }}
          >
            <div
              style={{
                fontWeight: 700,
                color: 'var(--color-primary-900)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.725rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              <ShieldCheck size={13} color="var(--color-accent)" />
              <span>Official Officer Statement</span>
            </div>
            <p
              style={{
                color: 'var(--color-text-main)',
                marginTop: '0.2rem',
                lineHeight: 1.45,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                fontSize: '0.8125rem',
              }}
            >
              {officerRemark}
            </p>
          </div>
        )}

        {/* Citizen Rating Display */}
        {feedbackGiven && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#b45309',
              backgroundColor: '#fefce8',
              border: '1px solid #fef08a',
              padding: '0.2rem 0.55rem',
              borderRadius: 'var(--radius-full)',
              marginBottom: '0.75rem',
            }}
          >
            <Star size={12} fill="#eab308" color="#eab308" />
            <span>Resolution Rating: {feedbackRating} / 5</span>
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="complaint-footer">
        <button
          onClick={() => onUpvote && onUpvote(_id)}
          className={`upvote-button ${hasUpvoted ? 'upvoted' : ''}`}
          title={hasUpvoted ? 'You upvoted this grievance' : 'Upvote to raise community priority'}
          aria-label={`Upvote issue, current count: ${upvotes}`}
        >
          <ThumbsUp size={13} fill={hasUpvoted ? 'currentColor' : 'none'} />
          <span>{upvotes}</span>
        </button>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {showFeedbackPrompt && feedbackPending && onOpenFeedback && (
            <button
              onClick={() => onOpenFeedback(complaint)}
              className="btn btn-primary btn-sm"
            >
              Rate Resolution
            </button>
          )}

          <Link to={`/complaints/${_id}`} className="btn btn-secondary btn-sm">
            <span>View Dossier</span>
            <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ComplaintCard;
