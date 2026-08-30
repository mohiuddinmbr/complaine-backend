import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Landmark, PlusCircle, FileText, ShieldAlert, LogIn, UserPlus, LogOut, Menu, X, Compass } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, isOfficer, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
          <div className="navbar-brand-icon">
            <Landmark size={20} />
          </div>
          <div className="navbar-brand-text">
            <span className="navbar-brand-title">CivicConnect</span>
            <span className="navbar-brand-subtitle">Public Grievance Portal</span>
          </div>
        </Link>

        {/* Mobile toggle button */}
        <button
          type="button"
          className="navbar-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Navigation links (Desktop + Responsive Drawer) */}
        <nav className={`navbar-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <NavLink
            to="/"
            end
            onClick={closeMobileMenu}
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            <Compass size={16} />
            <span>Civic Feed</span>
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink
                to="/new-complaint"
                onClick={closeMobileMenu}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <PlusCircle size={16} />
                <span>Report Issue</span>
              </NavLink>

              <NavLink
                to="/my-complaints"
                onClick={closeMobileMenu}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <FileText size={16} />
                <span>My Reports</span>
              </NavLink>
            </>
          )}

          {isOfficer && (
            <NavLink
              to="/officer-dashboard"
              onClick={closeMobileMenu}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <ShieldAlert size={16} />
              <span>Officer Operations</span>
            </NavLink>
          )}

          <div className="nav-actions-group" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            {isAuthenticated ? (
              <>
                <div className="user-profile-badge">
                  <span>{user?.name}</span>
                  <span className={`user-role-pill ${user?.role === 'officer' ? 'officer' : user?.role === 'admin' ? 'admin' : ''}`}>
                    {user?.role}
                  </span>
                </div>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Log out of session">
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Link to="/login" onClick={closeMobileMenu} className="btn btn-secondary btn-sm">
                  <LogIn size={14} />
                  <span>Sign In</span>
                </Link>
                <Link to="/signup" onClick={closeMobileMenu} className="btn btn-primary btn-sm">
                  <UserPlus size={14} />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
