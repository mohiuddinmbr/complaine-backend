import React from 'react';

const PriorityBadge = ({ priority }) => {
  if (!priority) return null;

  const key = priority.toLowerCase();
  const cssClass = {
    critical: 'badge-priority-critical',
    high: 'badge-priority-high',
    medium: 'badge-priority-medium',
    low: 'badge-priority-low',
  }[key] || 'badge-priority-low';

  return (
    <span className={`badge ${cssClass}`}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
};

export default PriorityBadge;
