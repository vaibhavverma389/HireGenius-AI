import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  MapPin,
  Trash2,
  DollarSign,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const BookmarksPage = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBookmarks = async () => {
    setIsLoading(true);
    try {
      const res = await candidateService.getBookmarks();
      if (res.success) {
        setBookmarks(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemoveBookmark = async (jobId) => {
    try {
      await candidateService.toggleBookmark(jobId);
      setBookmarks(bookmarks.filter((b) => b.job?._id !== jobId && b.job !== jobId));
    } catch (err) {
      alert('Failed to remove bookmark');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Saved Job Postings
          </h1>
          <p className="text-xs text-slate-500">
            Keep track of open positions you plan to apply for
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="primary" size="sm">
            Explore Openings
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Browse jobs and tap the bookmark icon on any opportunity to save it here for later review."
          actionLabel="Browse Available Jobs"
          onAction={() => (window.location.href = '/jobs')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarks.map((bm) => {
            const job = bm.job;
            if (!job) return null;

            return (
              <Card key={bm._id} hover className="p-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {job.company?.logo ? (
                        <img
                          src={job.company.logo}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-800 p-1"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
                          {job.company?.name?.charAt(0) || 'C'}
                        </div>
                      )}
                      <div>
                        <Link
                          to={`/jobs/${job._id}`}
                          className="text-sm font-bold text-slate-900 dark:text-white hover:text-primary-600 transition-colors line-clamp-1"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-slate-500">{job.company?.name}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveBookmark(job._id)}
                      className="text-slate-400 hover:text-rose-500 p-1.5 rounded-lg"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <Badge variant="primary">{job.employmentType}</Badge>
                    <Badge variant="default">{job.location?.workplaceType || 'Hybrid'}</Badge>
                    <span className="text-slate-500 text-[11px] flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {job.location?.city || 'Remote'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    Saved {new Date(bm.createdAt).toLocaleDateString()}
                  </span>
                  <Link to={`/jobs/${job._id}`}>
                    <Button variant="outline" size="sm" className="text-xs">
                      View & Apply <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
