import React, { useState, useEffect } from 'react';
import { 
  BookOpen, ClipboardList, Award, MessageSquare, Flame, CheckCircle, 
  Lock, ShoppingCart, HelpCircle, Briefcase, ChevronRight, Play, RefreshCw
} from 'lucide-react';

const topicImages = {
  'fullstack-react': '/images/react_frontend.png',
  'fullstack-node': '/images/node_backend.png',
  'fullstack-db': '/images/database_storage.png',
  'datascience-python': '/images/python_basics.png',
  'datascience-pandas': '/images/pandas_wrangling.png',
  'datascience-ml': '/images/machine_learning.png',
  'devops-docker': '/images/docker_containers.png',
  'devops-cicd': '/images/cicd_pipelines.png',
  'devops-cloud': '/images/cloud_aws.png',
};

export default function StudentDashboard({ token, user, profile, refreshProfile }) {
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash === 'assessment-quiz') return 'assessment';
    return ['dashboard', 'assessment', 'billing', 'path', 'support', 'motivation', 'careers'].includes(hash) ? hash : 'dashboard';
  });
  
  const [isAssessmentStarted, setIsAssessmentStarted] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash === 'assessment-quiz';
  });

  const [popupMsg, setPopupMsg] = useState(null);
  const [popupImage, setPopupImage] = useState(null);

  // Sync state with browser back/forward URL hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'assessment-quiz') {
        setActiveTab('assessment');
        setIsAssessmentStarted(true);
      } else if (hash === 'assessment') {
        setActiveTab('assessment');
        setIsAssessmentStarted(false);
      } else if (['dashboard', 'billing', 'path', 'support', 'motivation', 'careers'].includes(hash)) {
        setActiveTab(hash);
        setIsAssessmentStarted(false);
      } else {
        setActiveTab('dashboard');
        setIsAssessmentStarted(false);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    
    // Set default hash if not present
    if (!window.location.hash) {
      window.location.hash = 'dashboard';
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Auto-dismiss popup after 5 seconds
  useEffect(() => {
    if (popupMsg) {
      const timer = setTimeout(() => {
        setPopupMsg(null);
        setPopupImage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [popupMsg]);

  const [courses, setCourses] = useState([]);
  const [purchased, setPurchased] = useState([]);
  const [progress, setProgress] = useState([]);
  const [jobs, setJobs] = useState([]);
  
  // Assessment state
  const [assessmentQuestions, setAssessmentQuestions] = useState([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [isAssessmentFinished, setIsAssessmentFinished] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);

  // Tickets state
  const [tickets, setTickets] = useState([]);
  const [newSubject, setNewSubject] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replies, setReplies] = useState([]);
  const [replyMsg, setReplyMsg] = useState('');

  // Daily mini quiz state
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);

  // Certificate Modal State
  const [certCourse, setCertCourse] = useState(null);

  // Fetch initial data
  useEffect(() => {
    fetchCoursesAndPurchases();
    fetchProgress();
    fetchJobs();
    fetchAssessmentQuestions();
    fetchTickets();
  }, []);

  const fetchCoursesAndPurchases = async () => {
    try {
      const cRes = await fetch('/api/billing/courses');
      const coursesData = await cRes.json();
      setCourses(coursesData);

      const pRes = await fetch('/api/billing/purchased', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const purchasedData = await pRes.json();
      setPurchased(purchasedData);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await fetch('/api/progress', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setProgress(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs/match', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAssessmentQuestions = async () => {
    try {
      const res = await fetch('/api/assessment/questions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setAssessmentQuestions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/support/tickets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartAssessment = () => {
    window.location.hash = 'assessment-quiz';
    setIsAssessmentStarted(true);
    setIsAssessmentFinished(false);
    setCurrentQuestionIdx(0);
    setAssessmentAnswers({});
  };

  const handleAnswerSelect = (optionIdx) => {
    const questionId = assessmentQuestions[currentQuestionIdx].id;
    setAssessmentAnswers(prev => ({
      ...prev,
      [questionId]: optionIdx
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < assessmentQuestions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    }
  };

  const handleSubmitAssessment = async () => {
    try {
      const res = await fetch('/api/assessment/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers: assessmentAnswers })
      });
      const data = await res.json();
      setAssessmentResult(data);
      setIsAssessmentFinished(true);
      refreshProfile();
      fetchJobs(); // Recalculate job matches
    } catch (err) {
      console.error(err);
    }
  };

  const handlePurchase = async (courseId, topicId) => {
    try {
      const res = await fetch('/api/billing/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId, topicId })
      });
      if (res.ok) {
        alert('Purchase Successful! Access unlocked.');
        fetchCoursesAndPurchases();
        fetchProgress();
        fetchJobs();
        refreshProfile();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to complete purchase');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleProgress = async (topicId, currentCompleted) => {
    const newCompleted = currentCompleted === 1 ? 0 : 1;
    try {
      const res = await fetch('/api/progress/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ topicId, completed: newCompleted })
      });
      if (res.ok) {
        fetchProgress();
        fetchJobs();
        refreshProfile();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Support Tickets logic
  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newSubject || !newDesc) return;
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subject: newSubject, description: newDesc })
      });
      if (res.ok) {
        setNewSubject('');
        setNewDesc('');
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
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
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Daily mini-quiz questions
  const miniQuizQuestions = [
    { q: "Which programming language is predominantly used to write Express backend routes?", o: ["Python", "PHP", "JavaScript", "Rust"], a: 2 },
    { q: "What React hook is designed to memoize computed values?", o: ["useMemo", "useCallback", "useState", "useRef"], a: 0 },
    { q: "Which DevOps tool is standard for container orchestration?", o: ["Kubernetes", "Docker", "Jenkins", "Ansible"], a: 0 }
  ];

  const handleStartMiniQuiz = () => {
    setQuizStarted(true);
    setQuizFinished(false);
    setQuizAnswers(Array(miniQuizQuestions.length).fill(null));
  };

  const handleMiniQuizAnswer = (qIdx, optIdx) => {
    setQuizAnswers(prev => {
      const next = [...prev];
      next[qIdx] = optIdx;
      return next;
    });
  };

  const handleSubitMiniQuiz = async () => {
    const checkedAnswers = miniQuizQuestions.map((q, idx) => quizAnswers[idx] === q.a);
    try {
      const res = await fetch('/api/motivation/quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ answers: checkedAnswers })
      });
      const data = await res.json();
      setQuizResult(data);
      setQuizFinished(true);
      refreshProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const isTopicOwned = (topicId) => {
    return purchased.some(p => p.topic_id === topicId) || 
      courses.some(c => purchased.some(p => p.course_id === c.id) && c.topics.some(t => t.id === topicId));
  };

  const isCourseOwned = (courseId) => {
    return purchased.some(p => p.course_id === courseId);
  };

  const getTopicProgress = (topicId) => {
    const prog = progress.find(p => p.topic_id === topicId);
    return prog ? prog.completed : 0;
  };

  // Check if course has certificate unlocked (all topics completed)
  const isCourseCompleted = (course) => {
    if (!course.topics || course.topics.length === 0) return false;
    return course.topics.every(t => isTopicOwned(t.id) && getTopicProgress(t.id) === 1);
  };

  // Badge list definitions
  const badgeDefinitions = [
    { code: 'welcome', name: 'Forge Starter', icon: '🛡️', desc: 'Welcome to SkillForge. Account created successfully!' },
    { code: 'assessment-complete', name: 'Assessment Shield', icon: '🧠', desc: 'Completed the 20-question skill assessment.' },
    { code: 'level-beginner', name: 'Rising Apprentice', icon: '🌱', desc: 'Classified at Beginner skill level.' },
    { code: 'level-intermediate', name: 'Adept Craftsman', icon: '⚡', desc: 'Classified at Intermediate skill level.' },
    { code: 'level-advanced', name: 'Grand Master', icon: '👑', desc: 'Classified at Advanced skill level.' },
    { code: 'quiz-master', name: 'Wisdom Collector', icon: '🎓', desc: 'Got a perfect score in a Daily Mini-Quiz.' },
    { code: 'complete-fullstack', name: 'React & Node Archmage', icon: '🌐', desc: 'Completed all topics of Full-Stack Web Development.' },
    { code: 'complete-datascience', name: 'Data Wizard', icon: '📊', desc: 'Completed all topics of Data Science & Python Foundations.' },
    { code: 'complete-devops', name: 'DevOps Emperor', icon: '⚙️', desc: 'Completed all DevOps & System Architecture topics.' },
  ];

  return (
    <div>
      {/* Dynamic Popup Banner (White box, black text) */}
      {popupMsg && (
        <div style={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#ffffff',
          color: '#000000',
          padding: '1.25rem 2rem',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 1px rgba(0,0,0,0.1)',
          border: '2px solid #000000',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.75rem',
          animation: 'slideDownPopup 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          fontFamily: 'var(--font-sans)',
          maxWidth: '90%',
          width: '400px',
          textAlign: 'center'
        }}>
          {popupImage && (
            <div style={{ width: '100%', height: '180px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.1)', marginBottom: '0.25rem' }}>
              <img src={popupImage} alt="Popup Banner" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <span style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.01em' }}>{popupMsg}</span>
          <button 
            onClick={() => { setPopupMsg(null); setPopupImage(null); }}
            style={{
              background: '#000000',
              color: '#ffffff',
              border: 'none',
              padding: '0.4rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700,
              marginTop: '0.5rem',
              width: '100%',
              transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            Dismiss
          </button>
          <style>{`
            @keyframes slideDownPopup {
              from { transform: translate(-50%, -20px); opacity: 0; }
              to { transform: translate(-50%, 0); opacity: 1; }
            }
          `}</style>
        </div>
      )}

      {/* Dynamic Tabs Navigation */}
      <div className="tabs">
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'dashboard' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'dashboard'; 
            setPopupMsg("Welcome to SkillForge! Your learning hub overview."); 
            setPopupImage("https://th.bing.com/th?q=Student+Dashboard+Mobile-App&w=120&h=120&c=1&rs=1&qlt=70&o=7&cb=1&dpr=1.3&pid=InlineBlock&rm=3&mkt=en-IN&cc=IN&setlang=en&adlt=moderate&t=1&mw=247");
          }}
          data-tooltip="Welcome to SkillForge! Your learning hub overview."
        >
          <BookOpen size={18} />
          Unified Dashboard
        </button>
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'assessment' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'assessment'; 
            setPopupMsg("Know your level, upskill in it!"); 
            setPopupImage("https://th.bing.com/th/id/OIP.0f7QCps1Dssq7qBA85K5BwHaEY?w=247&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3");
          }}
          data-tooltip="Know your level, upskill in it!"
        >
          <ClipboardList size={18} />
          Skill Assessment
        </button>
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'billing' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'billing'; 
            setPopupMsg("Learn with precision, Pay with purpose!"); 
            setPopupImage("https://th.bing.com/th/id/OIF.IuBIR8CR5B1H4AnbBNxRxg?w=158&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3");
          }}
          data-tooltip="Learn with precision, Pay with purpose!"
        >
          <ShoppingCart size={18} />
          Topic Billing
        </button>
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'path' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'path'; 
            setPopupMsg("Unlock your milestones, step by step!"); 
            setPopupImage("https://th.bing.com/th/id/OIP.GOPhskTAFEzuMV2tLMpCdAHaE7?w=273&h=182&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3");
          }}
          data-tooltip="Unlock your milestones, step by step!"
        >
          <Play size={18} />
          My Learning Path
        </button>
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'support' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'support'; 
            setPopupMsg("One ticket, endless possibilities!"); 
            setPopupImage("https://th.bing.com/th/id/OIP.fHhSvdJzxWGY3goBCZNFCQHaHa?w=200&h=200&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3");
          }}
          data-tooltip="One ticket, endless possibilities!"
        >
          <MessageSquare size={18} />
          Mentor Tickets
        </button>
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'motivation' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'motivation'; 
            setPopupMsg("Every expert was once a beginner!"); 
            setPopupImage("https://th.bing.com/th/id/OIP.f4mNfcFFKcOdMXFYLEiDJAHaHa?w=170&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3");
          }}
          data-tooltip="Every expert was once a beginner!"
        >
          <Flame size={18} />
          Motivation Engine
        </button>
        <button 
          className={`tab-btn tooltip-btn ${activeTab === 'careers' ? 'active' : ''}`} 
          onClick={() => { 
            window.location.hash = 'careers'; 
            setPopupMsg("From skills to Success"); 
            setPopupImage("https://th.bing.com/th/id/OIP.o0K_8oY7U_GASuo_LKm4OgHaEK?w=309&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3");
          }}
          data-tooltip="From skills to Success"
        >
          <Briefcase size={18} />
          Career Hub
        </button>
      </div>

      {/* 0. UNIFIED DASHBOARD OVERVIEW TAB */}
      {activeTab === 'dashboard' && (
        <div style={{ animation: 'fadeIn 0.3s ease-out', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Welcome Banner */}
          <div className="glass-card" style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            padding: '2rem',
            borderRadius: '16px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
              Hey there! Welcome
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', maxWidth: '600px', lineHeight: 1.6 }}>
              Study your unlocked topics, monitor matching job positions, check mentorship tickets, and test your skills with dynamic tier quizzes.
            </p>
          </div>

          {/* Metrics Overview Grid */}
          <div className="grid-3">
            {/* 1. Skill Tier Card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Skill Assessment</span>
                <h4 style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: '0.5rem', color: '#c084fc' }}>{profile?.skill_level || 'Unassessed'}</h4>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                  {profile?.skill_level === 'Unassessed' ? 'Analyze your skills with a 20-question quiz.' : 'Assess your coding tier to unlock custom jobs.'}
                </p>
              </div>
              <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => { window.location.hash = 'assessment'; }}>
                Manage Assessment
              </button>
            </div>

            {/* 2. Streak & XP Progress Card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Motivation & Streak</span>
                <h4 style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: '0.5rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Flame size={20} fill="#f59e0b" color="#f59e0b" />
                  {profile?.streak} Day Streak
                </h4>
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>
                     <span>Progress: {profile?.xp} XP</span>
                     <span>Level {Math.floor((profile?.xp || 0) / 200) + 1}</span>
                  </div>
                  <div className="progress-bar-bg" style={{ height: '6px' }}>
                    <div className="progress-bar-fill" style={{ width: `${(((profile?.xp || 0) % 200) / 200) * 100}%` }}></div>
                  </div>
                </div>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => { window.location.hash = 'motivation'; }}>
                View Motivation
              </button>
            </div>

            {/* 3. Topics Purchased Card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Unlocked Curriculum</span>
                <h4 style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: '0.5rem' }}>
                  {purchased.filter(p => p.topic_id).length + purchased.filter(p => p.course_id).length * 3} Modules
                </h4>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                  Access specific topics inside React, Pandas, or AWS infrastructure.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }} onClick={() => { window.location.hash = 'billing'; }}>
                  Buy Topics
                </button>
                <button className="btn btn-primary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }} onClick={() => { window.location.hash = 'path'; }}>
                  Study Path
                </button>
              </div>
            </div>
          </div>

          <div className="grid-2">
            {/* Support Tickets overview */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.75rem' }}>Support Ticket Workspace</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {tickets.slice(0, 2).map(t => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{t.subject}</span>
                      <span className={`badge ${t.status === 'resolved' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '0.7rem' }}>
                        {t.status}
                      </span>
                    </div>
                  ))}
                  {tickets.length === 0 && (
                    <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No active tickets. Raise a support request if you need mentor help.</p>
                  )}
                </div>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', alignSelf: 'flex-start' }} onClick={() => { window.location.hash = 'support'; }}>
                Open Tickets Panel
              </button>
            </div>

            {/* Career Hub summary */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.75rem' }}>Intelligent Career Matches</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {jobs.slice(0, 2).map(job => (
                    <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>{job.title}</span>
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{job.company}</span>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: job.skill_match_percent >= 70 ? '#10b981' : '#f59e0b' }}>
                        {job.skill_match_percent}% Match
                      </span>
                    </div>
                  ))}
                  {jobs.length === 0 && (
                    <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Recalculating match criteria. Complete your assessment to list matching positions.</p>
                  )}
                </div>
              </div>
              <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', alignSelf: 'flex-start' }} onClick={() => { window.location.hash = 'careers'; }}>
                Browse Jobs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. SKILL ASSESSMENT TAB */}
      {activeTab === 'assessment' && (
        <div className="glass-card" style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Dynamic Skill Assessment</h2>
          <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>
            Take our intelligence engine's 20-question assessment to classify your programming skills (Beginner, Intermediate, or Advanced) and unlock tailored career recommendations.
          </p>

          {!isAssessmentStarted ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
              <ClipboardList size={64} color="#6366f1" style={{ marginBottom: '1.5rem', opacity: 0.8 }} />
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Ready to analyze your technical tier?</h3>
              <p style={{ color: '#64748b', maxWidth: '500px', margin: '0 auto 1.5rem auto', fontSize: '0.9rem' }}>
                You will be asked 20 questions covering React Frontends, Node.js Backends, Pandas, Databases, and Docker containers. Take your time!
              </p>
              {profile && profile.skill_level !== 'Unassessed' && (
                <div style={{ marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                  Your current tier: <strong style={{ color: '#c084fc' }}>{profile.skill_level}</strong>
                </div>
              )}
              <button className="btn btn-primary" onClick={handleStartAssessment}>
                Take Assessment Quiz
              </button>
            </div>
          ) : isAssessmentFinished ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%)',
                width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto',
                border: '1px solid #10b981'
              }}>
                <Award size={40} color="#10b981" />
              </div>
              <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>Assessment Completed!</h3>
              <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>We have compiled your technical tier based on your scores.</p>
              
              <div className="grid-2" style={{ maxWidth: '600px', margin: '0 auto 2rem auto', textAlign: 'left' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Correct Answers</span>
                  <strong style={{ fontSize: '1.8rem', color: '#6366f1' }}>{assessmentResult?.score} / {assessmentResult?.totalQuestions}</strong>
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Assigned Level</span>
                  <strong style={{ fontSize: '1.8rem', color: '#a855f7' }}>{assessmentResult?.level}</strong>
                </div>
              </div>

              <div style={{ background: 'rgba(99,102,241,0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(99,102,241,0.15)', maxWidth: '600px', margin: '0 auto 2rem auto', textAlign: 'left' }}>
                <h4 style={{ color: '#a5b4fc', marginBottom: '0.5rem', fontWeight: 600 }}>Personalized Recommendation:</h4>
                <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6 }}>
                  {assessmentResult?.level === 'Beginner' && 'We recommend starting with the HTML/React Frontend Essentials topic inside "Full-Stack Web Development" and Python Basics inside "Data Science". Build your core foundations first!'}
                  {assessmentResult?.level === 'Intermediate' && 'You possess a solid understanding. We recommend unlocking the Express Backend APIs topic and Pandas & Data Wrangling. Start linking your interfaces to servers.'}
                  {assessmentResult?.level === 'Advanced' && 'Impressive skills! We recommend diving into DevOps: Docker Containers & CI/CD Pipelines, and advanced SQL database structures. Build robust automation systems.'}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => { window.location.hash = 'assessment'; }}>Back Overview</button>
                <button className="btn btn-primary" onClick={() => { window.location.hash = 'path'; }}>Go to My Path</button>
              </div>
            </div>
          ) : (
            <div>
              {/* Question Progress Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                  Question {currentQuestionIdx + 1} of {assessmentQuestions.length}
                </span>
                <span className="badge badge-info" style={{ textTransform: 'none' }}>
                  Category: {assessmentQuestions[currentQuestionIdx]?.category} ({assessmentQuestions[currentQuestionIdx]?.level})
                </span>
              </div>

              <div className="progress-bar-bg" style={{ marginBottom: '2.5rem', height: '6px' }}>
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${((currentQuestionIdx + 1) / assessmentQuestions.length) * 100}%` }}
                ></div>
              </div>

              {/* Question Content */}
              <div style={{ marginBottom: '2.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', lineHeight: 1.4 }}>
                  {assessmentQuestions[currentQuestionIdx]?.question}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {assessmentQuestions[currentQuestionIdx]?.options.map((option, idx) => {
                    const isSelected = assessmentAnswers[assessmentQuestions[currentQuestionIdx].id] === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleAnswerSelect(idx)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '1.1rem 1.5rem',
                          background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                          border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--border-color)'}`,
                          borderRadius: '12px',
                          color: isSelected ? '#ffffff' : 'var(--text-primary)',
                          fontFamily: 'inherit',
                          fontSize: '0.95rem',
                          fontWeight: isSelected ? 600 : 400,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem'
                        }}
                      >
                        <div style={{
                          width: '24px', height: '24px', borderRadius: '50%', border: `2px solid ${isSelected ? '#6366f1' : '#475569'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700,
                          background: isSelected ? '#6366f1' : 'transparent', color: isSelected ? 'white' : '#64748b'
                        }}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Actions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <button 
                  className="btn btn-secondary" 
                  onClick={handlePrevQuestion}
                  disabled={currentQuestionIdx === 0}
                >
                  Previous
                </button>

                {currentQuestionIdx === assessmentQuestions.length - 1 ? (
                  <button 
                    className="btn btn-accent" 
                    onClick={handleSubmitAssessment}
                    disabled={assessmentAnswers[assessmentQuestions[currentQuestionIdx]?.id] === undefined}
                  >
                    Finish & Submit
                  </button>
                ) : (
                  <button 
                    className="btn btn-primary" 
                    onClick={handleNextQuestion}
                    disabled={assessmentAnswers[assessmentQuestions[currentQuestionIdx]?.id] === undefined}
                  >
                    Next Question
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. TOPIC-BASED BILLING TAB */}
      {activeTab === 'billing' && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Topic-Based Billing Catalog</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
              Why pay for a full course when you only need specific topics? Buy individual topics separately, or unlock full courses to save 20%+ on the complete bundle.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {courses.map(course => {
              const ownedCourse = isCourseOwned(course.id);
              return (
                <div key={course.id} className="glass-card" style={{
                  borderLeft: '4px solid var(--color-primary)',
                  background: 'linear-gradient(180deg, rgba(20, 22, 34, 0.9) 0%, rgba(20, 22, 34, 0.6) 100%)'
                }}>
                  {/* Course Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.3rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {course.title}
                        {ownedCourse && <span className="badge badge-success">Unlocked Bundle</span>}
                      </h3>
                      <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.25rem' }}>{course.description}</p>
                    </div>

                    {!ownedCourse ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>Bundle Price</span>
                          <strong style={{ fontSize: '1.4rem', color: '#10b981' }}>${course.price.toFixed(2)}</strong>
                        </div>
                        <button className="btn btn-primary" onClick={() => handlePurchase(course.id, null)}>
                          Buy Full Course
                        </button>
                      </div>
                    ) : (
                      <div className="badge badge-success" style={{ padding: '0.5rem 1rem' }}>Fully Purchased</div>
                    )}
                  </div>

                  {/* Topics List */}
                  <h4 style={{ fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Topics in this course:</h4>
                  
                  <div className="grid-3">
                    {course.topics.map(topic => {
                      const ownedTopic = isTopicOwned(topic.id);
                      return (
                        <div key={topic.id} style={{
                          background: 'rgba(15, 17, 26, 0.6)',
                          border: `1px solid ${ownedTopic ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-color)'}`,
                          borderRadius: '12px',
                          padding: '1.25rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          position: 'relative',
                        }}>
                          <div>
                            <div style={{ width: '100%', height: '120px', borderRadius: '8px', overflow: 'hidden', marginBottom: '0.75rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                              <img 
                                src={topicImages[topic.id] || '/images/react_frontend.png'} 
                                alt={topic.title} 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            </div>
                            <h5 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem', color: ownedTopic ? '#34d399' : 'white' }}>
                              {topic.title}
                              {ownedTopic && <CheckCircle size={15} color="#10b981" />}
                            </h5>
                            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>{topic.description}</p>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                            <div>
                              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Topic Price</span>
                              <strong style={{ fontSize: '1.1rem', color: ownedTopic ? '#64748b' : '#34d399' }}>${topic.price.toFixed(2)}</strong>
                            </div>
                            
                            {!ownedTopic ? (
                              <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handlePurchase(null, topic.id)}>
                                Buy Topic
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>Unlocked</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. MY LEARNING PATH TAB */}
      {activeTab === 'path' && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>My Personalized Learning Path</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
              Study your unlocked modules, track your progress, and complete topics to earn experience and generate certificates.
            </p>
          </div>

          {/* List of courses with unlocked topics */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {courses.filter(c => c.topics.some(t => isTopicOwned(t.id))).map(course => {
              const completedCourse = isCourseCompleted(course);
              return (
                <div key={course.id} className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{course.title}</h3>
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Learning Track</span>
                    </div>

                    {completedCourse ? (
                      <button 
                        className="btn btn-accent" 
                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                        onClick={() => setCertCourse(course)}
                      >
                        🏆 Generate Certificate
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                        Complete all topics to generate certificate.
                      </span>
                    )}
                  </div>

                  <div className="list-group">
                    {course.topics.map(topic => {
                      const owned = isTopicOwned(topic.id);
                      if (!owned) return null; // Only show owned topics in path
                      
                      const completed = getTopicProgress(topic.id) === 1;

                      return (
                        <div key={topic.id} className="list-item" style={{
                          borderLeft: `3px solid ${completed ? 'var(--color-success)' : 'var(--color-warning)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1.25rem',
                          justifyContent: 'space-between',
                          width: '100%'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1 }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(255,255,255,0.05)' }}>
                              <img 
                                src={topicImages[topic.id] || '/images/react_frontend.png'} 
                                alt={topic.title} 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            </div>
                            <div>
                              <h5 style={{ fontSize: '0.95rem', fontWeight: 600, color: completed ? '#10b981' : 'white' }}>{topic.title}</h5>
                              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem' }}>{topic.description}</p>
                            </div>
                          </div>

                          <button 
                            className={`btn ${completed ? 'btn-secondary' : 'btn-primary'}`}
                            style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                            onClick={() => handleToggleProgress(topic.id, completed ? 1 : 0)}
                          >
                            {completed ? '✓ Completed' : 'Mark Complete (+50 XP)'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {courses.filter(c => c.topics.some(t => isTopicOwned(t.id))).length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                <BookOpen size={48} color="#64748b" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No topics unlocked yet!</h4>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Head over to the Topic Billing tab to purchase specific topics and start learning.</p>
                <button className="btn btn-primary" onClick={() => { window.location.hash = 'billing'; }}>Browse Catalog</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. MENTOR SUPPORT TICKETS TAB */}
      {activeTab === 'support' && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="grid-2-1">
            {/* Left side: Ticket List / Selected Ticket */}
            <div className="glass-card">
              {selectedTicket ? (
                <div>
                  <button className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', marginBottom: '1.5rem' }} onClick={() => setSelectedTicket(null)}>
                    ← Back to Tickets List
                  </button>

                  <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{selectedTicket.subject}</h3>
                  <span className={`badge ${selectedTicket.status === 'resolved' ? 'badge-success' : 'badge-warning'}`} style={{ marginBottom: '1.5rem' }}>
                    {selectedTicket.status}
                  </span>

                  {/* Messages container */}
                  <div style={{
                    maxHeight: '350px',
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
                      return (
                        <div key={reply.id} style={{
                          alignSelf: isMe ? 'flex-end' : 'flex-start',
                          maxWidth: '80%',
                          background: isMe ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                          border: `1px solid ${isMe ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.05)'}`,
                          borderRadius: '12px',
                          padding: '0.75rem 1rem'
                        }}>
                          <span style={{ fontSize: '0.7rem', color: isMe ? '#a5b4fc' : '#94a3b8', display: 'block', fontWeight: 600 }}>{reply.sender_name}</span>
                          <p style={{ fontSize: '0.85rem', color: '#f8fafc', marginTop: '0.2rem' }}>{reply.message}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply form */}
                  <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Type reply to mentor..."
                      value={replyMsg}
                      onChange={(e) => setReplyMsg(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-primary">Send</button>
                  </form>
                </div>
              ) : (
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Support Ticket Workspace</h3>
                  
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
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Opened: {new Date(t.created_at).toLocaleDateString()}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span className={`badge ${t.status === 'resolved' ? 'badge-success' : 'badge-warning'}`}>
                            {t.status}
                          </span>
                          <ChevronRight size={16} color="#64748b" />
                        </div>
                      </div>
                    ))}

                    {tickets.length === 0 && (
                      <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748b' }}>
                        No support tickets opened. Raise a question on the right.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right side: Open a Ticket */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Raise Ticket with Mentor</h3>
              
              <form onSubmit={handleCreateTicket}>
                <div className="form-group">
                  <label className="form-label">Subject / Issue Topic</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. React hook rendering issue"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Explain your problem</label>
                  <textarea
                    className="form-input"
                    style={{ minHeight: '120px', resize: 'vertical', fontFamily: 'inherit' }}
                    placeholder="Provide detailed description of what code breaks or questions you have."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    required
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Submit Support Ticket
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 5. MOTIVATION TAB */}
      {activeTab === 'motivation' && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="grid-2-1" style={{ marginBottom: '2rem' }}>
            {/* Level & Streak Stats */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Forge Experience Engine</h2>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Maintain streaks, level up, and complete mini-quizzes to accumulate XP.</p>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>XP Level Progression</span>
                  <span style={{ fontSize: '0.85rem', color: '#c084fc', fontWeight: 600 }}>{profile?.xp} Total XP</span>
                </div>
                {/* Visual Level indicator: Level = floor(xp / 200) + 1 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.4rem' }}>
                  <span>Level {Math.floor((profile?.xp || 0) / 200) + 1}</span>
                  <span>{((profile?.xp || 0) % 200)} / 200 XP to next level</span>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${(((profile?.xp || 0) % 200) / 200) * 100}%` }}></div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ background: 'rgba(245, 158, 11, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifycontent: 'center', border: '1px solid rgba(245,158,11,0.2)', paddingLeft: '0.9rem' }}>
                    <Flame size={24} color="#f59e0b" fill="#f59e0b" />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Daily Streak</span>
                    <strong style={{ fontSize: '1.2rem', color: '#fbbf24' }}>{profile?.streak} Active Days</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Mini Quiz for Motivation */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Daily Mini-Quiz</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Boost your learning! Answer 3 brief questions to instantly earn up to 45 XP and the "Wisdom Collector" badge.</p>

              {!quizStarted ? (
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleStartMiniQuiz}>
                  Take Quick Mini-Quiz
                </button>
              ) : quizFinished ? (
                <div style={{ textAlign: 'center' }}>
                  <Award size={36} color="#a855f7" style={{ marginBottom: '0.5rem' }} />
                  <h4 style={{ fontWeight: 600 }}>Quiz Finished!</h4>
                  <p style={{ fontSize: '1.1rem', color: '#10b981', margin: '0.5rem 0' }}>Score: {quizResult?.score} / 3 Correct</p>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.5rem' }}>Earned +{quizResult?.xpReward} XP!</p>
                  <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setQuizStarted(false)}>
                    Close Quiz
                  </button>
                </div>
              ) : (
                <div>
                  {miniQuizQuestions.map((mq, idx) => (
                    <div key={idx} style={{ marginBottom: '1.25rem', borderBottom: idx < 2 ? '1px solid rgba(255,255,255,0.05)' : 'none', paddingBottom: '0.75rem' }}>
                      <h5 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>{idx+1}. {mq.q}</h5>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                        {mq.o.map((opt, oIdx) => {
                          const selected = quizAnswers[idx] === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleMiniQuizAnswer(idx, oIdx)}
                              style={{
                                padding: '0.4rem',
                                background: selected ? 'rgba(99,102,241,0.15)' : 'rgba(0,0,0,0.15)',
                                border: `1px solid ${selected ? '#6366f1' : 'rgba(255,255,255,0.05)'}`,
                                borderRadius: '6px',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                textAlign: 'left',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', padding: '0.5rem' }} 
                    onClick={handleSubitMiniQuiz}
                    disabled={quizAnswers.includes(null)}
                  >
                    Submit Mini-Quiz
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Badges Cabinet */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Achievements Cabinet</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.25rem' }}>
              {badgeDefinitions.map(badge => {
                const unlocked = profile?.badges.includes(badge.code);
                return (
                  <div 
                    key={badge.code} 
                    className={`achievement-card ${unlocked ? 'unlocked' : ''}`}
                    title={badge.desc}
                  >
                    <span className="achievement-icon">{badge.icon}</span>
                    <strong style={{ fontSize: '0.9rem', color: unlocked ? 'white' : '#64748b', display: 'block', marginBottom: '0.25rem' }}>
                      {badge.name}
                    </strong>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                      {unlocked ? 'Unlocked!' : 'Locked'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. CAREERS / JOB MATCHING TAB */}
      {activeTab === 'careers' && (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Skill-to-Job Intelligent Matching</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
              Our engine compares your level (<strong>{profile?.skill_level || 'Unassessed'}</strong>) and your completed skills to active jobs. View matches and missing skills.
            </p>
          </div>

          <div className="grid-2">
            {jobs.map(job => {
              const levelMatch = job.level_match;
              const skillMatchPercent = job.skill_match_percent;
              
              return (
                <div key={job.id} className="glass-card" style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.5rem'
                }}>
                  <div>
                    {/* Job Card Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{job.title}</h3>
                        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{job.company}</span>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <span className="badge badge-info">{job.required_level}</span>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1rem' }}>{job.description}</p>

                    {/* Skill Match Indicator */}
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                        <span style={{ color: '#94a3b8' }}>Skill Requirements Match</span>
                        <strong style={{ color: skillMatchPercent >= 70 ? '#10b981' : skillMatchPercent >= 40 ? '#f59e0b' : '#ef4444' }}>
                          {skillMatchPercent}%
                        </strong>
                      </div>
                      <div className="progress-bar-bg" style={{ height: '6px' }}>
                        <div 
                          className="progress-bar-fill" 
                          style={{ 
                            width: `${skillMatchPercent}%`,
                            background: skillMatchPercent >= 70 ? '#10b981' : skillMatchPercent >= 40 ? '#f59e0b' : '#ef4444'
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Missing Skills Section */}
                    {job.missing_skills.length > 0 ? (
                      <div style={{ background: 'rgba(239, 68, 68, 0.03)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.1)' }}>
                        <span style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>
                          Missing Skill Modules:
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {job.missing_skills.map(skillId => {
                            // Find topic detail
                            let skillTitle = skillId;
                            courses.forEach(c => {
                              const matchTopic = c.topics.find(t => t.id === skillId);
                              if (matchTopic) skillTitle = matchTopic.title;
                            });
                            
                            return (
                              <button 
                                key={skillId} 
                                onClick={() => { window.location.hash = 'billing'; }}
                                style={{
                                  background: 'rgba(239, 68, 68, 0.08)',
                                  border: '1px solid rgba(239, 68, 68, 0.2)',
                                  color: '#f87171',
                                  fontSize: '0.75rem',
                                  padding: '0.2rem 0.5rem',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontWeight: 500
                                }}
                                title="Click to buy this topic"
                              >
                                {skillTitle}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.15)', color: '#34d399', fontSize: '0.8rem', fontWeight: 600 }}>
                        ✓ All required skill topics unlocked!
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', color: levelMatch ? '#10b981' : '#f87171' }}>
                      {levelMatch ? '✓ Level matches criteria' : '⚠️ Tier level too low for position'}
                    </span>
                    
                    <button 
                      className={`btn ${skillMatchPercent === 100 && levelMatch ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                      disabled={skillMatchPercent < 100 || !levelMatch}
                      onClick={() => alert('Application Sent Successfully!')}
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CERTIFICATE GENERATOR MODAL */}
      {certCourse && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0, 0, 0, 0.8)',
          zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="glass-card" style={{
            background: '#111422',
            maxWidth: '650px', width: '100%', padding: '3rem', border: '2px solid #fbbf24', borderRadius: '16px',
            textAlign: 'center', boxShadow: '0 0 40px rgba(245, 158, 11, 0.2)', position: 'relative'
          }}>
            {/* Certificate border decoration */}
            <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', bottom: '10px', border: '1px solid rgba(245, 158, 11, 0.3)', pointerEvents: 'none', borderRadius: '8px' }}></div>
            
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1rem' }}>🎓</span>
            <h3 style={{ fontFamily: 'Georgia, serif', color: '#fbbf24', fontSize: '2rem', fontStyle: 'italic', marginBottom: '1.5rem' }}>Certificate of Completion</h3>
            
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>This is proudly presented to</p>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '1rem 0', textDecoration: 'underline' }}>{user.name}</h2>
            
            <p style={{ color: '#94a3b8', maxWidth: '500px', margin: '0 auto 2rem auto', fontSize: '0.95rem', lineHeight: 1.6 }}>
              for successfully mastering and completing all topics under the curriculum of <br />
              <strong style={{ color: 'white' }}>{certCourse.title}</strong>
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', maxWidth: '450px', margin: '0 auto 2rem auto' }}>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Verified platform:</span>
                <strong style={{ fontSize: '0.85rem' }}>SkillForge Engine</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Verification hash:</span>
                <code style={{ fontSize: '0.75rem', color: '#fbbf24' }}>SF-{certCourse.id.toUpperCase()}-{Math.random().toString(36).substring(2, 8).toUpperCase()}</code>
              </div>
            </div>

            <button className="btn btn-primary" onClick={() => setCertCourse(null)}>
              Download & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
