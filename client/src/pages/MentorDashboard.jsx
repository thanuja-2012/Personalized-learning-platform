import React, { useState, useEffect } from 'react';
import { MessageSquare, CheckCircle, Clock, ChevronRight, User, Mail, Award } from 'lucide-react';

export default function MentorDashboard({ token, user, profile, refreshProfile }) {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replies, setReplies] = useState([]);
  const [replyMsg, setReplyMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/support/tickets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTicket = async (ticket) => {
    setSelectedTicket(ticket);
    try {
      const res = await fetch(`/api/support/tickets/${ticket.id}/replies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setReplies(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyMsg) return;
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: replyMsg })
      });
      if (res.ok) {
        setReplyMsg('');
        // Refresh replies
        handleSelectTicket(selectedTicket);
        fetchTickets();
        refreshProfile(); // Update mentor XP / stats
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openTickets = tickets.filter(t => t.status === 'open');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved');

  return (
    <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
      {/* Mentor Hero Section */}
      <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Mentor Support Command Center</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Respond to student queries, resolve active tickets, and unlock support badges.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <Award size={18} color="#10b981" />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#34d399' }}>Mentor XP: {profile?.xp}</span>
        </div>
      </div>

      <div className="grid-2-1">
        {/* Left column: Ticket details or listings */}
        <div className="glass-card">
          {selectedTicket ? (
            <div>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', marginBottom: '1.5rem' }} 
                onClick={() => setSelectedTicket(null)}
              >
                ← Back to Ticket Queue
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{selectedTicket.subject}</h3>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'block', marginBottom: '0.5rem' }}>
                    Opened by: <strong>{selectedTicket.student_name}</strong> ({selectedTicket.student_email})
                  </span>
                </div>
                <span className={`badge ${selectedTicket.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>
                  {selectedTicket.status}
                </span>
              </div>

              {/* Chat replies */}
              <div style={{
                maxHeight: '380px',
                overflowY: 'auto',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '12px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                marginBottom: '1.5rem',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Student Description:</span>
                  <p style={{ fontSize: '0.9rem', color: '#e2e8f0', marginTop: '0.25rem', whiteSpace: 'pre-wrap' }}>{selectedTicket.description}</p>
                </div>

                {replies.map(reply => {
                  const isMe = reply.sender_id === user.id;
                  const isBot = reply.sender_id === 0;
                  return (
                    <div key={reply.id} style={{
                      alignSelf: isBot ? 'center' : isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '85%',
                      background: isBot ? 'rgba(99,102,241,0.05)' : isMe ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                      border: `1px solid ${isBot ? 'rgba(99,102,241,0.1)' : isMe ? 'rgba(16,185,129,0.25)' : 'rgba(255, 255, 255, 0.05)'}`,
                      borderRadius: '12px',
                      padding: '0.75rem 1rem',
                      textAlign: isBot ? 'center' : 'left'
                    }}>
                      <span style={{ fontSize: '0.7rem', color: isMe ? '#34d399' : '#94a3b8', display: 'block', fontWeight: 700 }}>
                        {reply.sender_name}
                      </span>
                      <p style={{ fontSize: '0.85rem', color: '#f8fafc', marginTop: '0.2rem' }}>{reply.message}</p>
                    </div>
                  );
                })}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Provide support reply. Submitting will resolve ticket..."
                  value={replyMsg}
                  onChange={(e) => setReplyMsg(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary">
                  Send & Resolve
                </button>
              </form>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Active Support Ticket Queue</h3>
              
              <div className="list-group">
                {tickets.map(t => (
                  <div 
                    key={t.id} 
                    className="list-item" 
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleSelectTicket(t)}
                  >
                    <div>
                      <h5 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{t.subject}</h5>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Student: {t.student_name} ({t.student_email})
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span className={`badge ${t.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>
                        {t.status}
                      </span>
                      <ChevronRight size={16} color="#64748b" />
                    </div>
                  </div>
                ))}

                {tickets.length === 0 && !loading && (
                  <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
                    No support tickets found in system. Rest easy!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Queue overview stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Queue Metrics</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(245, 158, 11, 0.05)', padding: '0.85rem 1.1rem', borderRadius: '10px', border: '1px solid rgba(245,158,11,0.1)' }}>
                <span style={{ fontSize: '0.9rem', color: '#fbbf24', fontWeight: 500 }}>Awaiting Reply</span>
                <strong style={{ fontSize: '1.3rem', color: '#fbbf24' }}>{openTickets.length}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(16, 185, 129, 0.05)', padding: '0.85rem 1.1rem', borderRadius: '10px', border: '1px solid rgba(16,185,129,0.1)' }}>
                <span style={{ fontSize: '0.9rem', color: '#34d399', fontWeight: 500 }}>Resolved Tickets</span>
                <strong style={{ fontSize: '1.3rem', color: '#34d399' }}>{resolvedTickets.length}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
