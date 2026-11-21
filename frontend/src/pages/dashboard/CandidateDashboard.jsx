import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  Bot,
  Bookmark,
  TrendingUp,
  ArrowRight,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import api from '../../services/api';

export const CandidateDashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    applied: 0,
    underReview: 0,
    shortlisted: 0,
    saved: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCandidateData = async () => {
      try {
        const [appRes, bookRes] = await Promise.all([
          api.get('/candidate/applications').catch(() => ({ data: { data: [] } })),
          api.get('/candidate/bookmarks').catch(() => ({ data: { data: [] } })),
        ]);

        const apps = appRes.data?.data || [];
        const bookmarks = bookRes.data?.data || [];

        setRecentApplications(apps.slice(0, 5));
        setStats({
          applied: apps.length,
          underReview: apps.filter((a) => a.status === 'Under Review').length,
          shortlisted: apps.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview Scheduled').length,
          saved: bookmarks.length,
        });
      } catch (err) {
        console.warn('Dashboard fetch notice:', err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCandidateData();
  }, []);

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Shortlisted':
      case 'Selected':
        return 'success';
      case 'Under Review':
      case 'Interview Scheduled':
        return 'info';
      case 'Rejected':
        return 'danger';
      case 'Withdrawn':
        return 'warning';
      default:
        return 'default';
    }
  };

  const completionScore = profile?.profileCompletionScore || 85;

  return (
    <div className="space-y-8 pb-10">
      {/* Top Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-primary-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Welcome back, {user?.name}!</h1>
            <Badge variant="primary" className="bg-white/20 text-white border-none">
              Candidate
            </Badge>
          </div>
          <p className="text-xs text-primary-100 max-w-xl">
            {profile?.headline || 'Explore curated job recommendations and elevate your interview readiness with Gemini AI.'}
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="secondary" size="sm" icon={Briefcase}>
            Explore Jobs
          </Button>
        </Link>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Applications', count: stats.applied, icon: FileText, color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/60' },
          { label: 'Under Active Review', count: stats.underReview, icon: Clock, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' },
          { label: 'Shortlisted / Interviews', count: stats.shortlisted, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
          { label: 'Saved Bookmarks', count: stats.saved, icon: Bookmark, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <Card key={idx} className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{item.count}</p>
              </div>
              <div className={`p-3 rounded-xl ${item.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* AI Intelligence Toolkit Card Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-600" />
            AI Career Advancement Suite
          </h2>
          <span className="text-xs text-slate-400">Powered by Google Gemini 1.5</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card hover className="p-5 flex flex-col justify-between border-primary-100 dark:border-primary-900/50">
            <div className="space-y-2">
              <div className="p-2.5 bg-primary-50 dark:bg-primary-950/60 text-primary-600 rounded-xl w-fit">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Resume Analyzer</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Receive section-wise scores out of 100, bullet-point revisions, and identify missing technical skills.
              </p>
            </div>
            <Link to="/ai/resume-analyzer" className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" className="w-full text-xs">
                Analyze My Resume
              </Button>
            </Link>
          </Card>

          <Card hover className="p-5 flex flex-col justify-between border-indigo-100 dark:border-indigo-900/50">
            <div className="space-y-2">
              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 rounded-xl w-fit">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">ATS Compatibility Matcher</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Paste any job description to calculate estimated keyword overlap, missing skills, and tailored advice.
              </p>
            </div>
            <Link to="/ai/ats-checker" className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" className="w-full text-xs">
                Check ATS Match
              </Button>
            </Link>
          </Card>

          <Card hover className="p-5 flex flex-col justify-between border-purple-100 dark:border-purple-900/50">
            <div className="space-y-2">
              <div className="p-2.5 bg-purple-50 dark:bg-purple-950/60 text-purple-600 rounded-xl w-fit">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Interactive AI Mock Interview</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Practice customized technical or behavioral questions (React, Node, Python, DSA) with instant Gemini evaluations.
              </p>
            </div>
            <Link to="/ai/mock-interview" className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Button variant="outline" size="sm" className="w-full text-xs">
                Start Mock Round
              </Button>
            </Link>
          </Card>
        </div>
      </div>

      {/* Recent Applications Section */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Job Applications</h3>
            <p className="text-xs text-slate-500">Track current status and interview schedules</p>
          </div>
          <Link
            to="/candidate/applications"
            className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <Briefcase className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-500">You haven't submitted any job applications yet.</p>
            <Link to="/jobs" className="inline-block mt-3">
              <Button variant="primary" size="sm">Browse Available Jobs</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">Position</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Applied On</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {recentApplications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      {app.job?.title || 'Software Engineer'}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                      {app.job?.company?.name || 'TechCorp Innovations'}
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant={getStatusBadgeVariant(app.status)}>
                        {app.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to={`/candidate/applications`}
                        className="p-1.5 text-slate-400 hover:text-primary-600 inline-flex items-center"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
