const express = require('express');
const { initDb, dbRun, dbAll, dbGet } = require('./db');

const app = express();
const PORT = process.env.PORT || 5001;

// Sessions in-memory store (token -> userId)
const sessions = {};

// Parse JSON request bodies
app.use(express.json());

// Zero-dependency Custom CORS Middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Authentication middleware
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'No authorization header provided' });
  }

  const token = authHeader.replace('Bearer ', '').trim();
  const userId = sessions[token];

  if (!userId) {
    // For convenience in testing/local development: if token is 'abc-token', map directly to abc@gmail.com user
    if (token === 'abc-token') {
      try {
        const user = await dbGet('SELECT * FROM users WHERE email = ?', ['abc@gmail.com']);
        if (user) {
          req.user = user;
          return next();
        }
      } catch (err) {
        return res.status(500).json({ error: 'Auth mapping failed' });
      }
    }
    return res.status(401).json({ error: 'Invalid session token' });
  }

  try {
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ error: 'Database error during authentication' });
  }
}

// Helper: Award XP and Badges
async function awardXP(userId, xpAmount, badgeCode = null) {
  try {
    const profile = await dbGet('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
    if (!profile) return null;

    let badges = JSON.parse(profile.badges || '[]');
    let badgeAwarded = false;

    if (badgeCode && !badges.includes(badgeCode)) {
      badges.push(badgeCode);
      badgeAwarded = true;
    }

    const newXp = profile.xp + xpAmount;

    await dbRun(
      'UPDATE user_profiles SET xp = ?, badges = ? WHERE user_id = ?',
      [newXp, JSON.stringify(badges), userId]
    );

    return { xpAdded: xpAmount, totalXp: newXp, badges, badgeAwarded };
  } catch (err) {
    console.error('Error awarding XP/badges:', err);
    return null;
  }
}

// --- AUTH ROUTES ---

// Register User
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  const userRole = role || 'student';

  try {
    const existing = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Write to users
    const result = await dbRun(
      'INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
      [email, password, userRole, name]
    );
    const userId = result.lastID;

    // Create Profile
    await dbRun(
      'INSERT INTO user_profiles (user_id, skill_level, interests, career_goals, streak, last_activity_date, badges, xp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, 'Unassessed', JSON.stringify([]), '', 1, new Date().toISOString().split('T')[0], JSON.stringify(['welcome']), 50]
    );

    // Create session token
    const token = `token-${userId}-${Math.random().toString(36).substring(2, 9)}`;
    sessions[token] = userId;

    res.status(201).json({
      token,
      user: { id: userId, email, role: userRole, name }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || user.password !== password) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Create session token
    const token = email === 'abc@gmail.com' ? 'abc-token' : `token-${user.id}-${Math.random().toString(36).substring(2, 9)}`;
    sessions[token] = user.id;

    // Update streak on login
    const profile = await dbGet('SELECT * FROM user_profiles WHERE user_id = ?', [user.id]);
    if (profile) {
      const todayStr = new Date().toISOString().split('T')[0];
      const lastDate = profile.last_activity_date;
      let newStreak = profile.streak;

      if (lastDate && lastDate !== todayStr) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (lastDate === yesterdayStr) {
          newStreak += 1;
        } else {
          newStreak = 1; // reset streak if missed a day
        }

        await dbRun(
          'UPDATE user_profiles SET streak = ?, last_activity_date = ? WHERE user_id = ?',
          [newStreak, todayStr, user.id]
        );
      } else if (!lastDate) {
        await dbRun(
          'UPDATE user_profiles SET last_activity_date = ? WHERE user_id = ?',
          [todayStr, user.id]
        );
      }
    }

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, name: user.name }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Current User Profile
app.get('/api/auth/me', authenticate, async (req, res) => {
  try {
    const profile = await dbGet('SELECT * FROM user_profiles WHERE user_id = ?', [req.user.id]);
    res.json({
      user: { id: req.user.id, email: req.user.email, role: req.user.role, name: req.user.name },
      profile: {
        skill_level: profile ? profile.skill_level : 'Unassessed',
        interests: profile ? JSON.parse(profile.interests || '[]') : [],
        career_goals: profile ? profile.career_goals : '',
        streak: profile ? profile.streak : 0,
        badges: profile ? JSON.parse(profile.badges || '[]') : [],
        xp: profile ? profile.xp : 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Profile Goals & Interests
app.put('/api/auth/profile', authenticate, async (req, res) => {
  const { interests, career_goals } = req.body;
  
  try {
    await dbRun(
      'UPDATE user_profiles SET interests = ?, career_goals = ? WHERE user_id = ?',
      [JSON.stringify(interests || []), career_goals || '', req.user.id]
    );

    const updated = await dbGet('SELECT * FROM user_profiles WHERE user_id = ?', [req.user.id]);
    res.json({
      success: true,
      profile: {
        skill_level: updated.skill_level,
        interests: JSON.parse(updated.interests || '[]'),
        career_goals: updated.career_goals,
        streak: updated.streak,
        badges: JSON.parse(updated.badges || '[]'),
        xp: updated.xp
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- ASSESSMENT ENDPOINTS ---

// Get all 20 assessment questions
app.get('/api/assessment/questions', authenticate, async (req, res) => {
  try {
    const questions = await dbAll('SELECT id, question, options, category, level FROM assessment_questions ORDER BY id ASC');
    // Format options from JSON strings to parsed arrays
    const formatted = questions.map(q => ({
      ...q,
      options: JSON.parse(q.options)
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit 20-question assessment answers
app.post('/api/assessment/submit', authenticate, async (req, res) => {
  const { answers } = req.body; // Map of { [questionId]: chosenOptionIndex }
  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ error: 'Answers dictionary is required' });
  }

  try {
    const questions = await dbAll('SELECT id, answer, level FROM assessment_questions');
    let correctCount = 0;
    
    questions.forEach(q => {
      const userAnswer = answers[q.id];
      if (userAnswer !== undefined && parseInt(userAnswer) === q.answer) {
        correctCount++;
      }
    });

    // Classify skill level based on correct answers out of 20
    // Score thresholds:
    // 0-6: Beginner
    // 7-13: Intermediate
    // 14-20: Advanced
    let level = 'Beginner';
    let badgeCode = 'level-beginner';
    if (correctCount >= 14) {
      level = 'Advanced';
      badgeCode = 'level-advanced';
    } else if (correctCount >= 7) {
      level = 'Intermediate';
      badgeCode = 'level-intermediate';
    }

    // Update profile
    await dbRun('UPDATE user_profiles SET skill_level = ? WHERE user_id = ?', [level, req.user.id]);
    
    // Award XP and complete badge
    await awardXP(req.user.id, 150, 'assessment-complete');
    const profileDetails = await awardXP(req.user.id, 50, badgeCode);

    res.json({
      score: correctCount,
      totalQuestions: questions.length,
      level,
      profile: {
        skill_level: level,
        badges: profileDetails ? profileDetails.badges : [],
        xp: profileDetails ? profileDetails.totalXp : 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- BILLING / COURSE ENDPOINTS ---

// Get all courses and topics
app.get('/api/billing/courses', async (req, res) => {
  try {
    const courses = await dbAll('SELECT * FROM courses');
    const topics = await dbAll('SELECT * FROM topics');

    const courseList = courses.map(c => {
      return {
        ...c,
        topics: topics.filter(t => t.course_id === c.id)
      };
    });

    res.json(courseList);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user purchases (purchased courses/topics)
app.get('/api/billing/purchased', authenticate, async (req, res) => {
  try {
    const purchases = await dbAll('SELECT * FROM purchases WHERE user_id = ?', [req.user.id]);
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Purchase course or topic
app.post('/api/billing/purchase', authenticate, async (req, res) => {
  const { courseId, topicId } = req.body;
  if (!courseId && !topicId) {
    return res.status(400).json({ error: 'Either courseId or topicId is required to purchase' });
  }

  try {
    // Check if already purchased
    if (courseId) {
      const existing = await dbGet('SELECT * FROM purchases WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
      if (existing) {
        return res.status(400).json({ error: 'Course already purchased' });
      }

      // Record purchase
      await dbRun('INSERT INTO purchases (user_id, course_id) VALUES (?, ?)', [req.user.id, courseId]);
      
      // Auto-unlock progress for all topics in this course
      const courseTopics = await dbAll('SELECT id FROM topics WHERE course_id = ?', [courseId]);
      for (const topic of courseTopics) {
        await dbRun('INSERT OR IGNORE INTO user_progress (user_id, topic_id, completed) VALUES (?, ?, 0)', [req.user.id, topic.id]);
      }

      // Award XP
      await awardXP(req.user.id, 100, `course-buyer-${courseId}`);
    } else if (topicId) {
      const existing = await dbGet('SELECT * FROM purchases WHERE user_id = ? AND topic_id = ?', [req.user.id, topicId]);
      if (existing) {
        return res.status(400).json({ error: 'Topic already purchased' });
      }

      // Also check if they own the parent course (which already unlocks the topic)
      const topicDetails = await dbGet('SELECT course_id FROM topics WHERE id = ?', [topicId]);
      if (topicDetails) {
        const courseOwned = await dbGet('SELECT * FROM purchases WHERE user_id = ? AND course_id = ?', [req.user.id, topicDetails.course_id]);
        if (courseOwned) {
          return res.status(400).json({ error: 'Topic already unlocked via course purchase' });
        }
      }

      // Record purchase
      await dbRun('INSERT INTO purchases (user_id, topic_id) VALUES (?, ?)', [req.user.id, topicId]);
      
      // Unlock progress
      await dbRun('INSERT OR IGNORE INTO user_progress (user_id, topic_id, completed) VALUES (?, ?, 0)', [req.user.id, topicId]);

      // Award XP
      await awardXP(req.user.id, 50, 'first-topic-buy');
    }

    res.json({ success: true, message: 'Purchase processed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- SUPPORT TICKET ROUTES ---

// Get support tickets
app.get('/api/support/tickets', authenticate, async (req, res) => {
  try {
    let tickets;
    if (req.user.role === 'student') {
      tickets = await dbAll('SELECT * FROM tickets WHERE student_id = ? ORDER BY created_at DESC', [req.user.id]);
    } else {
      // Mentors and admins see all tickets, joined with student email/name
      tickets = await dbAll(`
        SELECT tickets.*, users.name as student_name, users.email as student_email 
        FROM tickets 
        JOIN users ON tickets.student_id = users.id 
        ORDER BY tickets.created_at DESC
      `);
    }
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create support ticket
app.post('/api/support/tickets', authenticate, async (req, res) => {
  const { subject, description } = req.body;
  if (!subject || !description) {
    return res.status(400).json({ error: 'Subject and description are required' });
  }

  if (req.user.role !== 'student') {
    return res.status(403).json({ error: 'Only students can create support tickets' });
  }

  try {
    const result = await dbRun(
      'INSERT INTO tickets (student_id, subject, description) VALUES (?, ?, ?)',
      [req.user.id, subject, description]
    );

    // Initial response from system
    await dbRun(
      'INSERT INTO ticket_replies (ticket_id, sender_id, sender_name, message) VALUES (?, ?, ?, ?)',
      [result.lastID, 0, 'SkillForge Bot', 'Your support ticket has been received. A mentor will review it shortly.']
    );

    res.status(201).json({ success: true, ticketId: result.lastID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get ticket replies
app.get('/api/support/tickets/:id/replies', authenticate, async (req, res) => {
  const ticketId = req.params.id;

  try {
    // Check ticket ownership
    const ticket = await dbGet('SELECT * FROM tickets WHERE id = ?', [ticketId]);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (req.user.role === 'student' && ticket.student_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const replies = await dbAll('SELECT * FROM ticket_replies WHERE ticket_id = ? ORDER BY created_at ASC', [ticketId]);
    res.json(replies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add reply to support ticket
app.post('/api/support/tickets/:id/replies', authenticate, async (req, res) => {
  const ticketId = req.params.id;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  try {
    const ticket = await dbGet('SELECT * FROM tickets WHERE id = ?', [ticketId]);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Verify access
    if (req.user.role === 'student' && ticket.student_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Insert reply
    await dbRun(
      'INSERT INTO ticket_replies (ticket_id, sender_id, sender_name, message) VALUES (?, ?, ?, ?)',
      [ticketId, req.user.id, req.user.name, message]
    );

    // Update status. If mentor, mark resolved. If student, mark open
    const newStatus = req.user.role === 'mentor' || req.user.role === 'admin' ? 'resolved' : 'open';
    await dbRun('UPDATE tickets SET status = ? WHERE id = ?', [newStatus, ticketId]);

    // Mentor XP bonus
    if (req.user.role === 'mentor') {
      await awardXP(req.user.id, 20, 'mentor-reply');
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- MOTIVATION ENGINE ENDPOINTS ---

// Complete topic / Toggle completion
app.post('/api/progress/toggle', authenticate, async (req, res) => {
  const { topicId, completed } = req.body; // completed should be 1 or 0
  if (!topicId) {
    return res.status(400).json({ error: 'topicId is required' });
  }

  try {
    // Check if user has purchased this topic (or its parent course)
    const purchaseTopic = await dbGet('SELECT * FROM purchases WHERE user_id = ? AND topic_id = ?', [req.user.id, topicId]);
    
    let isUnlocked = !!purchaseTopic;

    if (!isUnlocked) {
      const topic = await dbGet('SELECT course_id FROM topics WHERE id = ?', [topicId]);
      if (topic) {
        const purchaseCourse = await dbGet('SELECT * FROM purchases WHERE user_id = ? AND course_id = ?', [req.user.id, topic.course_id]);
        isUnlocked = !!purchaseCourse;
      }
    }

    if (!isUnlocked) {
      return res.status(403).json({ error: 'Topic not purchased or unlocked' });
    }

    // Insert/Update progress
    await dbRun(
      `INSERT INTO user_progress (user_id, topic_id, completed, updated_at) 
       VALUES (?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id, topic_id) DO UPDATE SET completed = ?, updated_at = CURRENT_TIMESTAMP`,
      [req.user.id, topicId, completed, completed]
    );

    let xpBonus = 0;
    let badgeEarned = null;

    if (parseInt(completed) === 1) {
      xpBonus = 50; // award 50 XP on completion
      
      // Check if all topics in this course are completed -> award course completion badge
      const topicDetails = await dbGet('SELECT course_id FROM topics WHERE id = ?', [topicId]);
      if (topicDetails) {
        const totalCourseTopics = await dbAll('SELECT id FROM topics WHERE course_id = ?', [topicDetails.course_id]);
        const completedCourseTopics = await dbAll(`
          SELECT topic_id FROM user_progress 
          WHERE user_id = ? AND completed = 1 AND topic_id IN (${totalCourseTopics.map(() => '?').join(',')})
        `, [req.user.id, ...totalCourseTopics.map(t => t.id)]);

        if (totalCourseTopics.length === completedCourseTopics.length) {
          badgeEarned = `complete-${topicDetails.course_id}`;
          xpBonus += 150; // extra bonus for full course completion
        }
      }
    }

    if (xpBonus > 0) {
      await awardXP(req.user.id, xpBonus, badgeEarned);
    }

    const progressList = await dbAll('SELECT topic_id, completed FROM user_progress WHERE user_id = ?', [req.user.id]);
    const profile = await dbGet('SELECT xp, badges FROM user_profiles WHERE user_id = ?', [req.user.id]);

    res.json({
      success: true,
      progressList,
      xp: profile.xp,
      badges: JSON.parse(profile.badges || '[]')
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Take Daily Mini-Quiz
app.post('/api/motivation/quiz', authenticate, async (req, res) => {
  const { answers } = req.body; // map of question index -> boolean (isCorrect)
  
  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Answers array is required' });
  }

  // Check how many correct answers
  const correctCount = answers.filter(a => a === true).length;
  const xpReward = correctCount * 15; // 15 XP per correct answer

  try {
    let badgeCode = null;
    if (correctCount === answers.length && answers.length > 0) {
      badgeCode = 'quiz-master';
    }

    const profile = await awardXP(req.user.id, xpReward, badgeCode);

    res.json({
      score: correctCount,
      xpReward,
      xp: profile ? profile.totalXp : 0,
      badges: profile ? profile.badges : []
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user progress list
app.get('/api/progress', authenticate, async (req, res) => {
  try {
    const progress = await dbAll('SELECT topic_id, completed FROM user_progress WHERE user_id = ?', [req.user.id]);
    res.json(progress);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- SKILL-TO-JOB MATCHING ---

// Get jobs matched to user skills
app.get('/api/jobs/match', authenticate, async (req, res) => {
  try {
    const profile = await dbGet('SELECT skill_level FROM user_profiles WHERE user_id = ?', [req.user.id]);
    const progress = await dbAll('SELECT topic_id FROM user_progress WHERE user_id = ? AND completed = 1', [req.user.id]);
    const userCompletedTopics = progress.map(p => p.topic_id);
    const userLevel = profile ? profile.skill_level : 'Unassessed';

    const jobs = await dbAll('SELECT * FROM jobs');
    
    const matchedJobs = jobs.map(job => {
      const requiredSkills = JSON.parse(job.required_skills);
      const matchingSkills = requiredSkills.filter(skill => userCompletedTopics.includes(skill));
      const missingSkills = requiredSkills.filter(skill => !userCompletedTopics.includes(skill));

      // Calculate percentage match
      const skillMatchPercent = requiredSkills.length > 0
        ? Math.round((matchingSkills.length / requiredSkills.length) * 100)
        : 100;

      // Check level match
      // Levels: Beginner, Intermediate, Advanced
      // We calculate a level score: Beginner=1, Intermediate=2, Advanced=3
      const levelMap = { 'Unassessed': 0, 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
      const userLevelVal = levelMap[userLevel] || 0;
      const jobLevelVal = levelMap[job.required_level] || 1;
      
      const levelMatch = userLevelVal >= jobLevelVal;

      return {
        id: job.id,
        title: job.title,
        company: job.company,
        required_level: job.required_level,
        description: job.description,
        skill_match_percent: skillMatchPercent,
        matching_skills: matchingSkills,
        missing_skills: missingSkills,
        level_match: levelMatch
      };
    });

    res.json({
      userLevel,
      jobs: matchedJobs.sort((a, b) => b.skill_match_percent - a.skill_match_percent)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- ADMIN ROUTES ---

// Get admin console analytics stats
app.get('/api/admin/stats', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Admin only' });
  }

  try {
    const usersCount = await dbGet('SELECT COUNT(*) as count FROM users');
    const studentCount = await dbGet("SELECT COUNT(*) as count FROM users WHERE role = 'student'");
    const mentorCount = await dbGet("SELECT COUNT(*) as count FROM users WHERE role = 'mentor'");
    const ticketCount = await dbGet("SELECT COUNT(*) as count FROM tickets WHERE status = 'open'");
    
    // Calculate simulated revenue
    const purchases = await dbAll('SELECT * FROM purchases');
    const courses = await dbAll('SELECT id, price FROM courses');
    const topics = await dbAll('SELECT id, price FROM topics');

    let totalRevenue = 0;
    purchases.forEach(p => {
      if (p.course_id) {
        const course = courses.find(c => c.id === p.course_id);
        if (course) totalRevenue += course.price;
      } else if (p.topic_id) {
        const topic = topics.find(t => t.id === p.topic_id);
        if (topic) totalRevenue += topic.price;
      }
    });

    res.json({
      users_total: usersCount.count,
      students_total: studentCount.count,
      mentors_total: mentorCount.count,
      open_tickets: ticketCount.count,
      total_revenue: totalRevenue
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start application
app.listen(PORT, async () => {
  console.log(`Backend Server is running on port ${PORT}`);
  // Initialize Database Schema & Seed Data
  await initDb();
});
