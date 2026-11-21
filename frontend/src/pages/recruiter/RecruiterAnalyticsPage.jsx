import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Briefcase,
  CheckCircle2,
  Calendar,
  Eye,
  FileCheck,
} from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';

export const RecruiterAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        const res = await recruiterService.getAnalytics();
        if (res.success) {
          setAnalytics(res.data);
        }
      } catch (err) {
        console.error('Failed to load recruiter analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const {
    totalJobs = 0,
    activeJobs = 0,
    totalApplications = 0,
    shortlistedCount = 0,
    interviewedCount = 0,
    selectedCount = 0,
    rejectedCount = 0,
    conversionRate = '0%',
    shortlistRate = '0%',
    jobBreakdown = [],
  } = analytics || {};

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Recruitment & Hiring Funnel Analytics
        </h1>
        <p className="text-xs text-slate-500">
          Real-time hiring metrics calculated directly from active database candidate interactions
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Jobs', value: activeJobs, sub: `${totalJobs} total postings`, icon: Briefcase, color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/60' },
          { label: 'Total Received Applicants', value: totalApplications, sub: 'Across all listings', icon: Users, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
          { label: 'Shortlist Rate', value: shortlistRate, sub: `${shortlistedCount} candidates shortlisted`, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
          { label: 'Hire Conversion Rate', value: conversionRate, sub: `${selectedCount} offers accepted`, icon: TrendingUp, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60' },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <Card key={idx} className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{item.value}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{item.sub}</p>
              </div>
              <div className={`p-3 rounded-xl ${item.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Visual Hiring Funnel Card */}
      <Card className="p-6 space-y-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary-600" />
          Hiring Pipeline Funnel Breakdown
        </h3>

        <div className="space-y-4">
          {[
            { stage: '1. Applications Received', count: totalApplications, pct: 100, color: 'bg-primary-500' },
            { stage: '2. Under Active Review', count: Math.max(0, totalApplications - rejectedCount), pct: totalApplications ? Math.round(((totalApplications - rejectedCount) / totalApplications) * 100) : 0, color: 'bg-sky-500' },
            { stage: '3. Shortlisted Profiles', count: shortlistedCount, pct: totalApplications ? Math.round((shortlistedCount / totalApplications) * 100) : 0, color: 'bg-indigo-500' },
            { stage: '4. Interviews Scheduled', count: interviewedCount, pct: totalApplications ? Math.round((interviewedCount / totalApplications) * 100) : 0, color: 'bg-amber-500' },
            { stage: '5. Offers / Selected', count: selectedCount, pct: totalApplications ? Math.round((selectedCount / totalApplications) * 100) : 0, color: 'bg-emerald-500' },
          ].map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">{item.stage}</span>
                <span className="text-slate-900 dark:text-white">
                  {item.count} candidates ({item.pct}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full ${item.color} rounded-full transition-all duration-500`}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Job-wise breakdown table */}
      <Card className="p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Job-Wise Performance Statistics
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3">Position</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Applications</th>
                <th className="py-2.5 px-3">Total Views</th>
                <th className="py-2.5 px-3">Conversion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {jobBreakdown.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                    {j.title}
                  </td>
                  <td className="py-3 px-3">
                    <Badge variant={j.status === 'Published' ? 'success' : 'default'}>
                      {j.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 font-semibold text-primary-600">
                    {j.applicationsCount} applicants
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {j.views} views
                  </td>
                  <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                    {j.views > 0 ? `${((j.applicationsCount / j.views) * 100).toFixed(1)}%` : '0%'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
