import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  FileText,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ExternalLink,
  MessageSquare,
  Plus,
  Send,
  Video,
} from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const ApplicantPipelinePage = () => {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const [applicants, setApplicants] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [statusFilter, setStatusFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Status Change / Note Modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Interview Schedule Modal
  const [interviewApp, setInterviewApp] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewType, setInterviewType] = useState('Technical');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/xyz-demo-link');
  const [instructions, setInstructions] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);

  const fetchApplicantsAndJobs = async () => {
    setIsLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        recruiterService.getJobs(),
        recruiterService.getApplicants({
          jobId: selectedJobId || undefined,
          status: statusFilter === 'All' ? undefined : statusFilter,
        }),
      ]);

      if (jobsRes.success) setJobs(jobsRes.data || []);
      if (appsRes.success) setApplicants(appsRes.data || []);
    } catch (err) {
      console.error('Failed to load applicant pipeline:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicantsAndJobs();
  }, [selectedJobId, statusFilter]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedApp || !newStatus) return;

    setIsUpdatingStatus(true);
    try {
      const res = await recruiterService.updateApplicationStatus(
        selectedApp._id,
        newStatus,
        internalNote
      );
      if (res.success) {
        setSelectedApp(null);
        setInternalNote('');
        fetchApplicantsAndJobs();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!interviewApp || !interviewDate) {
      alert('Please select an interview date and time');
      return;
    }

    setIsScheduling(true);
    try {
      const res = await recruiterService.scheduleInterview({
        applicationId: interviewApp._id,
        interviewType,
        scheduledDate: interviewDate,
        meetingLink,
        instructions,
      });

      if (res.success) {
        setInterviewApp(null);
        setInstructions('');
        fetchApplicantsAndJobs();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule interview.');
    } finally {
      setIsScheduling(false);
    }
  };

  const statusTabs = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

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
            Applicant Pipeline & Screening
          </h1>
          <p className="text-xs text-slate-500">
            Review submitted profiles, examine resumes, and schedule candidate interviews
          </p>
        </div>

        {/* Filter by Job Posting Dropdown */}
        <div className="w-full sm:w-64">
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100 font-medium"
          >
            <option value="">All Job Postings</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {statusTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === tab
                ? 'bg-primary-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : applicants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates in this stage"
          description="Applications received for your job openings will appear here."
        />
      ) : (
        <div className="space-y-4">
          {applicants.map((app) => (
            <Card key={app._id} className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                {/* Candidate Info */}
                <div className="flex items-start gap-4">
                  {app.candidate?.avatar ? (
                    <img
                      src={app.candidate.avatar}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 p-1 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-base flex-shrink-0">
                      {app.candidate?.name?.charAt(0) || 'U'}
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {app.candidate?.name || 'Candidate Name'}
                      </h3>
                      {getStatusBadge(app.status)}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Applied for:{' '}
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {app.job?.title}
                      </span>{' '}
                      • {new Date(app.createdAt).toLocaleDateString()}
                    </p>

                    <p className="text-xs text-slate-500">
                      Email: {app.candidate?.email}{' '}
                      {app.candidate?.phone && `• Phone: ${app.candidate.phone}`}
                    </p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                  {app.resume?.fileUrl && (
                    <a
                      href={app.resume.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                    >
                      <FileText className="w-3.5 h-3.5 text-primary-600" />
                      View Resume <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      setSelectedApp(app);
                      setNewStatus(app.status);
                    }}
                  >
                    Update Status
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    className="text-xs"
                    icon={Video}
                    onClick={() => {
                      setInterviewApp(app);
                      setInterviewDate(new Date(Date.now() + 86400000).toISOString().slice(0, 16));
                    }}
                  >
                    Schedule Interview
                  </Button>
                </div>
              </div>

              {/* Cover Letter excerpt if present */}
              {app.coverLetter && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">
                    Cover Letter:
                  </span>
                  <p className="italic">"{app.coverLetter}"</p>
                </div>
              )}

              {/* Recruiter Internal Notes */}
              {app.recruiterNotes && app.recruiterNotes.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Internal Recruiter Notes:
                  </span>
                  <div className="space-y-1">
                    {app.recruiterNotes.map((n, idx) => (
                      <p key={idx} className="text-xs text-slate-600 dark:text-slate-400">
                        • {n.note}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Status Update & Recruiter Notes Modal */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title="Update Applicant Status"
      >
        <form onSubmit={handleStatusUpdate} className="space-y-4">
          <p className="text-xs text-slate-500">
            Updating candidate:{' '}
            <span className="font-bold text-slate-800 dark:text-white">
              {selectedApp?.candidate?.name}
            </span>
          </p>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              New Application Status
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100 font-medium"
            >
              <option value="Applied">Applied</option>
              <option value="Under Review">Under Review</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview Scheduled">Interview Scheduled</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Internal Recruiter Note
            </label>
            <textarea
              rows={3}
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="e.g. Strong system design round; recommended for lead architect interview..."
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setSelectedApp(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingStatus}>
              Save Status
            </Button>
          </div>
        </form>
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={!!interviewApp}
        onClose={() => setInterviewApp(null)}
        title="Schedule Candidate Interview"
      >
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <p className="text-xs text-slate-500">
            Scheduling round for{' '}
            <span className="font-bold text-slate-800 dark:text-white">
              {interviewApp?.candidate?.name}
            </span>{' '}
            ({interviewApp?.job?.title})
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Interview Type
              </label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
              >
                <option value="Technical">Technical Round</option>
                <option value="HR">HR / Behavioral</option>
                <option value="Managerial">Managerial Round</option>
                <option value="Coding Round">Live Coding Round</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Scheduled Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Meeting Link (Google Meet / Zoom)
            </label>
            <input
              type="text"
              required
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Candidate Instructions
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Please join 5 mins before time and have code editor ready..."
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setInterviewApp(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isScheduling}
              icon={Video}
            >
              Send Interview Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
