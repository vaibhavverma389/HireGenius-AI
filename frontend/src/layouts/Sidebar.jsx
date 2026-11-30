import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Sparkles,
  Building,
  Users,
  FileCheck,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();
  const role = user?.role || 'candidate';

  const candidateLinks = [
    { to: '/dashboard/candidate', label: 'Overview', icon: LayoutDashboard },
    { to: '/jobs', label: 'Browse Jobs', icon: Briefcase },
    { to: '/candidate/applications', label: 'My Applications', icon: FileCheck },
    { to: '/ai/resume-analyzer', label: 'AI Resume Score', icon: Sparkles, highlight: true },
    { to: '/ai/ats-checker', label: 'ATS Job Matcher', icon: FileText, highlight: true },
    { to: '/candidate/profile', label: 'Profile & Resume', icon: Users },
  ];

  const recruiterLinks = [
    { to: '/dashboard/recruiter', label: 'Recruiter Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/recruiter/jobs/create', label: 'Post New Job', icon: Sparkles, highlight: true },
    { to: '/recruiter/applicants', label: 'Applicant Pipeline', icon: Users },
    { to: '/recruiter/company', label: 'Company Profile', icon: Building },
  ];

  const links = role === 'recruiter' ? recruiterLinks : candidateLinks;

  return (
    <aside className="w-64 flex-shrink-0 hidden md:block border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3">
            {role.toUpperCase()} PORTAL
          </span>
          <nav className="mt-2 space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    } ${item.highlight && !isActive ? 'text-primary-700 dark:text-primary-300 font-medium' : ''}`
                  }
                >
                  <Icon className={`w-4 h-4 ${item.highlight ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Role Helper Banner */}
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-primary-500/10 to-indigo-500/10 border border-primary-200/50 dark:border-primary-800/50">
          <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-semibold text-xs mb-1">
            <Sparkles className="w-3.5 h-3.5 text-primary-600" />
            Gemini AI Ready
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            AI-driven resume parsing and intelligent ATS matching enabled.
          </p>
        </div>
      </div>
    </aside>
  );
};
