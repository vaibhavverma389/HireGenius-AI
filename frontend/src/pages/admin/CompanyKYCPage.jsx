import React, { useState, useEffect } from 'react';
import {
  Building,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Users,
  MapPin,
  Clock,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const CompanyKYCPage = () => {
  const [companies, setCompanies] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Reject Modal
  const [rejectingCompany, setRejectingCompany] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCompanies = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getCompanies({
        status: statusFilter || undefined,
      });
      if (res.success) {
        setCompanies(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [statusFilter]);

  const handleApprove = async (company) => {
    try {
      const res = await adminService.verifyCompany(company._id, 'Verified');
      if (res.success) {
        fetchCompanies();
      }
    } catch (err) {
      alert('Failed to approve company');
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectingCompany) return;
    setIsSubmitting(true);
    try {
      const res = await adminService.verifyCompany(
        rejectingCompany._id,
        'Rejected',
        rejectionReason || 'KYC documentation does not meet platform requirements'
      );
      if (res.success) {
        setRejectingCompany(null);
        setRejectionReason('');
        fetchCompanies();
      }
    } catch (err) {
      alert('Failed to reject company');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Company KYC & Employer Verification
          </h1>
          <p className="text-xs text-slate-500">
            Audit employer registrations, examine documentation, and assign verification badges
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-200 dark:bg-slate-800 rounded-xl">
          {[
            { label: 'All', value: '' },
            { label: 'Pending Review', value: 'Pending' },
            { label: 'Verified', value: 'Verified' },
            { label: 'Rejected', value: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                statusFilter === tab.value
                  ? 'bg-white dark:bg-slate-900 text-primary-600 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building}
          title="No companies found"
          description="Company verification requests will appear here once submitted by recruiters."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {companies.map((c) => (
            <Card key={c._id} className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    {c.logo ? (
                      <img
                        src={c.logo}
                        alt=""
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 p-1 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-base flex-shrink-0">
                        {c.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {c.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Created by {c.createdBy?.name || 'Recruiter'} ({c.createdBy?.email})
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant={
                      c.verificationStatus === 'Verified'
                        ? 'success'
                        : c.verificationStatus === 'Rejected'
                        ? 'danger'
                        : 'warning'
                    }
                  >
                    {c.verificationStatus}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {c.description || 'No company description provided.'}
                </p>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                  <div>Industry: <span className="font-semibold text-slate-700 dark:text-slate-300">{c.industry}</span></div>
                  <div>Size: <span className="font-semibold text-slate-700 dark:text-slate-300">{c.companySize}</span></div>
                  <div>Location: <span className="font-semibold text-slate-700 dark:text-slate-300">{c.location?.city || 'India'}</span></div>
                  <div>Founded: <span className="font-semibold text-slate-700 dark:text-slate-300">{c.foundedYear || 'N/A'}</span></div>
                </div>

                {c.rejectionReason && (
                  <p className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg">
                    Rejection note: {c.rejectionReason}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                {c.website ? (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-primary-600 font-semibold flex items-center gap-1 hover:underline"
                  >
                    Website <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  {c.verificationStatus !== 'Verified' && (
                    <Button
                      variant="success"
                      size="sm"
                      className="text-xs"
                      icon={CheckCircle2}
                      onClick={() => handleApprove(c)}
                    >
                      Approve KYC
                    </Button>
                  )}
                  {c.verificationStatus !== 'Rejected' && (
                    <Button
                      variant="danger"
                      size="sm"
                      className="text-xs"
                      icon={XCircle}
                      onClick={() => setRejectingCompany(c)}
                    >
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      <Modal
        isOpen={!!rejectingCompany}
        onClose={() => setRejectingCompany(null)}
        title="Reject Company Verification"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Please provide a justification for declining verification for{' '}
            <span className="font-bold text-slate-800 dark:text-white">{rejectingCompany?.name}</span>. This explanation will be sent to the recruiter.
          </p>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Rejection Reason
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Incomplete corporate identity, suspicious contact details..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setRejectingCompany(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleRejectConfirm}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
