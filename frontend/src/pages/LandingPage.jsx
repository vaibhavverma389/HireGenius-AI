import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Search,
  MapPin,
  Briefcase,
  Bot,
  FileCheck,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Building2,
  Layers,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const LandingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?keyword=${encodeURIComponent(searchQuery)}&location=${encodeURIComponent(locationQuery)}`);
  };

  const featureCards = [
    {
      icon: Sparkles,
      title: 'AI Resume Analyzer',
      description: 'Upload your PDF resume to receive a comprehensive 0-100 health score, section evaluations, and Gemini-enhanced bullet points.',
      badge: 'Gemini 1.5',
      link: '/ai/resume-analyzer',
    },
    {
      icon: FileCheck,
      title: 'ATS Match Engine',
      description: 'Compare your resume against any job description. Receive simulated ATS match percentage, keyword analysis, and skill gap roadmaps.',
      badge: 'Explainable AI',
      link: '/ai/ats-checker',
    },
    {
      icon: Bot,
      title: 'AI Mock Interviews',
      description: 'Practice interactive technical & HR interview rounds tailored to your role (React, Node, Python, DSA, System Design) with real-time AI feedback.',
      badge: 'Interactive',
      link: '/ai/mock-interview',
    },
    {
      icon: ShieldAlert,
      title: 'Job Fraud Shield',
      description: 'Automated hybrid heuristic & LLM screening guards candidates against unrealistic salary scams, duplicate posts, and unverified recruiters.',
      badge: 'Security Guard',
      link: '/jobs',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden bg-gradient-to-b from-primary-500/5 via-transparent to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Top Announcement Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100 dark:bg-primary-950/80 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-primary-600 animate-pulse" />
            <span>Next-Generation Intelligent Recruitment Platform</span>
          </div>

          {/* Hero Headline */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight">
            Connecting Top Talent with Future Companies using{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-indigo-600 to-primary-500">
              Explainable AI
            </span>
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Eliminate recruitment blindspots with AI resume diagnostics, explainable ATS compatibility matching, interactive mock interviews, and automated recruiter workflows.
          </p>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleSearch}
            className="max-w-3xl mx-auto bg-white dark:bg-slate-900 p-2 sm:p-2.5 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="flex-1 flex items-center gap-2 px-3 py-2 w-full">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Job title, skills (e.g. React, Node.js, AI Engineer)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
            </div>
            <div className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 flex items-center gap-2 px-3 py-2 w-full">
              <MapPin className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="City or Remote (e.g. Bengaluru, Remote)..."
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                className="w-full bg-transparent border-none text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
            </div>
            <Button type="submit" size="md" className="w-full sm:w-auto px-6">
              Search Jobs
            </Button>
          </form>

          {/* Quick Trending Tags */}
          <div className="flex items-center justify-center flex-wrap gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Trending:</span>
            {['Full-Stack MERN', 'Generative AI', 'React.js', 'Node.js', 'Python', 'Remote', 'DevOps'].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearchQuery(tag);
                  navigate(`/jobs?keyword=${encodeURIComponent(tag)}`);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-950/50 hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Stats Bar */}
          <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { label: 'Verified Tech Jobs', value: '1,250+' },
              { label: 'ATS Match Precision', value: '98.5%' },
              { label: 'Active Recruiters', value: '380+' },
              { label: 'AI Mock Rounds Held', value: '14,000+' },
            ].map((stat, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-xs">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <Badge variant="primary">AI Innovation Suite</Badge>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            Built with Google Gemini AI Intelligence
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            From resume health to interview readiness and fraud detection, intelligent automation streamlines every stage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featureCards.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <Card key={index} hover className="flex flex-col justify-between p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-primary-50 dark:bg-primary-950/60 rounded-xl text-primary-600 dark:text-primary-400">
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="info">{feat.badge}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{feat.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{feat.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    to={feat.link}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:hover:text-primary-400"
                  >
                    Launch Feature <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 3-Step Candidate Journey */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-100/60 dark:bg-slate-900/40 rounded-3xl p-8 sm:p-12 border border-slate-200/60 dark:border-slate-800/60">
        <div className="text-center space-y-3 mb-10">
          <Badge variant="success">Workflow</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            How The Intelligent Recruitment Engine Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {[
            {
              step: '01',
              title: 'Upload & Parse Resume',
              desc: 'Upload your PDF or Word resume. Our OCR and Gemini extractor parses technical competencies, work history, and formatting scores.',
            },
            {
              step: '02',
              title: 'ATS & Skill Match Analysis',
              desc: 'Our semantic analyzer cross-examines your profile with thousands of live postings, providing exact keyword matches and skill gap roadmaps.',
            },
            {
              step: '03',
              title: 'One-Click Apply & Track',
              desc: 'Apply directly with your active resume. Track application stages in real time with automated Socket.IO status notifications.',
            },
          ].map((item, idx) => (
            <div key={idx} className="space-y-3 p-4">
              <span className="text-4xl font-extrabold text-primary-600/30 dark:text-primary-400/20">{item.step}</span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recruiter & Candidate Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-8 bg-gradient-to-br from-primary-600 to-indigo-700 text-white border-none shadow-lg">
            <span className="text-xs uppercase font-bold tracking-wider text-primary-200">For Job Seekers</span>
            <h3 className="text-2xl font-bold mt-2 mb-3">Supercharge Your Career Search</h3>
            <p className="text-sm text-primary-100 mb-6 leading-relaxed">
              Diagnose your resume, practice custom mock interviews, and land high-paying engineering roles with AI feedback.
            </p>
            <Link to="/register">
              <Button variant="secondary" size="md">
                Create Candidate Account
              </Button>
            </Link>
          </Card>

          <Card className="p-8 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none shadow-lg">
            <span className="text-xs uppercase font-bold tracking-wider text-slate-400">For Employers</span>
            <h3 className="text-2xl font-bold mt-2 mb-3">Hire 10x Faster with AI Screening</h3>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              Post job openings, leverage automatic AI applicant ranking, schedule video interviews, and track your hiring pipeline.
            </p>
            <Link to="/register">
              <Button variant="primary" size="md">
                Register as Recruiter
              </Button>
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
};
