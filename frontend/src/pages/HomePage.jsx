import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getComplaints, toggleUpvote, getComplaintStats } from '../api/complaints';
import ComplaintCard from '../components/ComplaintCard';
import FilterBar from '../components/FilterBar';
import { CardSkeleton } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';
import {
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  Inbox,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Layers,
} from 'lucide-react';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination & filter state
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    status: 'all',
    priority: 'all',
    sort: 'newest',
    page: 1,
  });
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch summary stats
  const fetchStats = async () => {
    try {
      const data = await getComplaintStats();
      setStats(data);
    } catch (err) {
      console.warn('Could not load summary stats:', err.message);
    }
  };

  // Fetch complaints list with current filters
  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: filters.page,
        limit: 9,
        sort: filters.sort,
      };

      if (filters.search) params.search = filters.search;
      if (filters.category && filters.category !== 'all') params.category = filters.category;
      if (filters.status && filters.status !== 'all') params.status = filters.status;
      if (filters.priority && filters.priority !== 'all') params.priority = filters.priority;

      const res = await getComplaints(params);
      setComplaints(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.totalCount || 0);
    } catch (err) {
      setError(err.message || 'Failed to fetch complaints.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // Handle optimistic upvoting
  const handleUpvote = async (id) => {
    if (!isAuthenticated) {
      alert('Please log in or sign up to upvote civic complaints.');
      return;
    }

    // Optimistic UI update
    setComplaints((prev) =>
      prev.map((item) => {
        if (item._id === id) {
          const nextUpvoted = !item.hasUpvoted;
          return {
            ...item,
            hasUpvoted: nextUpvoted,
            upvotes: nextUpvoted ? item.upvotes + 1 : Math.max(0, item.upvotes - 1),
          };
        }
        return item;
      })
    );

    try {
      const updated = await toggleUpvote(id);
      // Sync with server response
      setComplaints((prev) =>
        prev.map((item) => (item._id === id ? { ...item, ...updated } : item))
      );
    } catch (err) {
      console.error('Failed to toggle upvote:', err.message);
      // Revert if error
      fetchComplaints();
    }
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      status: 'all',
      priority: 'all',
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <div>
      {/* Hero Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1.5rem',
          marginBottom: '2.25rem',
          paddingBottom: '0.5rem',
        }}
      >
        <div style={{ maxWidth: '700px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--color-primary-900)',
              backgroundColor: 'var(--color-primary-50)',
              border: '1px solid var(--color-accent-border)',
              padding: '0.25rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              marginBottom: '0.875rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#16a34a',
                boxShadow: '0 0 0 2px rgba(22, 163, 74, 0.2)',
              }}
            />
            <span>Official Civic Registry & Grievance Feed</span>
          </div>

          <h1
            style={{
              fontSize: '2.25rem',
              fontWeight: 800,
              color: 'var(--color-primary-950)',
              letterSpacing: '-0.035em',
              lineHeight: 1.15,
            }}
          >
            Public Grievances & Infrastructure Tracker
          </h1>
          <p
            style={{
              color: 'var(--color-text-muted)',
              marginTop: '0.625rem',
              fontSize: '1rem',
              lineHeight: 1.6,
            }}
          >
            Report community defects in your neighborhood, track municipal repairs with live status updates, and upvote priority public works.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {isAuthenticated && (
            <Link to="/my-complaints" className="btn btn-secondary btn-lg">
              <Layers size={16} />
              <span>My Grievances</span>
            </Link>
          )}

          <Link to="/new-complaint" className="btn btn-primary btn-lg">
            <PlusCircle size={18} />
            <span>Report New Issue</span>
          </Link>
        </div>
      </div>

      {/* Quick Stats KPI Grid */}
      {stats && (
        <div className="grid-cols-4" style={{ marginBottom: '1.75rem' }}>
          {/* Total */}
          <div className="stat-box">
            <div className="stat-content">
              <span className="stat-label">Total Reported</span>
              <span className="stat-value">{stats.total || 0}</span>
              <span className="stat-subtext">Registered citywide</span>
            </div>
            <div
              className="stat-icon-wrapper"
              style={{ backgroundColor: 'var(--color-surface-subtle)', color: 'var(--color-text-muted)' }}
            >
              <Layers size={20} />
            </div>
          </div>

          {/* Pending */}
          <div className="stat-box">
            <div className="stat-content">
              <span className="stat-label" style={{ color: '#b45309' }}>
                Pending Review
              </span>
              <span className="stat-value" style={{ color: '#b45309' }}>
                {stats.pending || 0}
              </span>
              <span className="stat-subtext">Awaiting department triage</span>
            </div>
            <div
              className="stat-icon-wrapper"
              style={{ backgroundColor: '#fef3c7', color: '#d97706' }}
            >
              <Clock size={20} />
            </div>
          </div>

          {/* Resolved */}
          <div className="stat-box">
            <div className="stat-content">
              <span className="stat-label" style={{ color: '#15803d' }}>
                Resolved Issues
              </span>
              <span className="stat-value" style={{ color: '#16a34a' }}>
                {stats.resolved || 0}
              </span>
              <span className="stat-subtext">Completed & inspected</span>
            </div>
            <div
              className="stat-icon-wrapper"
              style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}
            >
              <CheckCircle2 size={20} />
            </div>
          </div>

          {/* Critical Priority */}
          <div className="stat-box">
            <div className="stat-content">
              <span className="stat-label" style={{ color: '#b91c1c' }}>
                Critical Priority
              </span>
              <span className="stat-value" style={{ color: '#dc2626' }}>
                {stats.critical || 0}
              </span>
              <span className="stat-subtext">Urgent safety hazards</span>
            </div>
            <div
              className="stat-icon-wrapper"
              style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}
            >
              <AlertCircle size={20} />
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search Bar */}
      <FilterBar
        filters={filters}
        onFilterChange={(newFilters) => setFilters({ ...newFilters, page: 1 })}
        onReset={handleResetFilters}
      />

      {/* Error Banner */}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Feed List or Skeleton Loaders */}
      {loading ? (
        <div className="grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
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
          <h3
            style={{
              fontSize: '1.2rem',
              fontWeight: 700,
              color: 'var(--color-text-main)',
              letterSpacing: '-0.015em',
            }}
          >
            No Grievances Matching Filters
          </h3>
          <p style={{ marginTop: '0.35rem', maxWidth: '400px', fontSize: '0.9rem' }}>
            Try resetting your search query or adjusting your category and status filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="btn btn-secondary"
            style={{ marginTop: '1.25rem' }}
          >
            Clear Filter Selection
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              marginBottom: '1rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--color-text-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>
              Showing {complaints.length} of {totalCount} total registered grievances
            </span>
          </div>

          <div className="grid-cols-3">
            {complaints.map((complaint) => (
              <ComplaintCard
                key={complaint._id}
                complaint={complaint}
                onUpvote={handleUpvote}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.75rem',
                marginTop: '2.5rem',
              }}
            >
              <button
                className="btn btn-secondary btn-sm"
                disabled={filters.page <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
                aria-label="Previous page"
              >
                <ChevronLeft size={14} />
                <span>Previous</span>
              </button>

              <span
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: 'var(--color-text-muted)',
                  padding: '0.35rem 0.85rem',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                Page {filters.page} of {totalPages}
              </span>

              <button
                className="btn btn-secondary btn-sm"
                disabled={filters.page >= totalPages}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                aria-label="Next page"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
