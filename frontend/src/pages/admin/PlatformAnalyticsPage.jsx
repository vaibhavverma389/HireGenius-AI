import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Building,
  Briefcase,
  ShieldAlert,
  CheckCircle2,
  FileCheck,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';

export const PlatformAnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const res = await adminService.getAnalytics();
        if (res.success) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to load admin analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const {
    candidatesCount = 0,
    recruitersCount = 0,
    companiesCount = 0,
    verifiedCompaniesCount = 0,
    jobsCount = 0,
    applicationsCount = 0,
    reportsCount = 0,
  } = stats || {};

  const totalUsers = candidatesCount + recruitersCount + 1; // +1 for admin

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Platform Governance & KPI Analytics
        </h1>
        <p className="text-xs text-slate-500">
          Macro system performance indicators, recruitment throughput, and compliance metrics
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Registered Candidates', value: candidatesCount, sub: `${totalUsers} total users`, icon: Users, color: 'text-primary-600 bg-primary-50 dark:bg-primary-950/60' },
          { label: 'Registered Recruiters', value: recruitersCount, sub: 'Active employer accounts', icon: Briefcase, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
          { label: 'Verified Companies', value: `${verifiedCompaniesCount} / ${companiesCount}`, sub: `${companiesCount ? Math.round((verifiedCompaniesCount/companiesCount)*100) : 0}% verification rate`, icon: Building, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
          { label: 'Total Applications Filed', value: applicationsCount, sub: `${jobsCount} active job listings`, icon: FileCheck, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60' },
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

      {/* Macro System Ratios */}
      <Card className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary-600" />
          System Ratios & Engagement Health
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Applications Per Job Ratio
            </span>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {jobsCount > 0 ? (applicationsCount / jobsCount).toFixed(1) : 0}
            </p>
            <p className="text-[11px] text-slate-500">Average applications per published posting</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Company KYC Approval Rate
            </span>
            <p className="text-2xl font-bold text-emerald-600">
              {companiesCount > 0 ? `${((verifiedCompaniesCount / companiesCount) * 100).toFixed(0)}%` : '0%'}
            </p>
            <p className="text-[11px] text-slate-500">Employer background legitimacy ratio</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Pending Fraud Escalations
            </span>
            <p className="text-2xl font-bold text-rose-600">{reportsCount}</p>
            <p className="text-[11px] text-slate-500">Requires administrative resolution</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
