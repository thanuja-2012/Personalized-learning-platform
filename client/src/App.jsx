import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Sync token changes
  useEffect(() => {
    if (token) {
      fetchUserProfile(token);
    } else {
      setUser(null);
      setProfile(null);
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = async (authToken) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setProfile(data.profile);
      } else {
        setToken(null);
      }
    } catch (err) {
      console.error('Failed to sync session with backend:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (authToken, loggedInUser) => {
    setUser(loggedInUser);
    setToken(authToken);
  };

  const handleLogout = () => {
    setToken(null);
  };

  const handleRefreshProfile = () => {
    if (token) {
      fetchUserProfile(token);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '1rem',
        background: '#0a0b10'
      }}>
        <div className="spinner" style={{
          width: '50px',
          height: '50px',
          border: '3px solid rgba(99, 102, 241, 0.1)',
          borderTopColor: '#6366f1',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Loading SkillForge...</p>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-container">
      {user ? (
        <>
          <Navbar user={user} profile={profile} onLogout={handleLogout} />
          <main className="main-content">
            {user.role === 'student' && (
              <StudentDashboard token={token} user={user} profile={profile} refreshProfile={handleRefreshProfile} />
            )}
            {user.role === 'mentor' && (
              <MentorDashboard token={token} user={user} profile={profile} refreshProfile={handleRefreshProfile} />
            )}
            {user.role === 'admin' && (
              <AdminDashboard token={token} user={user} profile={profile} refreshProfile={handleRefreshProfile} />
            )}
          </main>
        </>
      ) : (
        <Auth onLogin={handleLogin} />
      )}
    </div>
  );
}
