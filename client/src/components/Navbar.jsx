import React from 'react';
import { Flame, LogOut, Award, Shield, User, BookOpen } from 'lucide-react';

export default function Navbar({ user, profile, onLogout }) {
  return (
    <nav style={{
      background: 'rgba(15, 17, 26, 0.75)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '1rem 5%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
    }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
        <div style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(99, 102, 241, 0.4)'
        }}>
          <BookOpen size={20} color="white" />
        </div>
        <span className="gradient-text" style={{
          fontSize: '1.4rem',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          background: 'linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>SkillForge</span>
      </div>

      {/* Profile & Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        {user.role === 'student' && profile && (
          <>
            {/* XP and Level display */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255, 255, 255, 0.04)', padding: '0.4rem 0.8rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <Award size={15} color="#a855f7" />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c084fc' }}>{profile.skill_level}</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.15)' }}>|</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#94a3b8' }}>{profile.xp} XP</span>
            </div>

            {/* Daily Streak */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(245, 158, 11, 0.1)', padding: '0.4rem 0.8rem', borderRadius: '20px', border: '1px solid rgba(245, 158, 11, 0.2)' }} title="Learning Streak">
              <Flame size={16} color="#f59e0b" fill="#f59e0b" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fbbf24' }}>{profile.streak} Days</span>
            </div>
          </>
        )}

        {/* User profile identifier */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: user.role === 'admin' ? 'rgba(239, 68, 68, 0.15)' : user.role === 'mentor' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.15)',
            border: `1px solid ${user.role === 'admin' ? '#ef4444' : user.role === 'mentor' ? '#10b981' : '#6366f1'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {user.role === 'admin' || user.role === 'mentor' ? (
              <Shield size={14} color={user.role === 'admin' ? '#ef4444' : '#10b981'} />
            ) : (
              <User size={14} color="#6366f1" />
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</span>
            <span style={{ fontSize: '0.7rem', color: varColor(user.role), textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>{user.role}</span>
          </div>
        </div>

        {/* Logout */}
        <button 
          onClick={onLogout}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            cursor: 'pointer',
            padding: '0.5rem',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.background = 'transparent' }}
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </nav>
  );
}

function varColor(role) {
  if (role === 'admin') return '#ef4444';
  if (role === 'mentor') return '#10b981';
  return '#6366f1';
}
