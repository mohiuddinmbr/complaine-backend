import React from 'react';
import {
  Search,
  RotateCcw,
  X,
  SlidersHorizontal,
  Construction,
  Trash2,
  Droplet,
  Zap,
  HelpCircle,
  Layers,
} from 'lucide-react';

const CATEGORIES = [
  { label: 'All Issues', value: 'all', icon: Layers },
  { label: 'Road', value: 'Road', icon: Construction },
  { label: 'Garbage', value: 'Garbage', icon: Trash2 },
  { label: 'Water', value: 'Water', icon: Droplet },
  { label: 'Electricity', value: 'Electricity', icon: Zap },
  { label: 'Other', value: 'Other', icon: HelpCircle },
];

const STATUSES = [
  { label: 'All Lifecycle Statuses', value: 'all' },
  { label: 'Pending Review', value: 'pending' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Resolved', value: 'resolved' },
];

const PRIORITIES = [
  { label: 'All Priority Levels', value: 'all' },
  { label: 'Critical Priority', value: 'Critical' },
  { label: 'High Priority', value: 'High' },
  { label: 'Medium Priority', value: 'Medium' },
  { label: 'Low Priority', value: 'Low' },
];

const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Highest Priority First', value: 'priority' },
  { label: 'Most Upvoted', value: 'upvotes' },
  { label: 'Oldest First', value: 'oldest' },
];

const FilterBar = ({ filters, onFilterChange, onReset }) => {
  const handleChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const activeFilterCount = [
    filters.search ? 1 : 0,
    filters.category && filters.category !== 'all' ? 1 : 0,
    filters.status && filters.status !== 'all' ? 1 : 0,
    filters.priority && filters.priority !== 'all' ? 1 : 0,
    filters.sort && filters.sort !== 'newest' ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const currentCategory = filters.category || 'all';

  return (
    <div
      className="card"
      style={{
        padding: '1.25rem',
        marginBottom: '1.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Category Quick Pills */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.25rem',
          scrollbarWidth: 'none',
        }}
      >
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = currentCategory === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => handleChange('category', cat.value)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8125rem',
                fontWeight: isActive ? 700 : 500,
                border: `1px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
                backgroundColor: isActive ? 'var(--color-primary-900)' : 'var(--color-surface)',
                color: isActive ? '#ffffff' : 'var(--color-text-muted)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all var(--transition-fast)',
              }}
            >
              <Icon size={14} color={isActive ? '#ffffff' : 'currentColor'} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search and Reset Row */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.875rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-subtle)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '2.5rem', paddingRight: filters.search ? '2.5rem' : '0.875rem' }}
            placeholder="Search grievances by keywords, street address, locality, or problem description..."
            value={filters.search || ''}
            onChange={(e) => handleChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => handleChange('search', '')}
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-light)',
                padding: '0.2rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Clear search query"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          onClick={onReset}
          className={`btn ${activeFilterCount > 0 ? 'btn-secondary' : 'btn-ghost'}`}
          title="Reset all search filters"
          style={{ whiteSpace: 'nowrap' }}
          disabled={activeFilterCount === 0}
        >
          <RotateCcw size={14} />
          <span>Reset</span>
          {activeFilterCount > 0 && (
            <span
              style={{
                background: 'var(--color-primary-900)',
                color: '#fff',
                borderRadius: '9999px',
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '0.1rem 0.45rem',
                marginLeft: '0.2rem',
              }}
            >
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Filter Dropdowns Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '0.75rem',
        }}
      >
        <div>
          <select
            className="form-select"
            value={filters.status || 'all'}
            onChange={(e) => handleChange('status', e.target.value)}
            aria-label="Filter by lifecycle status"
          >
            {STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            className="form-select"
            value={filters.priority || 'all'}
            onChange={(e) => handleChange('priority', e.target.value)}
            aria-label="Filter by priority level"
          >
            {PRIORITIES.map((pri) => (
              <option key={pri.value} value={pri.value}>
                {pri.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            className="form-select"
            value={filters.sort || 'newest'}
            onChange={(e) => handleChange('sort', e.target.value)}
            aria-label="Sort issues list"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
