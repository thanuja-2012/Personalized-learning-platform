import React, { useState, useEffect } from 'react';
import { Shield, Users, CreditCard, HelpCircle, HardDrive, RefreshCw } from 'lucide-react';

export default function AdminDashboard({ token, user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to fetch admin stats');
      }
    } catch (err) {
      setError('Network connection error. Is backend server online?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
      {/* Admin Hero Header */}
      <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Administration Control Console</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Monitor system metrics, platform revenues, ticket workloads, and server statuses.</p>
        </div>
        <button 
          className="btn btn-secondary" 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          onClick={fetchAdminStats}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spin-anim' : ''} />
          Refresh Stats
        </button>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '1rem', borderRadius: '12px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {/* Analytics Grid */}
      <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(99,102,241,0.2)' }}>
            <Users size={24} color="#6366f1" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Total Registered</span>
            <strong style={{ fontSize: '1.6rem' }}>{loading ? '...' : stats?.users_total} Users</strong>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '0.1rem' }}>
              {stats?.students_total} Students | {stats?.mentors_total} Mentors
            </span>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(16,185,129,0.2)' }}>
            <CreditCard size={24} color="#10b981" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Simulated Revenue</span>
            <strong style={{ fontSize: '1.6rem', color: '#10b981' }}>
              {loading ? '...' : `$${stats?.total_revenue?.toFixed(2)}`}
            </strong>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '0.1rem' }}>
              From Course & Topic billing
            </span>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245,158,11,0.2)' }}>
            <HelpCircle size={24} color="#f59e0b" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Support Tickets</span>
            <strong style={{ fontSize: '1.6rem', color: '#fbbf24' }}>{loading ? '...' : stats?.open_tickets} Pending</strong>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginTop: '0.1rem' }}>
              Awaiting mentor response
            </span>
          </div>
        </div>
      </div>

      {/* Database & System Log status */}
      <div className="grid-2">
        <div className="glass-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HardDrive size={20} color="#6366f1" />
            Database Engine Health
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Database Type</span>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>SQLite 3 (Self-Contained File)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>File Name</span>
              <span style={{ fontWeight: 600, fontSize: '0.9rem', fontFamily: 'monospace' }}>server/skillforge.db</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Operational Status</span>
              <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.9rem' }}>ONLINE / CONNECTED</span>
            </div>
          </div>
        </div>

        <div className="glass-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={20} color="#a855f7" />
            Admin Security Audit
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
            All operations are executed within the sandboxed environment. Changes to databases are recorded locally. In-memory session tokens expire automatically on browser close.
          </p>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', color: '#64748b' }}>
            Current session ID: <code style={{ color: '#a5b4fc' }}>{token?.substring(0, 15)}...</code>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1.2s linear infinite;
        }
      `}</style>
    </div>
  );
}
