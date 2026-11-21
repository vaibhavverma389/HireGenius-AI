import React from 'react';
import { Briefcase, Heart, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary-600 rounded-xl text-white">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-white">
                TalentIQ <span className="text-primary-600">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Enterprise AI-Powered Job Portal and Intelligent Recruitment Platform with Google Gemini 1.5 LLM integration.
            </p>
            <p className="text-xs text-slate-400">
              Final-Year B.Tech CSE Major Capstone Project.
            </p>
          </div>

          {/* Candidates */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              For Job Seekers
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/jobs" className="hover:text-primary-600 transition-colors">
                  Explore Tech Jobs
                </Link>
              </li>
              <li>
                <Link to="/ai/resume-analyzer" className="hover:text-primary-600 transition-colors">
                  AI Resume Health Score
                </Link>
              </li>
              <li>
                <Link to="/ai/ats-checker" className="hover:text-primary-600 transition-colors">
                  ATS Compatibility Checker
                </Link>
              </li>
              <li>
                <Link to="/ai/mock-interview" className="hover:text-primary-600 transition-colors">
                  AI Mock Interview Practice
                </Link>
              </li>
            </ul>
          </div>

          {/* Recruiters */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              For Employers
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/register" className="hover:text-primary-600 transition-colors">
                  Create Employer Account
                </Link>
              </li>
              <li>
                <Link to="/recruiter/jobs/create" className="hover:text-primary-600 transition-colors">
                  Post a Job Opening
                </Link>
              </li>
              <li>
                <Link to="/recruiter/analytics" className="hover:text-primary-600 transition-colors">
                  Hiring Funnel Analytics
                </Link>
              </li>
              <li>
                <Link to="/companies" className="hover:text-primary-600 transition-colors">
                  Verified Company Directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Technology Stack & Compliance */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Built With Modern Stack
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
              MERN Stack, Google Gemini AI Studio, Tailwind CSS, Socket.IO, JWT Security & Cloudinary.
            </p>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-slate-600 dark:hover:text-slate-200">
                <Github className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-slate-600 dark:hover:text-slate-200">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="mailto:contact@aijobportal.com" className="hover:text-slate-600 dark:hover:text-slate-200">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} TalentIQ AI Recruitment Platform. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Engineered with precision for B.Tech Major Project Submission.
          </p>
        </div>
      </div>
    </footer>
  );
};
