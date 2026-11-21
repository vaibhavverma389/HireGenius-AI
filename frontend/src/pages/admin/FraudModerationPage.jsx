import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  UserX,
  ExternalLink,
  Briefcase,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const FraudModerationPage = () => {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getFraudReports();
      if (res.success) {
        setReports(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load fraud reports:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleModerate = async (reportId, actionTaken) => {
    const confirmMsg =
      actionTaken === 'Job Removed'
        ? 'Are you sure you want to remove and archive this job posting?'
        : actionTaken === 'Recruiter Suspended'
        ? 'Are you sure you want to suspend this recruiter and archive the job?'
        : 'Dismiss this report?';

    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await adminService.resolveFraudReport(reportId, {
        status: actionTaken === 'None' ? 'Dismissed' : 'Action Taken',
        adminActionTaken: actionTaken,
        adminNotes: `Moderation executed by admin: ${actionTaken}`,
      });
      if (res.success) {
        fetchReports();
      }
    } catch (err) {
      alert('Failed to execute moderation action');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Job Fraud & Scam Moderation Queue
        </h1>
        <p className="text-xs text-slate-500">
          Investigate reported job listings, suspicious salary promises, and fraudulent postings
        </p>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="Fraud moderation queue is clear"
          description="There are currently no pending candidate job fraud reports."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <Card key={rep._id} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {rep.job?.title || 'Reported Job'}
                    </h3>
                    <Badge variant="danger">{rep.reason}</Badge>
                    <Badge variant={rep.status === 'Pending' ? 'warning' : 'default'}>
                      {rep.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-500">
                    Reported by {rep.reportedBy?.name} ({rep.reportedBy?.email}) on{' '}
                    {new Date(rep.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <Badge variant="purple" size="md">
                  Risk Score: {rep.job?.fraudRiskScore || 25}/100
                </Badge>
              </div>

              {rep.details && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">
                    Candidate Report Details:
                  </span>
                  <p>"{rep.details}"</p>
                </div>
              )}

              {rep.status === 'Pending' && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => handleModerate(rep._id, 'None')}
                  >
                    Dismiss Report
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="text-xs"
                    icon={Trash2}
                    onClick={() => handleModerate(rep._id, 'Job Removed')}
                  >
                    Remove Fraudulent Job
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="text-xs"
                    icon={UserX}
                    onClick={() => handleModerate(rep._id, 'Recruiter Suspended')}
                  >
                    Suspend Recruiter Account
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
