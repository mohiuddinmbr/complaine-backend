import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { Landmark, ShieldCheck, HeartHandshake } from 'lucide-react';

import HomePage from './pages/HomePage';
import ComplaintDetailPage from './pages/ComplaintDetailPage';
import CreateComplaintPage from './pages/CreateComplaintPage';
import MyComplaintsPage from './pages/MyComplaintsPage';
import OfficerDashboardPage from './pages/OfficerDashboardPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app-container">
          <Navbar />

          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Citizen Protected Routes */}
              <Route
                path="/new-complaint"
                element={
                  <ProtectedRoute>
                    <CreateComplaintPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-complaints"
                element={
                  <ProtectedRoute>
                    <MyComplaintsPage />
                  </ProtectedRoute>
                }
              />

              {/* Officer / Admin Protected Route */}
              <Route
                path="/officer-dashboard"
                element={
                  <ProtectedRoute requireOfficer={true}>
                    <OfficerDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="site-footer">
            <div className="site-footer-inner">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-primary-900)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Landmark size={15} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.875rem', color: 'var(--color-primary-950)' }}>
                    CivicConnect Redressal Portal
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                    Official Municipal Transparency & Infrastructure Redressal System
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.75rem',
                    color: '#166534',
                    backgroundColor: '#dcfce7',
                    padding: '0.2rem 0.6rem',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 600,
                  }}
                >
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: '#16a34a',
                    }}
                  />
                  <span>Registry Operational</span>
                </div>

                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-subtle)' }}>
                  © {new Date().getFullYear()} Municipal E-Governance Bureau
                </span>
              </div>
            </div>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
