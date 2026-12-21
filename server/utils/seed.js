/**
 * Seeds the database with the admin account and the six starter courses.
 *   npm run seed            -> create admin + courses (skips ones that already exist)
 *   npm run seed:destroy    -> wipe users, courses, enrollments, payments (DEV ONLY)
 *
 * Ratings are SAMPLE / DEMO values (isDemoRating: true) and are labelled as such in the UI.
 * Lessons have written notes but no video URLs: add real videos from the Admin dashboard.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

// helper: module(title, [[lessonTitle, minutes, isPreview?], ...])
const mod = (title, lessons) => ({
  title,
  lessons: lessons.map(([t, duration, isPreview]) => ({
    title: t,
    duration,
    isPreview: !!isPreview,
    content: `In this lesson you will work through "${t}" step by step with a hands-on example. Practise along, then mark the lesson complete. (Replace this note and add a video URL from the Admin dashboard.)`,
  })),
});

const courses = [
  {
    title: 'Full Stack MERN Development',
    category: 'Web Development',
    level: 'Intermediate',
    price: 4999,
    originalPrice: 7999,
    duration: '60 hours',
    thumbnail: img('photo-1555066931-4365d14bab8c'),
    rating: 4.8,
    ratingCount: 1240,
    enrolledCount: 0,
    shortDescription: 'Build and deploy production-grade apps with MongoDB, Express, React and Node.js.',
    description:
      'Go from JavaScript fundamentals to shipping complete full stack applications. You will design REST APIs, model data in MongoDB, build rich React interfaces, add JWT authentication and deploy to the cloud, finishing with a portfolio-ready capstone project.',
    instructor: { name: 'Rahul Verma', title: 'Senior Full Stack Engineer', bio: 'Rahul has 9+ years of experience building SaaS products and has mentored 3,000+ developers.' },
    learnOutcomes: [
      'Build REST APIs with Node.js and Express',
      'Model and query data with MongoDB and Mongoose',
      'Create responsive interfaces with React and hooks',
      'Implement secure JWT authentication',
      'Deploy a full stack app to the cloud',
      'Structure scalable, maintainable projects',
    ],
    requirements: ['Basic HTML, CSS and JavaScript knowledge', 'A laptop with Node.js installed', 'Willingness to build projects'],
    modules: [
      mod('Getting Started', [['Course roadmap and tooling', 12, true], ['Modern JavaScript refresher', 35], ['Git and GitHub essentials', 25]]),
      mod('Backend with Node and Express', [['Building your first Express server', 30], ['Routing and middleware', 40], ['Validation and error handling', 35]]),
      mod('MongoDB and Mongoose', [['Designing schemas', 35], ['CRUD operations', 40], ['Relations and aggregation', 45]]),
      mod('React Frontend', [['Components and props', 30], ['State, effects and hooks', 45], ['Routing and data fetching', 40]]),
      mod('Auth, Payments and Deployment', [['JWT authentication flow', 45], ['Integrating Razorpay', 40], ['Deploying to production', 35]]),
    ],
  },
  {
    title: 'Digital Marketing',
    category: 'Marketing',
    level: 'Beginner',
    price: 2999,
    originalPrice: 4999,
    duration: '35 hours',
    thumbnail: img('photo-1460925895917-afdab827c52f'),
    rating: 4.6,
    ratingCount: 860,
    shortDescription: 'Master SEO, social media, paid ads and analytics to grow any brand online.',
    description:
      'A practical, campaign-driven programme covering the full digital marketing funnel. Learn to research keywords, run ads, grow social channels, write converting copy and measure everything with analytics.',
    instructor: { name: 'Neha Kapoor', title: 'Growth Marketing Lead', bio: 'Neha has scaled D2C and SaaS brands from zero to seven-figure revenue through performance marketing.' },
    learnOutcomes: [
      'Plan an end-to-end digital marketing strategy',
      'Rank pages with on-page and technical SEO',
      'Run profitable Google and Meta ad campaigns',
      'Build an email marketing funnel',
      'Track results with Google Analytics',
    ],
    requirements: ['No prior experience needed', 'A laptop with internet access'],
    modules: [
      mod('Marketing Foundations', [['How the digital funnel works', 15, true], ['Defining your audience', 25], ['Setting goals and KPIs', 20]]),
      mod('SEO', [['Keyword research', 35], ['On-page optimisation', 30], ['Link building basics', 25]]),
      mod('Social and Paid Media', [['Content strategy for social', 30], ['Meta Ads fundamentals', 40], ['Google Ads search campaigns', 40]]),
      mod('Email and Analytics', [['Email funnels that convert', 30], ['Reading Google Analytics', 35]]),
    ],
  },
  {
    title: 'Frontend Development',
    category: 'Web Development',
    level: 'Beginner',
    price: 2499,
    originalPrice: 3999,
    duration: '40 hours',
    thumbnail: img('photo-1498050108023-c5249f4df085'),
    rating: 4.7,
    ratingCount: 1105,
    shortDescription: 'HTML, CSS, JavaScript and React: build beautiful responsive websites from scratch.',
    description:
      'Learn how the modern web is built. Start from semantic HTML and CSS layouts, move through JavaScript and the DOM, then build interactive interfaces with React and Tailwind CSS.',
    instructor: { name: 'Aisha Khan', title: 'Frontend Architect', bio: 'Aisha leads design-system teams and loves teaching accessible, pixel-perfect interfaces.' },
    learnOutcomes: [
      'Write semantic, accessible HTML',
      'Create responsive layouts with Flexbox and Grid',
      'Add interactivity with modern JavaScript',
      'Build component-based UIs with React',
      'Style quickly with Tailwind CSS',
    ],
    requirements: ['A computer with a code editor (VS Code recommended)', 'No prior coding experience required'],
    modules: [
      mod('HTML and CSS', [['Semantic HTML', 20, true], ['CSS fundamentals', 30], ['Flexbox and Grid', 40]]),
      mod('JavaScript', [['Variables, functions and arrays', 35], ['Working with the DOM', 35], ['Fetching data from APIs', 30]]),
      mod('React and Tailwind', [['Your first React component', 30], ['State and props', 35], ['Styling with Tailwind CSS', 30], ['Project: responsive portfolio', 60]]),
    ],
  },
  {
    title: 'Backend Development',
    category: 'Web Development',
    level: 'Intermediate',
    price: 3499,
    originalPrice: 5499,
    duration: '45 hours',
    thumbnail: img('photo-1558494949-ef010cbdcc31'),
    rating: 4.7,
    ratingCount: 720,
    shortDescription: 'Design secure, scalable APIs with Node.js, databases, authentication and caching.',
    description:
      'Learn how real backend systems are designed. Cover API design, SQL and NoSQL databases, authentication, testing, background jobs and deployment patterns used by modern engineering teams.',
    instructor: { name: 'Vikram Singh', title: 'Backend Engineer', bio: 'Vikram builds high-traffic payment and logistics systems and writes about distributed systems.' },
    learnOutcomes: [
      'Design clean REST APIs',
      'Work with MongoDB and relational databases',
      'Implement authentication and authorization',
      'Write tests for API endpoints',
      'Deploy and monitor a backend service',
    ],
    requirements: ['Working knowledge of JavaScript', 'Basic command line skills'],
    modules: [
      mod('API Design', [['REST principles', 25, true], ['Project structure with MVC', 30], ['Validation and errors', 30]]),
      mod('Databases', [['Modelling data in MongoDB', 40], ['SQL basics for backend developers', 40], ['Indexes and performance', 30]]),
      mod('Security and Quality', [['Password hashing and JWT', 35], ['Role-based access control', 30], ['Testing APIs', 35]]),
      mod('Going to Production', [['Environment configuration', 20], ['Logging and monitoring', 25], ['Deployment checklist', 30]]),
    ],
  },
  {
    title: 'UI/UX Design',
    category: 'Design',
    level: 'Beginner',
    price: 2799,
    originalPrice: 4299,
    duration: '38 hours',
    thumbnail: img('photo-1561070791-2526d30994b5'),
    rating: 4.9,
    ratingCount: 940,
    shortDescription: 'Research, wireframe, prototype and ship delightful product experiences in Figma.',
    description:
      'Learn the complete product design process: user research, information architecture, wireframes, visual design systems and interactive prototypes. Finish with a case study you can show to employers.',
    instructor: { name: 'Meera Iyer', title: 'Lead Product Designer', bio: 'Meera has designed fintech and edtech products used by millions and mentors early-career designers.' },
    learnOutcomes: [
      'Run user research and create personas',
      'Design wireframes and user flows',
      'Build a consistent visual design system',
      'Prototype interactions in Figma',
      'Present a professional portfolio case study',
    ],
    requirements: ['No design background needed', 'A free Figma account'],
    modules: [
      mod('Design Thinking', [['What great UX looks like', 15, true], ['User research methods', 35], ['Personas and journeys', 30]]),
      mod('Wireframes and Flows', [['Information architecture', 30], ['Low-fidelity wireframes', 35]]),
      mod('Visual Design', [['Typography and colour', 35], ['Building a design system', 45], ['Accessibility basics', 25]]),
      mod('Prototyping and Portfolio', [['Interactive prototypes in Figma', 40], ['Usability testing', 30], ['Writing your case study', 35]]),
    ],
  },
  {
    title: 'Python Programming',
    category: 'Programming',
    level: 'Beginner',
    price: 1999,
    originalPrice: 3499,
    duration: '32 hours',
    thumbnail: img('photo-1526379095098-d400fd0bf935'),
    rating: 4.8,
    ratingCount: 1530,
    shortDescription: 'Learn Python from zero: syntax, data structures, OOP, files and real-world automation.',
    description:
      'The friendliest way to start programming. Learn Python fundamentals, write clean functions and classes, work with files and APIs and automate everyday tasks through hands-on mini projects.',
    instructor: { name: 'Arjun Mehta', title: 'Software Engineer and Educator', bio: 'Arjun has taught Python to 20,000+ learners and builds data tooling for a leading analytics company.' },
    learnOutcomes: [
      'Write clean Python programs',
      'Use lists, dictionaries, sets and tuples confidently',
      'Apply object-oriented programming',
      'Read and write files, call APIs',
      'Automate tasks with scripts',
    ],
    requirements: ['No programming experience needed', 'Python 3 installed (we show you how)'],
    modules: [
      mod('Python Basics', [['Installing Python and your first script', 15, true], ['Variables and data types', 25], ['Conditions and loops', 30]]),
      mod('Data Structures and Functions', [['Lists, tuples and dictionaries', 35], ['Functions and modules', 30], ['Comprehensions', 20]]),
      mod('OOP and Files', [['Classes and objects', 35], ['Working with files and JSON', 25], ['Error handling', 20]]),
      mod('Projects', [['Automation script', 40], ['Calling a public API', 35]]),
    ],
  },
];

const run = async () => {
  await connectDB();

  if (process.argv.includes('--destroy')) {
    if (process.env.NODE_ENV === 'production') {
      console.error('Refusing to wipe data when NODE_ENV=production');
      process.exit(1);
    }
    await Promise.all([User.deleteMany(), Course.deleteMany(), Enrollment.deleteMany(), Payment.deleteMany()]);
    console.log('All users, courses, enrollments and payments removed.');
    return;
  }

  const { ADMIN_NAME = 'Aanchal Verma', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env');

  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (!existingAdmin) {
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
    console.log(`Admin created: ${ADMIN_EMAIL}`);
  } else {
    console.log(`Admin already exists: ${ADMIN_EMAIL}`);
  }

  let added = 0;
  for (const c of courses) {
    // eslint-disable-next-line no-await-in-loop
    if (await Course.exists({ title: c.title })) continue;
    // eslint-disable-next-line no-await-in-loop
    await Course.create({ ...c, isDemoRating: true, isPublished: true });
    added += 1;
  }
  console.log(`Courses added: ${added} (skipped ${courses.length - added} existing)`);
};

run()
  .catch((e) => {
    console.error('Seed failed:', e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
