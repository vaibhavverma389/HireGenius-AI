import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Users,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const ManageJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const res = await recruiterService.getJobs();
      if (res.success) {
        setJobs(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load recruiter jobs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleToggleStatus = async (job) => {
    const newStatus = job.status === 'Published' ? 'Closed' : 'Published';
    try {
      await recruiterService.updateJob(job._id, { status: newStatus });
      fetchJobs();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job posting? This will remove all associated applications.')) return;
    try {
      await recruiterService.deleteJob(id);
      fetchJobs();
    } catch (err) {
      alert('Failed to delete job');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Job Postings Management
          </h1>
          <p className="text-xs text-slate-500">
            Create, edit, publish, or archive active job openings
          </p>
        </div>
        <Link to="/recruiter/jobs/create">
          <Button variant="primary" size="sm" icon={Plus}>
            Post New Job Opening
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job openings posted yet"
          description="Create your first job listing to start receiving candidate applications."
          actionLabel="Post New Job Opening"
          onAction={() => (window.location.href = '/recruiter/jobs/create')}
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job._id} className="p-6">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {job.title}
                    </h3>
                    <Badge variant={job.status === 'Published' ? 'success' : 'default'}>
                      {job.status}
                    </Badge>
                    <Badge variant="primary">{job.employmentType}</Badge>
                    <Badge variant="default">{job.location?.workplaceType || 'Hybrid'}</Badge>
                  </div>

                  <p className="text-xs text-slate-500">
                    Posted on {new Date(job.createdAt).toLocaleDateString()} • Location:{' '}
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {job.location?.city || 'Remote'}
                    </span>{' '}
                    • Openings: {job.openingsCount || 1}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 pt-1">
                    <span className="flex items-center gap-1 font-semibold text-primary-600">
                      <Users className="w-3.5 h-3.5" />
                      {job.applicationsCount || 0} Applicants
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <Eye className="w-3.5 h-3.5" />
                      {job.totalViews || 0} Views
                    </span>
                    <span className="text-emerald-600 font-semibold">
                      ₹{((job.salaryMin || 0) / 100000).toFixed(1)}L - ₹{((job.salaryMax || 0) / 100000).toFixed(1)}L
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                  <Link to={`/recruiter/applicants?jobId=${job._id}`}>
                    <Button variant="primary" size="sm" className="text-xs" icon={Users}>
                      View Applicants ({job.applicationsCount || 0})
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => handleToggleStatus(job)}
                  >
                    {job.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </Button>

                  <button
                    onClick={() => handleDeleteJob(job._id)}
                    className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Delete Job"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
