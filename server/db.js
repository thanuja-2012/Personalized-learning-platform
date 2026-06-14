const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'skillforge.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Helper functions to wrap sqlite3 queries in Promises
const dbRun = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbAll = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbGet = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Initialize schema and seed data
async function initDb() {
  try {
    // 1. Users Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL,
        name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. User Profiles Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        user_id INTEGER PRIMARY KEY,
        skill_level TEXT DEFAULT 'Unassessed',
        interests TEXT DEFAULT '[]',
        career_goals TEXT DEFAULT '',
        streak INTEGER DEFAULT 0,
        last_activity_date TEXT DEFAULT '',
        badges TEXT DEFAULT '[]',
        xp INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 3. Courses Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL
      )
    `);

    // 4. Topics Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
      )
    `);

    // 5. Purchases Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS purchases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        course_id TEXT,
        topic_id TEXT,
        purchase_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 6. Tickets Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        subject TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT DEFAULT 'open',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 7. Ticket Replies Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS ticket_replies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id INTEGER NOT NULL,
        sender_id INTEGER NOT NULL,
        sender_name TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 8. Assessment Questions Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS assessment_questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question TEXT NOT NULL,
        options TEXT NOT NULL, -- JSON string array
        answer INTEGER NOT NULL, -- index of correct option
        category TEXT NOT NULL,
        level TEXT NOT NULL
      )
    `);

    // 9. User Progress Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS user_progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        topic_id TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, topic_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 10. Jobs Table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        required_level TEXT NOT NULL,
        required_skills TEXT NOT NULL, -- JSON string array of topic IDs
        description TEXT
      )
    `);

    // --- SEED DATA ---

    // Seed default users (password '12345678')
    // We can use a simple verification of existing users
    const userCount = await dbGet('SELECT COUNT(*) as count FROM users');
    if (userCount.count === 0) {
      console.log('Seeding default users...');
      
      // abc@gmail.com (Student)
      const studentId = await dbRun(
        'INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
        ['abc@gmail.com', '12345678', 'student', 'Abc Student']
      ).then(res => res.lastID);

      await dbRun(
        'INSERT INTO user_profiles (user_id, skill_level, interests, career_goals, streak, last_activity_date, badges, xp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [studentId, 'Unassessed', JSON.stringify(['webdev']), 'Become a Full-Stack Engineer', 1, new Date().toISOString().split('T')[0], JSON.stringify(['welcome']), 50]
      );

      // mentor@skillforge.com (Mentor)
      const mentorId = await dbRun(
        'INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
        ['mentor@skillforge.com', '12345678', 'mentor', 'Dr. Sarah Mentor']
      ).then(res => res.lastID);

      await dbRun(
        'INSERT INTO user_profiles (user_id, skill_level, streak, last_activity_date, badges) VALUES (?, ?, ?, ?, ?)',
        [mentorId, 'Advanced', 5, new Date().toISOString().split('T')[0], JSON.stringify(['guru'])]
      );

      // admin@skillforge.com (Admin)
      const adminId = await dbRun(
        'INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)',
        ['admin@skillforge.com', '12345678', 'admin', 'Alex Admin']
      ).then(res => res.lastID);

      await dbRun(
        'INSERT INTO user_profiles (user_id, skill_level) VALUES (?, ?)',
        [adminId, 'Advanced']
      );

      console.log('Default users seeded successfully.');
    }

    // Seed Courses & Topics
    const courseCount = await dbGet('SELECT COUNT(*) as count FROM courses');
    if (courseCount.count === 0) {
      console.log('Seeding courses and topics...');

      // Course 1
      await dbRun('INSERT INTO courses (id, title, description, price) VALUES (?, ?, ?, ?)', [
        'fullstack',
        'Full-Stack Web Development with React & Node',
        'Master modern frontend and backend JavaScript technologies.',
        299.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'fullstack-react', 'fullstack', 'React Frontend Essentials', 'Learn functional React components, hooks, routing, and state management.', 120.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'fullstack-node', 'fullstack', 'Node.js & Express Backend', 'Master building APIs, middleware, file handling, and routing in Express.', 120.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'fullstack-db', 'fullstack', 'Databases: SQL & NoSQL', 'Understand SQL joins, transactions, MongoDB collections, and indexes.', 90.00
      ]);

      // Course 2
      await dbRun('INSERT INTO courses (id, title, description, price) VALUES (?, ?, ?, ?)', [
        'datascience',
        'Data Science & Python Foundations',
        'Learn python scripting, data manipulation, statistics, and machine learning models.',
        249.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'datascience-python', 'datascience', 'Python & Scientific Libraries', 'Master Python syntax, NumPy array manipulations, and math libraries.', 100.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'datascience-pandas', 'datascience', 'Pandas & Data Wrangling', 'Clean data, handle missing values, merge datasets, and run SQL-like operations.', 100.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'datascience-ml', 'datascience', 'Introduction to Machine Learning', 'Train and evaluate Scikit-Learn classifiers, regression lines, and clusters.', 100.00
      ]);

      // Course 3
      await dbRun('INSERT INTO courses (id, title, description, price) VALUES (?, ?, ?, ?)', [
        'devops',
        'DevOps & System Architecture',
        'Build, deploy, automate, and orchestrate scalable systems.',
        349.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'devops-docker', 'devops', 'Docker & Containers', 'Build custom Dockerfiles, manage local images, networking, and volumes.', 130.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'devops-cicd', 'devops', 'CI/CD Pipelines & Actions', 'Implement automated testing, syntax checking, and deploy loops on pushes.', 130.00
      ]);
      await dbRun('INSERT INTO topics (id, course_id, title, description, price) VALUES (?, ?, ?, ?, ?)', [
        'devops-cloud', 'devops', 'Cloud Deployments & AWS', 'Provision secure and resizable virtual servers, storage blocks, and networks.', 150.00
      ]);

      console.log('Courses and topics seeded.');
    }

    // Seed Assessment Questions (20 questions)
    const questionCount = await dbGet('SELECT COUNT(*) as count FROM assessment_questions');
    if (questionCount.count === 0) {
      console.log('Seeding 20 assessment questions...');
      const questions = [
        {
          q: "What does HTML stand for?",
          o: ["Hyper Text Markup Language", "High Tech Multi Language", "Hyperlink Transfer Markup Language", "Home Tool Markup Language"],
          a: 0,
          cat: "webdev",
          lvl: "beginner"
        },
        {
          q: "Which HTML5 tag is used to embed JavaScript code directly in the document?",
          o: ["<javascript>", "<js>", "<script>", "<code type='js'>"],
          a: 2,
          cat: "webdev",
          lvl: "beginner"
        },
        {
          q: "What is the purpose of state in a React component?",
          o: ["To store application constants that never change", "To hold data that can change over time and trigger re-renders", "To define the static stylesheet styles", "To handle browser cookies exclusively"],
          a: 1,
          cat: "webdev",
          lvl: "beginner"
        },
        {
          q: "What is the default port used by Vite's development server?",
          o: ["3000", "8080", "5000", "5173"],
          a: 3,
          cat: "webdev",
          lvl: "beginner"
        },
        {
          q: "In Node.js, how do you import a module when using the CommonJS specification?",
          o: ["import Module from 'module'", "require('module')", "include('module')", "loadModule('module')"],
          a: 1,
          cat: "webdev",
          lvl: "beginner"
        },
        {
          q: "What is the output of 'typeof []' in standard JavaScript?",
          o: ["array", "object", "list", "undefined"],
          a: 1,
          cat: "webdev",
          lvl: "intermediate"
        },
        {
          q: "Which React hook is designed specifically for handling side effects like data fetching or DOM manipulation?",
          o: ["useState", "useContext", "useEffect", "useMemo"],
          a: 2,
          cat: "webdev",
          lvl: "intermediate"
        },
        {
          q: "What is the primary role of middleware in an Express.js server?",
          o: ["To compile CSS stylesheets into JS files", "To serve as a load balancer between servers", "To execute code and modify request/response objects before reaching final routes", "To act as a physical router for local area network packets"],
          a: 2,
          cat: "webdev",
          lvl: "intermediate"
        },
        {
          q: "What is a main advantage of a relational database (SQL) compared to non-relational (NoSQL)?",
          o: ["Support for ACID transactions and strict data integrity constraints", "Easier horizontal scaling with no structure", "Ability to store completely unstructured binary data out-of-the-box", "Faster simple key-value reads"],
          a: 0,
          cat: "webdev",
          lvl: "intermediate"
        },
        {
          q: "In Python, which library is the industry standard for multidimensional array calculations and mathematical operations?",
          o: ["Pandas", "Matplotlib", "NumPy", "Django"],
          a: 2,
          cat: "datascience",
          lvl: "beginner"
        },
        {
          q: "Which Pandas function is used to load and parse a CSV file into a DataFrame?",
          o: ["pandas.open_csv()", "pandas.read_csv()", "pandas.load_data()", "pandas.from_csv()"],
          a: 1,
          cat: "datascience",
          lvl: "beginner"
        },
        {
          q: "What does the abbreviation 'ML' represent in modern computing contexts?",
          o: ["Manual Loading", "Metadata Language", "Machine Learning", "Micro Layout"],
          a: 2,
          cat: "datascience",
          lvl: "beginner"
        },
        {
          q: "What is the primary purpose of the Pandas 'groupby()' method?",
          o: ["To sort rows alphabetically", "To aggregate rows based on one or more keys and calculate summary stats", "To merge two distinct files together", "To remove rows with missing data"],
          a: 1,
          cat: "datascience",
          lvl: "intermediate"
        },
        {
          q: "In Machine Learning, what is 'overfitting'?",
          o: ["When a model performs poorly on training data but well on new data", "When a model learns the training data noise and fails to generalize to unseen data", "When the training dataset size is too large for the CPU", "When the algorithm runs too quickly"],
          a: 1,
          cat: "datascience",
          lvl: "intermediate"
        },
        {
          q: "What does calling the 'fit()' method on a Scikit-Learn estimator do?",
          o: ["It saves the model configurations to a file", "It fits the screen dimensions for visual plots", "It trains the model parameters using the provided training data", "It evaluates the test set accuracy score"],
          a: 2,
          cat: "datascience",
          lvl: "intermediate"
        },
        {
          q: "What is the main purpose of Docker containers in modern systems?",
          o: ["To compile source code into executable binary packages", "To package applications and their dependencies into an isolated, consistent runtime environment", "To encrypt user network traffic", "To back up server hard drives in real-time"],
          a: 1,
          cat: "devops",
          lvl: "beginner"
        },
        {
          q: "Which Docker CLI command builds an image from a Dockerfile in the current directory?",
          o: ["docker run .", "docker compile -t image_name", "docker build -t image_name .", "docker make -f Dockerfile"],
          a: 2,
          cat: "devops",
          lvl: "beginner"
        },
        {
          q: "What does CI/CD stand for in DevOps practices?",
          o: ["Computer Integration / Cloud Delivery", "Continuous Integration / Continuous Deployment", "Container Image / Central Database", "Compiled Index / Cloud Dashboard"],
          a: 1,
          cat: "devops",
          lvl: "beginner"
        },
        {
          q: "Which AWS service is specifically designed to provide resizable, virtual computing servers?",
          o: ["Amazon S3", "Amazon RDS", "Amazon EC2", "Amazon VPC"],
          a: 2,
          cat: "devops",
          lvl: "intermediate"
        },
        {
          q: "What is a Docker volume primarily used for?",
          o: ["Adjusting container volume levels", "Persisting container data on the host machine beyond the lifecycle of the container", "Scaling container CPU speeds", "Encrypting database packets"],
          a: 1,
          cat: "devops",
          lvl: "intermediate"
        }
      ];

      for (const question of questions) {
        await dbRun(
          'INSERT INTO assessment_questions (question, options, answer, category, level) VALUES (?, ?, ?, ?, ?)',
          [question.q, JSON.stringify(question.o), question.a, question.cat, question.lvl]
        );
      }
      console.log('20 Assessment questions seeded.');
    }

    // Seed Jobs
    const jobCount = await dbGet('SELECT COUNT(*) as count FROM jobs');
    if (jobCount.count === 0) {
      console.log('Seeding jobs...');
      const defaultJobs = [
        {
          title: 'React Developer Intern',
          company: 'WebTech Solutions',
          lvl: 'Beginner',
          skills: ['fullstack-react'],
          desc: 'Build web interfaces using functional React components and Tailwind CSS.'
        },
        {
          title: 'Junior Full-Stack Engineer',
          company: 'SaaSForge',
          lvl: 'Intermediate',
          skills: ['fullstack-react', 'fullstack-node'],
          desc: 'Collaborate on React frontends and Node.js REST APIs.'
        },
        {
          title: 'Full-Stack Developer',
          company: 'HyperGrowth Corp',
          lvl: 'Advanced',
          skills: ['fullstack-react', 'fullstack-node', 'fullstack-db'],
          desc: 'Design databases and build scalable full-stack applications from scratch.'
        },
        {
          title: 'Junior Data Analyst',
          company: 'DataCorp',
          lvl: 'Beginner',
          skills: ['datascience-python'],
          desc: 'Write Python scripts to parse reports and clean spreadsheet files.'
        },
        {
          title: 'Data Wrangler',
          company: 'QuantGroup',
          lvl: 'Intermediate',
          skills: ['datascience-python', 'datascience-pandas'],
          desc: 'Conduct ETL pipelines using Pandas, merges, groupings, and statistics.'
        },
        {
          title: 'Junior Data Scientist',
          company: 'AI Innovations',
          lvl: 'Advanced',
          skills: ['datascience-python', 'datascience-pandas', 'datascience-ml'],
          desc: 'Train predictive machine learning models and create visualization reports.'
        },
        {
          title: 'Cloud Support Associate',
          company: 'SysOps Ltd',
          lvl: 'Beginner',
          skills: ['devops-docker'],
          desc: 'Help developers containerize their local applications with Docker.'
        },
        {
          title: 'Systems Administrator',
          company: 'Infrastructure LLC',
          lvl: 'Intermediate',
          skills: ['devops-docker', 'devops-cicd'],
          desc: 'Manage docker-compose services and maintain GitHub Action automation pipelines.'
        },
        {
          title: 'DevOps Engineer',
          company: 'AutoScale Inc',
          lvl: 'Advanced',
          skills: ['devops-docker', 'devops-cicd', 'devops-cloud'],
          desc: 'Deploy resilient container workloads on AWS ECS/EKS and manage VPC resources.'
        }
      ];

      for (const job of defaultJobs) {
        await dbRun(
          'INSERT INTO jobs (title, company, required_level, required_skills, description) VALUES (?, ?, ?, ?, ?)',
          [job.title, job.company, job.lvl, JSON.stringify(job.skills), job.desc]
        );
      }
      console.log('Default jobs seeded.');
    }

  } catch (err) {
    console.error('Error in database migration/seeding:', err);
  }
}

module.exports = {
  db,
  dbRun,
  dbAll,
  dbGet,
  initDb
};
