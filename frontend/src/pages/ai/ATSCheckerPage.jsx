import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Tag,
  Info,
  Upload,
  FileText,
} from 'lucide-react';
import { aiService } from '../../services/aiService';
import { candidateService } from '../../services/candidateService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Spinner } from '../../components/common/Spinner';

export const ATSCheckerPage = () => {
  const [searchParams] = useSearchParams();
  const initialJobTitle = searchParams.get('jobTitle') || '';
  const initialJobDesc = searchParams.get('jobDescription') || '';

  const [targetJobTitle, setTargetJobTitle] = useState(initialJobTitle);
  const [jobDescription, setJobDescription] = useState(initialJobDesc);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [report, setReport] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    candidateService
      .getResumes()
      .then((res) => {
        if (res.success && res.data?.length > 0) {
          setResumes(res.data);
          setSelectedResumeId(res.data[0]._id);
        }
      })
      .catch(() => { });
  }, []);

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError('');
    try {
      const res = await candidateService.uploadResume(file);
      if (res.success && res.data) {
        const uploaded = res.data;
        setResumes((prev) => [uploaded, ...prev.filter((r) => r._id !== uploaded._id)]);
        setSelectedResumeId(uploaded._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload resume.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCheckATS = async (e) => {
    e.preventDefault();
    if (resumes.length === 0) {
      setError('Please upload a resume (PDF or DOCX) first before running ATS check.');
      return;
    }
    if (!targetJobTitle.trim() || !jobDescription.trim()) {
      setError('Please provide both the target job title and job description.');
      return;
    }

    setIsChecking(true);
    setError('');

    try {
      const res = await aiService.checkATS({
        targetJobTitle,
        jobDescription,
        resumeId: selectedResumeId || undefined,
      });

      if (res.success && res.data) {
        setReport(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check ATS compatibility.');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-primary-900 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-indigo-800 space-y-2">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">AI ATS Compatibility Checker</h1>
          <Badge variant="info">Gemini Simulated ATS</Badge>
        </div>
        <p className="text-xs text-indigo-200 max-w-2xl leading-relaxed">
          Simulate how proprietary enterprise applicant tracking systems (e.g. Workday, Greenhouse, Taleo) evaluate your resume keywords and experience match before applying.
        </p>
      </div>

      {/* Input Form */}
      <Card className="p-6 space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleResumeUpload}
          className="hidden"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 text-xs">
            <FileText className="w-4 h-4 text-primary-600 flex-shrink-0" />
            {resumes.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Active Resume:</span>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-medium text-slate-800 dark:text-slate-100"
                >
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="text-slate-500">No resume uploaded yet. Upload PDF/DOCX to run ATS match.</span>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isUploading}
            icon={Upload}
            onClick={() => fileInputRef.current?.click()}
          >
            {resumes.length > 0 ? 'Upload New' : 'Upload Resume'}
          </Button>
        </div>

        <form onSubmit={handleCheckATS} className="space-y-4">
          <Input
            label="Target Job Position Title"
            required
            value={targetJobTitle}
            onChange={(e) => setTargetJobTitle(e.target.value)}
            placeholder="e.g. Senior Full-Stack Engineer"
          />

          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Paste Job Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              required
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description from the employer posting..."
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isChecking}
              icon={Sparkles}
              className="px-8"
            >
              Calculate ATS Match
            </Button>
          </div>
        </form>
      </Card>

      {/* Results View */}
      {report && (
        <div className="space-y-6">
          {/* Disclaimer Pill */}
          <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <Info className="w-4 h-4 text-primary-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-bold text-slate-800 dark:text-white">Notice:</span>{' '}
              {report.disclaimer || 'This score is an AI-powered simulation estimate and does not represent an official proprietary employer ATS decision.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Scorecard */}
            <Card className="p-6 flex flex-col items-center justify-center text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Simulated ATS Score
              </span>
              <div className="w-28 h-28 rounded-full border-8 border-indigo-500/20 flex items-center justify-center">
                <div className="text-center">
                  <span className="text-3xl font-extrabold text-indigo-600">
                    {report.atsScore}%
                  </span>
                </div>
              </div>
              <Badge variant={report.atsScore >= 80 ? 'success' : report.atsScore >= 60 ? 'warning' : 'danger'}>
                {report.atsScore >= 80 ? 'High ATS Compatibility' : 'Moderate Match'}
              </Badge>
            </Card>

            {/* Keyword Overlap Breakdown */}
            <Card className="col-span-2 p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Keyword Matching Matrix
              </h3>

              <div className="space-y-3">
                <div>
                  <span className="text-xs font-semibold text-emerald-600 block mb-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Matched Keywords Found in Resume:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {report.matchedKeywords?.map((kw, i) => (
                      <Badge key={i} variant="success">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-semibold text-rose-600 block mb-1.5 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" /> Missing Target Keywords:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {report.missingKeywords?.map((kw, i) => (
                      <Badge key={i} variant="danger">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Experience Match Analysis */}
          <Card className="p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Experience & Qualification Alignment
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {report.experienceMatchAnalysis}
            </p>
          </Card>

          {/* Actionable Recommendations */}
          {report.improvementSuggestions && report.improvementSuggestions.length > 0 && (
            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary-600" />
                Actionable Resume Optimization Checklist
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {report.improvementSuggestions.map((sug, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-primary-600 font-bold">•</span>
                    <span>{sug}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
