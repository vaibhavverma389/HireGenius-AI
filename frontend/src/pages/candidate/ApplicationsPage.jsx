import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck,
  Building,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  MessageSquare,
  Ban,
  Calendar,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const ApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Withdraw Modal State
  const [selectedApp, setSelectedApp] = useState(null);
  const [withdrawReason, setWithdrawReason] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const res = await candidateService.getApplications();
      if (res.success) {
        setApplications(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdrawConfirm = async () => {
    if (!selectedApp) return;
    setIsWithdrawing(true);
    try {
      const res = await candidateService.withdrawApplication(
        selectedApp._id,
        withdrawReason || 'Candidate withdrew application'
      );
      if (res.success) {
        setSelectedApp(null);
        setWithdrawReason('');
        fetchApplications();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to withdraw application.');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const stages = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected'];

  const getStageIndex = (status) => {
    if (status === 'Withdrawn' || status === 'Rejected') return -1;
    return stages.indexOf(status);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Selected':
      case 'Shortlisted':
        return <Badge variant="success">{status}</Badge>;
      case 'Under Review':
        return <Badge variant="info">{status}</Badge>;
      case 'Interview Scheduled':
        return <Badge variant="purple">{status}</Badge>;
      case 'Rejected':
        return <Badge variant="danger">{status}</Badge>;
      case 'Withdrawn':
        return <Badge variant="warning">{status}</Badge>;
      default:
        return <Badge variant="primary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Application Management
          </h1>
          <p className="text-xs text-slate-500">
            Track real-time hiring progress, review notes, and interview notifications
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="primary" size="sm">
            Find More Jobs
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileCheck}
          title="No applications submitted yet"
          description="Explore thousands of open tech positions and apply directly with your active resume."
          actionLabel="Browse Available Jobs"
          onAction={() => (window.location.href = '/jobs')}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const currentStageIdx = getStageIndex(app.status);
            const isTerminalNegative = app.status === 'Rejected' || app.status === 'Withdrawn';

            return (
              <Card key={app._id} className="p-6 space-y-5">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-start gap-3.5">
                    {app.job?.company?.logo ? (
                      <img
                        src={app.job.company.logo}
                        alt=""
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 p-1 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-base flex-shrink-0">
                        {app.job?.company?.name?.charAt(0) || 'C'}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/jobs/${app.job?._id}`}
                          className="text-base font-bold text-slate-900 dark:text-white hover:text-primary-600 transition-colors"
                        >
                          {app.job?.title || 'Position'}
                        </Link>
                        {getStatusBadge(app.status)}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {app.job?.company?.name} • Applied on{' '}
                        {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {app.status !== 'Withdrawn' && app.status !== 'Rejected' && app.status !== 'Selected' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs text-rose-600 hover:bg-rose-50 border-rose-200"
                        onClick={() => setSelectedApp(app)}
                      >
                        Withdraw
                      </Button>
                    )}
                    <Link to={`/jobs/${app.job?._id}`}>
                      <Button variant="ghost" size="sm" className="text-xs">
                        View Posting <ExternalLink className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Progress Steps Indicator */}
                {!isTerminalNegative ? (
                  <div className="pt-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
                      Application Funnel
                    </span>
                    <div className="grid grid-cols-5 gap-2 text-center">
                      {stages.map((stage, sIdx) => {
                        const isCompleted = currentStageIdx >= sIdx;
                        const isCurrent = currentStageIdx === sIdx;

                        return (
                          <div key={stage} className="space-y-1.5">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                isCompleted
                                  ? 'bg-primary-600'
                                  : 'bg-slate-200 dark:bg-slate-800'
                              }`}
                            />
                            <p
                              className={`text-[10px] sm:text-xs font-semibold ${
                                isCurrent
                                  ? 'text-primary-600 dark:text-primary-400'
                                  : isCompleted
                                  ? 'text-slate-700 dark:text-slate-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {stage}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-500">
                    Application marked as{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {app.status}
                    </span>
                    {app.withdrawnReason && ` • Note: ${app.withdrawnReason}`}
                  </div>
                )}

                {/* Timeline Notes from Recruiter */}
                {app.statusHistory && app.statusHistory.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Recent Timeline Updates
                    </span>
                    <div className="space-y-2">
                      {app.statusHistory.slice(-2).map((item, tIdx) => (
                        <div
                          key={tIdx}
                          className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400"
                        >
                          <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {item.status}:
                          </span>
                          <span>{item.note || 'Status updated'}</span>
                          <span className="text-[10px] text-slate-400 ml-auto">
                            {new Date(item.changedAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Withdraw Confirmation Modal */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title="Withdraw Application"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Are you sure you want to withdraw your application for{' '}
            <span className="font-bold text-slate-800 dark:text-white">
              {selectedApp?.job?.title}
            </span>{' '}
            at {selectedApp?.job?.company?.name}? This action cannot be undone.
          </p>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Reason for Withdrawal (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Accepted another offer, relocation..."
              value={withdrawReason}
              onChange={(e) => setWithdrawReason(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setSelectedApp(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isWithdrawing}
              onClick={handleWithdrawConfirm}
              icon={Ban}
            >
              Confirm Withdrawal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
