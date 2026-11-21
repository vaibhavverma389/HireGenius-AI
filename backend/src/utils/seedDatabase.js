const mongoose = require('mongoose');
const config = require('../config/env');
const User = require('../models/User');
const Company = require('../models/Company');
const RecruiterProfile = require('../models/RecruiterProfile');
const CandidateProfile = require('../models/CandidateProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const logger = require('./logger');

const seedData = async () => {
  try {
    logger.info('Connecting to database for seeding...');
    await mongoose.connect(config.mongoUri);
    logger.info('Connected to MongoDB. Purging existing test records...');

    // Clean up test collections
    await Promise.all([
      User.deleteMany({}),
      Company.deleteMany({}),
      RecruiterProfile.deleteMany({}),
      CandidateProfile.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      Resume.deleteMany({}),
    ]);

    logger.info('Creating Demo Users...');

    // 1. Create Admin
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@jobportal.com',
      password: 'Admin@123456',
      role: 'admin',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    });

    // 2. Create Recruiter
    const recruiterUser = await User.create({
      name: 'Sarah Jenkins',
      email: 'recruiter@techcorp.com',
      password: 'Recruiter@123456',
      role: 'recruiter',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    });

    // 3. Create Candidate
    const candidateUser = await User.create({
      name: 'Alex Rivera',
      email: 'candidate@example.com',
      password: 'Candidate@123456',
      role: 'candidate',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    });

    // 4. Create Company
    const company = await Company.create({
      name: 'TechCorp Innovations',
      slug: 'techcorp-innovations',
      logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200',
      description: 'TechCorp is a premier enterprise cloud and artificial intelligence platform provider.',
      website: 'https://techcorp-demo.example.com',
      industry: 'Software & Technology',
      companySize: '51-200',
      location: {
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        address: 'Outer Ring Road, Bellandur',
      },
      foundedYear: 2018,
      verificationStatus: 'Verified',
      verifiedAt: new Date(),
      verifiedBy: adminUser._id,
      createdBy: recruiterUser._id,
    });

    // 5. Link Recruiter Profile
    await RecruiterProfile.create({
      user: recruiterUser._id,
      company: company._id,
      designation: 'Lead Technical Recruiter',
      phone: '+91 98765 43210',
      department: 'Engineering Talent Acquisition',
      isAccountVerified: true,
      verifiedAt: new Date(),
      verifiedBy: adminUser._id,
    });

    // 6. Create Candidate Resume & Profile
    const resume = await Resume.create({
      candidate: candidateUser._id,
      title: 'Alex_Rivera_FullStack_Resume.pdf',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf',
      fileSize: 1048576,
      parsedText: 'Alex Rivera. Senior Full-Stack Engineer with 3+ years experience in React, Node.js, Express, MongoDB, Tailwind CSS, TypeScript, and AWS.',
      isDefault: true,
    });

    const candidateProfile = await CandidateProfile.create({
      user: candidateUser._id,
      headline: 'Full-Stack Developer | React, Node.js, Cloud Architectures',
      summary: 'Passionate software engineer with hands-on experience building scalable SaaS web applications and intelligent AI-powered solutions.',
      phone: '+91 91234 56789',
      location: {
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        isRemotePreferred: true,
      },
      skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Docker', 'RESTful APIs'],
      education: [
        {
          degree: 'B.Tech in Computer Science and Engineering',
          institution: 'National Institute of Technology',
          fieldOfStudy: 'Computer Science',
          startYear: 2020,
          endYear: 2024,
          grade: '8.8 CGPA',
        },
      ],
      experience: [
        {
          title: 'Software Development Engineer',
          company: 'Nexus Software Labs',
          location: 'Bengaluru, India',
          startDate: new Date('2024-01-01'),
          current: true,
          description: 'Developed high-throughput REST APIs and reactive React dashboards.',
        },
      ],
      projects: [
        {
          title: 'AI Resume Analyzer & ATS Simulator',
          description: 'Engineered an intelligent resume scoring engine with LLM embeddings.',
          technologies: ['React', 'Node.js', 'Gemini AI', 'Tailwind CSS'],
          liveUrl: 'https://demo-project.com',
          githubUrl: 'https://github.com/example/ai-resume-analyzer',
        },
      ],
      socialLinks: {
        linkedin: 'https://linkedin.com/in/alexrivera-demo',
        github: 'https://github.com/alexrivera-demo',
        portfolio: 'https://alexrivera.dev',
      },
      activeResume: resume._id,
      profileCompletionScore: 95,
    });

    // 7. Create Sample Jobs
    const job1 = await Job.create({
      title: 'Senior Full-Stack MERN Developer',
      company: company._id,
      recruiter: recruiterUser._id,
      description: 'We are seeking an experienced Full-Stack Developer to lead frontend and backend service architecture for our enterprise recruitment engine.',
      responsibilities: [
        'Design responsive React UI components using modern Tailwind CSS patterns',
        'Build scalable microservices and RESTful endpoints with Node.js and Express',
        'Optimize MongoDB aggregation pipelines and indexing strategies',
        'Integrate Google Gemini AI APIs for automated workflows',
      ],
      requirements: [
        '3+ years hands-on production experience in MERN stack',
        'Strong proficiency in JavaScript (ES6+), React hooks, and Node.js event loop',
        'Experience with WebSockets (Socket.IO) and asynchronous message queues',
        'Solid understanding of Git, CI/CD, and REST architectural principles',
      ],
      requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'RESTful APIs', 'Socket.IO'],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1200000,
      salaryMax: 1800000,
      salaryCurrency: 'INR',
      isSalaryDisclosed: true,
      location: {
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        workplaceType: 'Hybrid',
      },
      employmentType: 'Full-Time',
      openingsCount: 2,
      status: 'Published',
      fraudRiskScore: 5,
      fraudRiskLevel: 'Low',
      fraudAnalysis: {
        flags: [],
        reasoning: 'Verified legitimate enterprise recruiter profile and consistent salary standards.',
        evaluatedAt: new Date(),
      },
    });

    const job2 = await Job.create({
      title: 'AI / Machine Learning Engineer (LLMs & Generative AI)',
      company: company._id,
      recruiter: recruiterUser._id,
      description: 'Join our cutting-edge AI labs team building next-generation intelligent recruitment and talent matching engines with Google Gemini.',
      responsibilities: [
        'Implement prompt engineering and RAG pipelines for resume parsing and matching',
        'Fine-tune generative AI endpoints for automated candidate assessments',
        'Collaborate with backend architects to build low-latency AI inference pipelines',
      ],
      requirements: [
        'Proficiency in Python or modern Node.js AI SDKs',
        'Hands-on experience with LLM APIs (Gemini, OpenAI, Claude)',
        'Understanding of embeddings, vector databases, and semantic similarity',
      ],
      requiredSkills: ['Python', 'Generative AI', 'Gemini AI', 'Node.js', 'Machine Learning', 'API Development'],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 1400000,
      salaryMax: 2200000,
      salaryCurrency: 'INR',
      isSalaryDisclosed: true,
      location: {
        city: 'Hyderabad',
        state: 'Telangana',
        country: 'India',
        workplaceType: 'Remote',
      },
      employmentType: 'Full-Time',
      openingsCount: 1,
      status: 'Published',
      fraudRiskScore: 8,
      fraudRiskLevel: 'Low',
      fraudAnalysis: {
        flags: [],
        reasoning: 'Clear technical expectations and verified company background.',
        evaluatedAt: new Date(),
      },
    });

    // 8. Create Sample Application
    await Application.create({
      job: job1._id,
      candidate: candidateUser._id,
      resume: resume._id,
      coverLetter: 'I am excited to apply for the Senior Full-Stack MERN Developer position at TechCorp Innovations.',
      status: 'Under Review',
      statusHistory: [
        {
          status: 'Applied',
          changedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
          note: 'Initial application submitted through platform.',
        },
        {
          status: 'Under Review',
          changedAt: new Date(),
          changedBy: recruiterUser._id,
          note: 'Candidate profile and portfolio reviewed. Scheduled for engineering team screening.',
        },
      ],
      recruiterNotes: [
        {
          note: 'Strong portfolio with verified MERN and AI experience. High potential candidate.',
          author: recruiterUser._id,
          createdAt: new Date(),
        },
      ],
      aiMatchScore: 92,
      aiMatchSummary: 'Candidate possesses 6/7 required skills including React, Node.js, Express, and MongoDB. Experience matches requirement tier.',
    });

    job1.applicationsCount = 1;
    await job1.save();

    logger.info('========================================================');
    logger.info('🌱 SEED DATA CREATED SUCCESSFULLY!');
    logger.info('========================================================');
    logger.info('👤 DEMO ACCOUNTS FOR IMMEDIATE TESTING:');
    logger.info('  1. ADMIN:');
    logger.info('     Email:    admin@jobportal.com');
    logger.info('     Password: Admin@123456');
    logger.info('  2. RECRUITER:');
    logger.info('     Email:    recruiter@techcorp.com');
    logger.info('     Password: Recruiter@123456');
    logger.info('  3. CANDIDATE:');
    logger.info('     Email:    candidate@example.com');
    logger.info('     Password: Candidate@123456');
    logger.info('========================================================');

    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed database:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;
