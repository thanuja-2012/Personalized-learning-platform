import React, { useState } from 'react';
import { Mail, Lock, User, Shield, BookOpen, KeyRound } from 'lucide-react';

export default function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    if (isRegister) {
      const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,12}$/;
      if (!passwordRegex.test(password)) {
        setError('Password should be strictly 8 to 12 characters including a uppercase letter, a special symbol and a number');
        setLoading(false);
        return;
      }
    }

    const url = isRegister ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister ? { email, password, name, role } : { email, password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (response.ok) {
        onLogin(data.token, data.user);
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Network connection error. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  const handleFreeAccountClick = async () => {
    setError('');
    setLoading(true);
    setIsRegister(false);
    
    // Set credentials
    const targetEmail = 'abc@gmail.com';
    const targetPassword = '12345678';
    setEmail(targetEmail);
    setPassword(targetPassword);

    try {
      // Direct login request
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: targetEmail, password: targetPassword })
      });

      const data = await response.json();
      if (response.ok) {
        onLogin(data.token, data.user);
      } else {
        setError(data.error || 'Failed to login with default account');
      }
    } catch (err) {
      setError('Network connection error. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Decorative Rings */}
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
        top: '-10%',
        left: '-10%',
        zIndex: -1
      }}></div>
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)',
        bottom: '-10%',
        right: '-10%',
        zIndex: -1
      }}></div>

      <div className="glass-card" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '2.5rem',
        animation: 'fadeIn 0.5s ease-out forwards'
      }}>
        {/* Logo and Greeting */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem', textAlign: 'center' }}>
          <div style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
            marginBottom: '1rem'
          }}>
            <BookOpen size={28} color="white" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.25rem' }}>
            <span className="gradient-text">SkillForge</span> Portal
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            {isRegister ? 'Create your career account' : 'Sign in to forge your learning path'}
          </p>
        </div>

        {/* Free Account Quick Login Button */}
        <button
          type="button"
          onClick={handleFreeAccountClick}
          disabled={loading}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)',
            border: '1px solid rgba(168, 85, 247, 0.4)',
            color: '#c084fc',
            padding: '0.85rem',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s ease',
            boxShadow: '0 0 15px rgba(168, 85, 247, 0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(168, 85, 247, 0.25) 0%, rgba(99, 102, 241, 0.25) 100%)';
            e.currentTarget.style.boxShadow = '0 0 25px rgba(168, 85, 247, 0.3)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(99, 102, 241, 0.15) 100%)';
            e.currentTarget.style.boxShadow = '0 0 15px rgba(168, 85, 247, 0.1)';
            e.currentTarget.style.transform = 'none';
          }}
        >
          <KeyRound size={18} />
          🚀 Click Free Account (abc@gmail.com)
        </button>

        <div style={{ display: 'flex', alignItems: 'center', margin: '0 0 1.5rem 0' }}>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.08)' }}></div>
          <span style={{ padding: '0 0.75rem', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Or Credentials</span>
          <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.08)' }}></div>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#f87171',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            fontWeight: 500,
            marginBottom: '1.25rem',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                required
              />
              {emailFocused && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: '0',
                  right: '0',
                  marginTop: '6px',
                  background: '#ffffff',
                  color: '#000000',
                  border: '2px solid #000000',
                  borderRadius: '8px',
                  padding: '0.6rem 0.85rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                  zIndex: 99
                }}>
                  Enter your email ID
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
                required
              />
              {passwordFocused && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: '0',
                  right: '0',
                  marginTop: '6px',
                  background: '#ffffff',
                  color: '#000000',
                  border: '2px solid #000000',
                  borderRadius: '8px',
                  padding: '0.65rem 0.9rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  lineHeight: '1.4',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                  zIndex: 99
                }}>
                  Password should be strictly 8 to 12 characters including a uppercase letter, a special symbol and a number
                </div>
              )}
            </div>
          </div>

          {isRegister && (
            <div className="form-group">
              <label className="form-label">Register As</label>
              <div style={{ position: 'relative' }}>
                <Shield size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <select
                  className="form-input"
                  style={{ paddingLeft: '2.5rem', appearance: 'none', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="student">Student / Learner</option>
                  <option value="mentor">Professional Mentor</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* Toggle Mode */}
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#6366f1',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isRegister ? 'Sign In' : 'Register Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
