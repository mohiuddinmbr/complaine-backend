import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Landmark, User, ShieldCheck, ArrowRight } from 'lucide-react';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [department, setDepartment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please provide name, email, and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);

    try {
      const user = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        department: role === 'officer' ? department.trim() : undefined,
      });

      if (user.role === 'officer' || user.role === 'admin') {
        navigate('/officer-dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '2rem auto' }}>
      <div className="card" style={{ padding: '2rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary-900)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '0.875rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <Landmark size={24} />
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-primary-950)', letterSpacing: '-0.02em' }}>
            Create Civic Account
          </h1>
          <p style={{ color: 'var(--color-text-subtle)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Join the municipal transparency platform to report or triage issues
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Role Selection Cards */}
          <div className="form-group">
            <label className="form-label">Select Account Type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.35rem' }}>
              <div
                onClick={() => setRole('citizen')}
                style={{
                  padding: '0.875rem',
                  border: `2px solid ${role === 'citizen' ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  backgroundColor: role === 'citizen' ? 'var(--color-primary-50)' : 'var(--color-surface)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'center',
                }}
              >
                <div style={{ color: role === 'citizen' ? 'var(--color-accent)' : 'var(--color-text-subtle)', marginBottom: '0.35rem' }}>
                  <User size={20} style={{ margin: '0 auto' }} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text-main)' }}>
                  Citizen
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-subtle)', marginTop: '0.2rem' }}>
                  Report & upvote
                </div>
              </div>

              <div
                onClick={() => setRole('officer')}
                style={{
                  padding: '0.875rem',
                  border: `2px solid ${role === 'officer' ? 'var(--color-accent)' : 'var(--color-border)'}`,
                  backgroundColor: role === 'officer' ? 'var(--color-primary-50)' : 'var(--color-surface)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'center',
                }}
              >
                <div style={{ color: role === 'officer' ? 'var(--color-accent)' : 'var(--color-text-subtle)', marginBottom: '0.35rem' }}>
                  <ShieldCheck size={20} style={{ margin: '0 auto' }} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text-main)' }}>
                  Officer
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-subtle)', marginTop: '0.2rem' }}>
                  Triage & resolve
                </div>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="jane@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Min. 6 characters"
              value={password}
              minLength={6}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <div className="form-helper">
              <span>At least 6 characters required</span>
            </div>
          </div>

          {role === 'officer' && (
            <div className="form-group">
              <label className="form-label">Department / Municipal Agency</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Public Works, Sanitation Dept, Water Authority"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={submitting}
            style={{ marginTop: '1.5rem' }}
          >
            {submitting ? 'Registering Account...' : 'Complete Registration'}
          </button>
        </form>

        <div
          style={{
            textAlign: 'center',
            marginTop: '1.5rem',
            fontSize: '0.875rem',
            color: 'var(--color-text-muted)',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-accent)', fontWeight: 700 }}>
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
