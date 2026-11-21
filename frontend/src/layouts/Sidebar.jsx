import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Bookmark,
  Sparkles,
  Bot,
  MessageSquare,
  Building,
  Users,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Calendar,
  FileCheck,
  ShieldAlert,
  ClipboardList,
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
    { to: '/ai/mock-interview', label: 'AI Mock Interview', icon: Bot, highlight: true },
    { to: '/ai/career-assistant', label: 'AI Career Coach', icon: MessageSquare, highlight: true },
    { to: '/candidate/bookmarks', label: 'Saved Jobs', icon: Bookmark },
    { to: '/candidate/profile', label: 'Profile & Resume', icon: Users },
  ];

  const recruiterLinks = [
    { to: '/dashboard/recruiter', label: 'Recruiter Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/recruiter/jobs/create', label: 'Post New Job', icon: Sparkles, highlight: true },
    { to: '/recruiter/applicants', label: 'Applicant Pipeline', icon: Users },
    { to: '/recruiter/interviews', label: 'Interviews', icon: Calendar },
    { to: '/recruiter/company', label: 'Company Profile', icon: Building },
    { to: '/recruiter/analytics', label: 'Hiring Analytics', icon: BarChart3 },
  ];

  const adminLinks = [
    { to: '/dashboard/admin', label: 'Admin Console', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/companies', label: 'Company KYC & Approval', icon: CheckCircle },
    { to: '/admin/fraud-reports', label: 'Job Fraud Moderation', icon: ShieldAlert, highlight: true },
    { to: '/admin/analytics', label: 'Platform Metrics', icon: BarChart3 },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList },
  ];

  const links =
    role === 'admin'
      ? adminLinks
      : role === 'recruiter'
      ? recruiterLinks
      : candidateLinks;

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
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Resume health scoring, ATS simulation, and smart fraud alerts are live.
          </p>
        </div>
      </div>
    </aside>
  );
};
