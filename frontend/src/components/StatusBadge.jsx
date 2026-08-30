import React from 'react';

const StatusBadge = ({ status }) => {
  const statusKey = (status || 'pending').toLowerCase();
  
  const labels = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    resolved: 'Resolved',
  };

  const cssClass = {
    pending: 'badge-pending',
    'in-progress': 'badge-in-progress',
    resolved: 'badge-resolved',
  }[statusKey] || 'badge-pending';

  return (
    <span className={`badge ${cssClass}`}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{labels[statusKey] || status}</span>
    </span>
  );
};

export default StatusBadge;
