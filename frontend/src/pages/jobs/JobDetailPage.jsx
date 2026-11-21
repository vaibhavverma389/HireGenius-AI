import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Bookmark,
  Share2,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Send,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';

export const JobDetailPage = () => {
  const { id } = useParams();
  const { user, profile, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [userState, setUserState] = useState({ hasApplied: false, isBookmarked: false });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Application Modal State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [applySuccessMessage, setApplySuccessMessage] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      setIsLoading(true);
      try {
        const res = await jobService.getJobById(id);
        if (res.success) {
          setJob(res.data.job);
          setUserState(res.data.userState || { hasApplied: false, isBookmarked: false });
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Job opening not found.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleToggleBookmark = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const res = await candidateService.toggleBookmark(id);
      if (res.success) {
        setUserState((prev) => ({ ...prev, isBookmarked: res.data.bookmarked }));
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsApplying(true);
    try {
      const res = await jobService.applyForJob(id, { coverLetter });
      if (res.success) {
        setApplySuccessMessage('Your application was submitted successfully!');
        setUserState((prev) => ({ ...prev, hasApplied: true }));
        setTimeout(() => {
          setIsApplyModalOpen(false);
        }, 1800);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setIsApplying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4 px-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{error || 'Job Not Found'}</h2>
        <Link to="/jobs">
          <Button variant="primary" size="sm">
            Browse Other Positions
          </Button>
        </Link>
      </div>
    );
  }

  const formatSalary = (min, max, currency) => {
    if (!min && !max) return 'Salary Not Disclosed';
    const curr = currency === 'INR' ? '₹' : '$';
    if (min && max) {
      return `${curr}${(min / 100000).toFixed(1)}L - ${curr}${(max / 100000).toFixed(1)}L per annum`;
    }
    return `${curr}${((min || max) / 100000).toFixed(1)}L per annum`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back to Browse */}
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-primary-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to all listings
      </Link>

      {/* Main Job Hero Header Card */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-5">
            {job.company?.logo ? (
              <img
                src={job.company.logo}
                alt={job.company.name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 p-1 flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-2xl flex-shrink-0">
                {job.company?.name?.charAt(0) || 'C'}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{job.title}</h1>
                {job.company?.verificationStatus === 'Verified' && (
                  <Badge variant="success">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified Employer
                  </Badge>
                )}
              </div>

              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {job.company?.name} •{' '}
                <span className="text-slate-500">
                  {job.location?.city ? `${job.location.city}, ${job.location.country}` : 'Remote'}
                </span>
              </p>

              <div className="flex items-center gap-3 pt-1 text-xs text-slate-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> {job.employmentType}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {job.location?.workplaceType || 'Hybrid'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <DollarSign className="w-3.5 h-3.5" />
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleToggleBookmark}
              className={`p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors ${
                userState.isBookmarked
                  ? 'text-primary-600 bg-primary-50 dark:bg-primary-950/60 border-primary-200'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${userState.isBookmarked ? 'fill-current' : ''}`} />
            </button>

            {userState.hasApplied ? (
              <Badge variant="success" size="md" className="py-2.5 px-4 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 mr-1" /> Applied
              </Badge>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsApplyModalOpen(true)}
                className="px-6"
                disabled={user?.role === 'recruiter' || user?.role === 'admin'}
              >
                Apply for Position
              </Button>
            )}
          </div>
        </div>

        {/* AI Fraud Risk & Security Assessment Badge */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="font-semibold">Security & Fraud Check:</span>
            <span className="text-slate-500">
              Risk Score: {job.fraudRiskScore || 5}/100 ({job.fraudRiskLevel || 'Low Risk'})
            </span>
          </div>

          <Link
            to={`/ai/ats-checker?jobTitle=${encodeURIComponent(job.title)}&jobDescription=${encodeURIComponent(job.description)}`}
            className="text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" /> Check ATS Compatibility with My Resume
          </Link>
        </div>
      </Card>

      {/* Main Details & Sidebar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* Left Column: Job Description, Responsibilities, Requirements */}
        <div className="col-span-2 space-y-6">
          <Card className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                About The Role
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.responsibilities && job.responsibilities.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Key Responsibilities
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {job.responsibilities.map((resp, i) => (
                    <li key={i} className="leading-relaxed">{resp}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Requirements & Qualifications
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {job.requirements.map((req, i) => (
                    <li key={i} className="leading-relaxed">{req}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Required Competencies & Tech Stack
                </h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill, i) => (
                    <Badge key={i} variant="primary" size="md">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Company Overview & Quick Facts */}
        <div className="col-span-1 space-y-6">
          <Card className="p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Company Overview
            </h3>

            <div className="space-y-2">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {job.company?.name}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                {job.company?.description || 'Enterprise technology provider driving innovation.'}
              </p>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span className="text-slate-400">Industry:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.company?.industry || 'Technology'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Company Size:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.company?.companySize || '50-200'} employees</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Experience Needed:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.experienceMin} - {job.experienceMax} years</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Positions Open:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{job.openingsCount || 1}</span>
              </div>
            </div>

            {job.company?.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 w-full text-xs font-semibold py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Visit Company Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </Card>
        </div>
      </div>

      {/* Application Submission Modal */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title={`Apply for ${job.title}`}
      >
        {applySuccessMessage ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Application Submitted!
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">{applySuccessMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
              <span className="font-bold text-slate-800 dark:text-slate-200">Applying with Active Resume:</span>
              <p className="text-primary-600 font-semibold truncate">
                {profile?.activeResume?.title || 'Alex_Rivera_FullStack_Resume.pdf'}
              </p>
              <Link to="/candidate/profile" className="text-[11px] text-slate-400 hover:underline">
                Upload new resume in profile
              </Link>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Cover Letter (Optional)
              </label>
              <textarea
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Highlight your relevant experience, technical projects, and why you are an ideal fit for this role..."
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setIsApplyModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isApplying} icon={Send}>
                Submit Application
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
