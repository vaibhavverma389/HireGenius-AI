import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Video,
  Clock,
  User,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Briefcase,
} from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const InterviewsPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      setIsLoading(true);
      try {
        const res = await recruiterService.getInterviews();
        if (res.success) {
          setInterviews(res.data || []);
        }
      } catch (err) {
        console.error('Failed to load interviews:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Scheduled Interviews
          </h1>
          <p className="text-xs text-slate-500">
            Monitor upcoming technical evaluations, behavioral rounds, and meeting links
          </p>
        </div>
        <Link to="/recruiter/applicants">
          <Button variant="primary" size="sm">
            Schedule New Round
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled yet"
          description="Navigate to your Applicant Pipeline to shortlist candidates and schedule video rounds."
          actionLabel="View Applicant Pipeline"
          onAction={() => (window.location.href = '/recruiter/applicants')}
        />
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <Card key={iv._id} className="p-6">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  {iv.candidate?.avatar ? (
                    <img
                      src={iv.candidate.avatar}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 p-1 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-base flex-shrink-0">
                      {iv.candidate?.name?.charAt(0) || 'U'}
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {iv.candidate?.name || 'Candidate'}
                      </h3>
                      <Badge variant="purple">{iv.interviewType}</Badge>
                      <Badge variant="default">{iv.status}</Badge>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Position:{' '}
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {iv.job?.title}
                      </span>
                    </p>

                    <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 flex-wrap">
                      <span className="flex items-center gap-1 font-semibold text-primary-600">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(iv.scheduledDate).toLocaleString()}
                      </span>
                      <span>• Duration: {iv.durationMinutes || 45} mins</span>
                      {iv.candidate?.email && <span>• {iv.candidate.email}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {iv.meetingLink && (
                    <a
                      href={iv.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow-sm transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" /> Join Meeting <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {iv.instructions && (
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Candidate Instructions:
                  </span>{' '}
                  {iv.instructions}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
