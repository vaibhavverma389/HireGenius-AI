import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  SlidersHorizontal,
  Bookmark,
  CheckCircle2,
  Clock,
  Sparkles,
  DollarSign,
  ChevronRight,
  Filter,
  X,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';

export const JobBrowsePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filter States
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [employmentType, setEmploymentType] = useState(searchParams.get('employmentType') || '');
  const [workplaceType, setWorkplaceType] = useState(searchParams.get('workplaceType') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'latest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const params = {
        keyword: keyword || undefined,
        location: location || undefined,
        employmentType: employmentType || undefined,
        workplaceType: workplaceType || undefined,
        sort,
        page,
        limit: 10,
      };

      const res = await jobService.getJobs(params);
      if (res.success) {
        setJobs(res.data);
        setTotalJobs(res.meta?.total || res.data.length);
        setTotalPages(res.meta?.totalPages || 1);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [keyword, location, employmentType, workplaceType, sort, page]);

  // Load candidate bookmarks if authenticated
  useEffect(() => {
    if (isAuthenticated && user?.role === 'candidate') {
      candidateService
        .getBookmarks()
        .then((res) => {
          if (res.success && res.data) {
            const ids = new Set(res.data.map((b) => b.job?._id || b.job));
            setBookmarkedIds(ids);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, user?.role]);

  const handleToggleBookmark = async (e, jobId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    try {
      const res = await candidateService.toggleBookmark(jobId);
      if (res.success) {
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          if (res.data.bookmarked) {
            next.add(jobId);
          } else {
            next.delete(jobId);
          }
          return next;
        });
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const handleResetFilters = () => {
    setKeyword('');
    setLocation('');
    setEmploymentType('');
    setWorkplaceType('');
    setSort('latest');
    setPage(1);
  };

  const formatSalary = (min, max, currency) => {
    if (!min && !max) return 'Competitive';
    const curr = currency === 'INR' ? '₹' : '$';
    if (min && max) {
      return `${curr}${(min / 100000).toFixed(1)}L - ${curr}${(max / 100000).toFixed(1)}L / yr`;
    }
    return `${curr}${((min || max) / 100000).toFixed(1)}L / yr`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Search Controls Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-3">
          <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by job title, skill (e.g. React, Node.js, AI)..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
            <MapPin className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Location, city or remote..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <Button type="submit" size="md" className="w-full md:w-auto px-6">
              Search
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              className="md:hidden p-2.5"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>

      {/* Main Grid: Left Filters Sidebar + Right Jobs Listing */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside className="hidden md:block col-span-1 space-y-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 sticky top-20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Filter className="w-4 h-4 text-primary-600" />
              Filter Openings
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              Reset
            </button>
          </div>

          {/* Employment Type */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Employment Type
            </span>
            <div className="space-y-1.5 pt-1">
              {['Full-Time', 'Part-Time', 'Contract', 'Internship'].map((type) => (
                <label key={type} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="employmentType"
                    checked={employmentType === type}
                    onChange={() => setEmploymentType(employmentType === type ? '' : type)}
                    className="rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Workplace Type */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Workplace Type
            </span>
            <div className="space-y-1.5 pt-1">
              {['Remote', 'Hybrid', 'On-site'].map((place) => (
                <label key={place} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="workplaceType"
                    checked={workplaceType === place}
                    onChange={() => setWorkplaceType(workplaceType === place ? '' : place)}
                    className="rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span>{place}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Sort By
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="latest">Latest Postings</option>
              <option value="salary_high">Highest Salary</option>
              <option value="salary_low">Lowest Salary</option>
            </select>
          </div>
        </aside>

        {/* Right Job Cards Feed */}
        <div className="col-span-1 md:col-span-3 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <p className="text-xs font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800 dark:text-slate-200">{jobs.length}</span> of{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">{totalJobs}</span> available opportunities
            </p>
          </div>

          {isLoading ? (
            <div className="py-20 flex justify-center">
              <Spinner size="lg" />
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No matching jobs found"
              description="Try adjusting your keywords, removing location filters, or resetting search filters."
              actionLabel="Clear All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <div className="space-y-3.5">
              {jobs.map((job) => {
                const isSaved = bookmarkedIds.has(job._id);

                return (
                  <Card key={job._id} hover className="p-5 transition-all">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                      {/* Left Company Logo & Title info */}
                      <div className="flex items-start gap-4">
                        {job.company?.logo ? (
                          <img
                            src={job.company.logo}
                            alt={job.company.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 p-1 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-950/60 text-primary-600 flex items-center justify-center font-bold text-base flex-shrink-0">
                            {job.company?.name?.charAt(0) || 'C'}
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              to={`/jobs/${job._id}`}
                              className="text-base font-bold text-slate-900 dark:text-white hover:text-primary-600 transition-colors"
                            >
                              {job.title}
                            </Link>
                            {job.company?.verificationStatus === 'Verified' && (
                              <Badge variant="success" size="sm">
                                <CheckCircle2 className="w-3 h-3" />
                                Verified Company
                              </Badge>
                            )}
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                            {job.company?.name || 'Tech Company'} •{' '}
                            <span className="text-slate-500">
                              {job.location?.city ? `${job.location.city}, ${job.location.country}` : 'Remote'}
                            </span>
                          </p>

                          {/* Details Badges */}
                          <div className="flex items-center gap-2 pt-1 flex-wrap">
                            <Badge variant="primary">{job.employmentType}</Badge>
                            <Badge variant="default">{job.location?.workplaceType || 'Hybrid'}</Badge>
                            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                            </span>
                            <span className="text-xs text-slate-400">• Exp: {job.experienceMin}-{job.experienceMax} yrs</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Action Icons & Apply Button */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-2 sm:pt-0">
                        <button
                          onClick={(e) => handleToggleBookmark(e, job._id)}
                          aria-label="Bookmark Job"
                          className={`p-2 rounded-xl transition-colors ${
                            isSaved
                              ? 'text-primary-600 bg-primary-50 dark:bg-primary-950/60'
                              : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>

                        <Link to={`/jobs/${job._id}`}>
                          <Button variant="outline" size="sm" className="text-xs">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>

                    {/* Required Skills Badges */}
                    {job.requiredSkills && job.requiredSkills.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-semibold text-slate-400 mr-1">Skills:</span>
                        {job.requiredSkills.slice(0, 6).map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300 font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.requiredSkills.length > 6 && (
                          <span className="text-[10px] text-slate-400">
                            +{job.requiredSkills.length - 6} more
                          </span>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-slate-500 font-medium px-3">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
