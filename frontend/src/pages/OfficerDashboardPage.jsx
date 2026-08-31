import React, { useState, useEffect, useCallback } from 'react';
import { getComplaints, updateComplaintStatus, getComplaintStats, exportComplaintsCSV } from '../api/complaints';
import { getAllUsers, updateUserRole } from '../api/auth';
import { getOfficerDailyBriefing } from '../api/ai';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import StatusUpdateModal from '../components/StatusUpdateModal';
import { TableSkeleton } from '../components/SkeletonLoader';
import {
  ShieldAlert,
  Sparkles,
  Download,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Star,
  RefreshCw,
  Edit,
  Layers,
  Inbox,
  ShieldCheck,
  Bot,
  Users,
  UserCheck,
  UserX,
  ChevronDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── Manage Officers Tab (admin only) ────────────────────────────────────────

const ManageOfficersTab = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [departmentInputs, setDepartmentInputs] = useState({});

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllUsers();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    try {
      const dept = departmentInputs[userId] || '';
      await updateUserRole(userId, newRole, dept);
      await fetchUsers();
    } catch (err) {
      setError(err.message || 'Failed to update role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const roleBadgeStyle = (role) => {
    if (role === 'admin') return { backgroundColor: '#f3e8ff', color: '#7e22ce', border: '1px solid #d8b4fe' };
    if (role === 'officer') return { backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' };
    return { backgroundColor: 'var(--color-surface-subtle)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' };
  };

  if (loading) return <TableSkeleton rows={6} />;

  return (
    <div>
      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
          {users.length} registered user{users.length !== 1 ? 's' : ''}
        </div>
        <button onClick={fetchUsers} className="btn btn-secondary btn-sm" title="Refresh list">
          <RefreshCw size={14} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Current Role</th>
              <th>Department</th>
              <th>Joined</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              const isAdmin = u.role === 'admin';
              const isOfficer = u.role === 'officer';
              const isUpdating = updatingId === u.id;

              return (
                <tr key={u.id}>
                  <td style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{u.name}</td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)' }}>{u.email}</td>
                  <td>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.625rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        ...roleBadgeStyle(u.role),
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                    {u.department || '—'}
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)', whiteSpace: 'nowrap' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {isSelf || isAdmin ? (
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', fontStyle: 'italic' }}>
                        {isSelf ? 'You' : 'Admin'}
                      </span>
                    ) : isOfficer ? (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleRoleChange(u.id, 'citizen')}
                        disabled={isUpdating}
                        title="Revoke officer access — demote to citizen"
                        style={{ color: '#b91c1c', borderColor: '#fca5a5' }}
                      >
                        <UserX size={13} />
                        <span>{isUpdating ? 'Updating...' : 'Revoke Officer'}</span>
                      </button>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Department (optional)"
                          value={departmentInputs[u.id] || ''}
                          onChange={(e) =>
                            setDepartmentInputs((prev) => ({ ...prev, [u.id]: e.target.value }))
                          }
                          style={{
                            padding: '0.3rem 0.625rem',
                            fontSize: '0.8125rem',
                            width: '180px',
                          }}
                        />
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleRoleChange(u.id, 'officer')}
                          disabled={isUpdating}
                          title="Promote to officer — grants dashboard access"
                        >
                          <UserCheck size={13} />
                          <span>{isUpdating ? 'Updating...' : 'Make Officer'}</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── Main Dashboard Component ─────────────────────────────────────────────────

const OfficerDashboardPage = () => {
  const { isAdmin } = useAuth();

  // Tab: 'triage' | 'officers'
  const [activeTab, setActiveTab] = useState('triage');

  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  // AI Briefing state
  const [briefing, setBriefing] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');

  // Status modal state
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, complaintsData] = await Promise.all([
        getComplaintStats(),
        getComplaints({
          status: filterStatus !== 'all' ? filterStatus : undefined,
          priority: filterPriority !== 'all' ? filterPriority : undefined,
          limit: 50,
          sort: 'priority',
        }),
      ]);
      setStats(statsData);
      setComplaints(complaintsData.data || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority]);

  useEffect(() => {
    if (activeTab === 'triage') {
      fetchDashboardData();
    }
  }, [fetchDashboardData, activeTab]);

  // Generate AI Officer Daily Briefing
  const handleGenerateAiBriefing = async () => {
    setLoadingAi(true);
    setAiError('');
    try {
      const data = await getOfficerDailyBriefing();
      setBriefing(data);
    } catch (err) {
      setAiError(err.message || 'Failed to generate AI briefing.');
    } finally {
      setLoadingAi(false);
    }
  };

  // Export CSV
  const handleExportCSV = async () => {
    try {
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      if (filterPriority !== 'all') params.priority = filterPriority;
      await exportComplaintsCSV(params);
    } catch (err) {
      alert('Failed to export CSV: ' + err.message);
    }
  };

  const handleStatusUpdate = async (id, payload) => {
    await updateComplaintStatus(id, payload);
    fetchDashboardData();
  };

  const tabButtonStyle = (tab) => ({
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 700,
    borderRadius: 'var(--radius-md)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    transition: 'all 0.15s ease',
    backgroundColor: activeTab === tab ? 'var(--color-primary-900)' : 'transparent',
    color: activeTab === tab ? '#ffffff' : 'var(--color-text-muted)',
  });

  return (
    <div>
      {/* Header & Actions */}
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
              <ShieldAlert size={20} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary-950)', letterSpacing: '-0.025em' }}>
                Officer Operations Center
              </h1>
            </div>
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.925rem' }}>
            Municipal triage queue, priority dispatching, resolution records, and AI intelligence synthesis.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            onClick={handleGenerateAiBriefing}
            className="btn btn-primary"
            disabled={loadingAi}
            title="Generate AI daily intelligence summary of active complaints"
          >
            <Sparkles size={16} />
            <span>{loadingAi ? 'Synthesizing Queue...' : 'AI Daily Briefing'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="btn btn-secondary"
            title="Export filtered grievances as CSV spreadsheet"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Tab Nav (admin sees both tabs, officers only see triage) */}
      {isAdmin && (
        <div
          style={{
            display: 'flex',
            gap: '0.25rem',
            marginBottom: '1.5rem',
            backgroundColor: 'var(--color-surface-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.25rem',
            width: 'fit-content',
          }}
        >
          <button style={tabButtonStyle('triage')} onClick={() => setActiveTab('triage')}>
            <ShieldCheck size={15} />
            Complaint Triage
          </button>
          <button style={tabButtonStyle('officers')} onClick={() => setActiveTab('officers')}>
            <Users size={15} />
            Manage Officers
          </button>
        </div>
      )}

      {/* ── Manage Officers Tab ── */}
      {activeTab === 'officers' && isAdmin && <ManageOfficersTab />}

      {/* ── Complaint Triage Tab ── */}
      {activeTab === 'triage' && (
        <>
          {/* KPI Stats Grid */}
          {stats && (
            <div className="grid-cols-4" style={{ marginBottom: '1.75rem' }}>
              <div className="stat-box">
                <div className="stat-content">
                  <span className="stat-label">Total Grievances</span>
                  <span className="stat-value">{stats.total || 0}</span>
                  <span className="stat-subtext">All time registered</span>
                </div>
                <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-surface-subtle)', color: 'var(--color-text-muted)' }}>
                  <Layers size={20} />
                </div>
              </div>

              <div className="stat-box">
                <div className="stat-content">
                  <span className="stat-label" style={{ color: '#b45309' }}>
                    Pending Triage
                  </span>
                  <span className="stat-value" style={{ color: '#d97706' }}>
                    {stats.pending || 0}
                  </span>
                  <span className="stat-subtext">Requires officer action</span>
                </div>
                <div className="stat-icon-wrapper" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
                  <Clock size={20} />
                </div>
              </div>

              <div className="stat-box">
                <div className="stat-content">
                  <span className="stat-label" style={{ color: '#b91c1c' }}>
                    Overdue (&gt;3 Days)
                  </span>
                  <span className="stat-value" style={{ color: '#dc2626' }}>
                    {stats.overdue || 0}
                  </span>
                  <span className="stat-subtext">High priority SLA warning</span>
                </div>
                <div className="stat-icon-wrapper" style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}>
                  <AlertTriangle size={20} />
                </div>
              </div>

              <div className="stat-box">
                <div className="stat-content">
                  <span className="stat-label" style={{ color: '#15803d' }}>
                    Citizen Satisfaction
                  </span>
                  <span className="stat-value" style={{ color: '#15803d' }}>
                    {stats.satisfaction?.averageRating || '0.0'}
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-subtle)', fontWeight: 500 }}> / 5</span>
                  </span>
                  <span className="stat-subtext">Resolution ratings</span>
                </div>
                <div className="stat-icon-wrapper" style={{ backgroundColor: '#fefce8', color: '#eab308' }}>
                  <Star size={20} fill="#eab308" />
                </div>
              </div>
            </div>
          )}

          {/* AI Daily Briefing Output Memo */}
          {aiError && <div className="alert alert-error">{aiError}</div>}

          {briefing && (
            <div
              className="card"
              style={{
                marginBottom: '2rem',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-accent-border)',
                boxShadow: '0 4px 12px -2px rgba(37, 99, 235, 0.08)',
                padding: '1.5rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  borderBottom: '1px solid var(--color-border)',
                  paddingBottom: '0.75rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-primary-50)',
                      color: 'var(--color-primary-900)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Bot size={16} color="var(--color-accent)" />
                  </div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary-900)' }}>
                    Municipal Officer Executive Intelligence Briefing
                  </h2>
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-text-subtle)',
                    fontFamily: 'var(--font-mono)',
                    backgroundColor: 'var(--color-surface-subtle)',
                    padding: '0.2rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  Engine: {briefing.provider || 'Civic AI'} • Generated: {new Date(briefing.generatedAt).toLocaleTimeString()}
                </span>
              </div>

              <div
                style={{
                  fontSize: '0.9375rem',
                  lineHeight: 1.7,
                  color: 'var(--color-text-main)',
                  whiteSpace: 'pre-line',
                }}
              >
                {briefing.summary}
              </div>
            </div>
          )}

          {/* Triage Table Controls */}
          <div
            className="card"
            style={{
              padding: '1rem 1.25rem',
              marginBottom: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.8125rem', color: 'var(--color-text-main)' }}>
                <Filter size={15} color="var(--color-accent)" />
                <span>Triage Filters:</span>
              </div>

              <select
                className="form-select"
                style={{ width: 'auto', padding: '0.45rem 2rem 0.45rem 0.75rem', fontSize: '0.8125rem' }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter queue by status"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Triage</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>

              <select
                className="form-select"
                style={{ width: 'auto', padding: '0.45rem 2rem 0.45rem 0.75rem', fontSize: '0.8125rem' }}
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                aria-label="Filter queue by priority"
              >
                <option value="all">All Priorities</option>
                <option value="critical">Critical Priority</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>

            <button
              onClick={() => fetchDashboardData()}
              className="btn btn-secondary btn-sm"
              title="Refresh Queue"
            >
              <RefreshCw size={14} />
              <span>Refresh Queue</span>
            </button>
          </div>

          {/* Triage Data Table */}
          {loading ? (
            <TableSkeleton rows={8} />
          ) : complaints.length === 0 ? (
            <div
              className="card"
              style={{
                textAlign: 'center',
                padding: '3.5rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: '#f0fdf4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#16a34a',
                  marginBottom: '0.75rem',
                }}
              >
                <CheckCircle2 size={26} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
                Queue Clean & Up to Date
              </h3>
              <p style={{ color: 'var(--color-text-subtle)', marginTop: '0.25rem', fontSize: '0.875rem' }}>
                No complaints currently match the selected triage filters.
              </p>
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Issue & Locality</th>
                    <th>Category</th>
                    <th>Upvotes</th>
                    <th>Reported</th>
                    <th>Officer Remark</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td style={{ maxWidth: '280px' }}>
                        <Link
                          to={`/complaints/${item._id}`}
                          style={{ fontWeight: 700, color: 'var(--color-text-main)', display: 'block', textDecoration: 'none' }}
                          className="complaint-title"
                        >
                          {item.title}
                        </Link>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)', marginTop: '2px' }}>
                          {item.area}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-category">{item.category}</span>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: '0.8125rem',
                            fontWeight: 700,
                            color: 'var(--color-text-main)',
                            backgroundColor: 'var(--color-surface-subtle)',
                            padding: '0.2rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {item.upvotes || 0}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8125rem', color: 'var(--color-text-subtle)', whiteSpace: 'nowrap' }}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ maxWidth: '220px', fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                        {item.officerRemark ? (
                          <span
                            title={item.officerRemark}
                            style={{
                              display: 'inline-block',
                              maxWidth: '200px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.officerRemark}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-text-light)', fontStyle: 'italic' }}>None</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          onClick={() => setSelectedComplaint(item)}
                          className="btn btn-secondary btn-sm"
                          title="Update status and official remark"
                        >
                          <Edit size={13} />
                          <span>Update</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Status & Remarks Modal */}
          {selectedComplaint && (
            <StatusUpdateModal
              complaint={selectedComplaint}
              onClose={() => setSelectedComplaint(null)}
              onUpdate={handleStatusUpdate}
            />
          )}
        </>
      )}
    </div>
  );
};

export default OfficerDashboardPage;
