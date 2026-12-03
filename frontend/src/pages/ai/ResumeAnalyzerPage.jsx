import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  HelpCircle,
  Award,
  Upload,
} from 'lucide-react';
import { aiService } from '../../services/aiService';
import { candidateService } from '../../services/candidateService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';

export const ResumeAnalyzerPage = () => {
  const [report, setReport] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const [resumesRes, reportsRes] = await Promise.all([
          candidateService.getResumes(),
          aiService.getResumeReports().catch(() => ({ data: [] })),
        ]);

        if (resumesRes.success && resumesRes.data.length > 0) {
          setResumes(resumesRes.data);
          setSelectedResumeId(resumesRes.data[0]._id);
        }

        if (reportsRes.success && reportsRes.data?.length > 0) {
          setReport(reportsRes.data[0]);
        }
      } catch (err) {
        console.error('Failed to init resume analyzer:', err);
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStatusMessage(null);
    try {
      const res = await candidateService.uploadResume(file);
      if (res.success && res.data) {
        const uploaded = res.data;
        setResumes((prev) => [uploaded, ...prev.filter((r) => r._id !== uploaded._id)]);
        setSelectedResumeId(uploaded._id);
        setStatusMessage({ type: 'success', text: `Uploaded "${uploaded.title}" successfully. Ready to analyze!` });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to upload resume file.',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRunAnalysis = async () => {
    if (resumes.length === 0) {
      setStatusMessage({
        type: 'error',
        text: 'Please upload a resume (PDF or DOCX) first before running AI analysis.',
      });
      return;
    }

    setIsAnalyzing(true);
    setStatusMessage(null);
    try {
      const res = await aiService.analyzeResume(selectedResumeId || undefined);
      if (res.success && res.data?.report) {
        setReport(res.data.report);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Error running resume analysis.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const {
    overallScore = 84,
    sectionScores = {
      professionalSummary: 80,
      technicalSkills: 88,
      softSkills: 75,
      education: 85,
      workExperience: 82,
      projects: 90,
      formattingReadability: 85,
    },
    strengths = [],
    weaknesses = [],
    missingSkills = [],
    improvementSuggestions = [],
    improvedBulletPoints = [],
  } = report || {};

  return (
    <div className="space-y-8 pb-12">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleResumeUpload}
        className="hidden"
      />

      {/* Top Banner & Trigger */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-700 text-white rounded-2xl p-6 shadow-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">AI Resume Health Score Diagnostic</h1>
            <Badge variant="primary" className="bg-white/20 text-white border-none">
              Gemini 1.5
            </Badge>
          </div>
          <p className="text-xs text-primary-100 max-w-xl">
            Our neural model scans your resume against thousands of top tech hiring benchmarks, section by section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {resumes.length > 0 && (
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="text-xs rounded-xl bg-white/10 text-white border border-white/20 p-2 font-medium max-w-[200px]"
            >
              {resumes.map((r) => (
                <option key={r._id} value={r._id} className="text-slate-900">
                  {r.title}
                </option>
              ))}
            </select>
          )}

          <Button
            variant="secondary"
            size="md"
            isLoading={isUploading}
            onClick={handleUploadClick}
            icon={Upload}
          >
            {resumes.length > 0 ? 'Upload New' : 'Upload Resume'}
          </Button>

          <Button
            variant="secondary"
            size="md"
            isLoading={isAnalyzing}
            onClick={handleRunAnalysis}
            icon={Sparkles}
          >
            {report ? 'Re-Analyze Resume' : 'Analyze My Resume'}
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {report ? (
        <div className="space-y-8">
          {/* Main Scorecard Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Overall Score Circle Card */}
            <Card className="p-6 flex flex-col items-center justify-center text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Overall Resume Health
              </span>

              <div className="relative flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border-8 border-primary-500/20 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-4xl font-extrabold text-primary-600">
                      {overallScore}
                    </span>
                    <span className="text-xs text-slate-400 block font-semibold">/ 100</span>
                  </div>
                </div>
              </div>

              <Badge
                variant={overallScore >= 80 ? 'success' : overallScore >= 60 ? 'warning' : 'danger'}
                size="md"
              >
                {overallScore >= 80 ? 'Strong Candidate Profile' : 'Needs Optimization'}
              </Badge>
            </Card>

            {/* Section Breakdown Grid */}
            <Card className="col-span-2 p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Section-Wise Performance Evaluation
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Technical Competencies', score: sectionScores.technicalSkills || 85 },
                  { label: 'Work Experience Depth', score: sectionScores.workExperience || 80 },
                  { label: 'Projects & Implementations', score: sectionScores.projects || 90 },
                  { label: 'Education & Academics', score: sectionScores.education || 85 },
                  { label: 'Formatting & Readability', score: sectionScores.formattingReadability || 82 },
                  { label: 'Professional Summary', score: sectionScores.professionalSummary || 78 },
                ].map((sec, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-300">{sec.label}</span>
                      <span className="text-primary-600 font-bold">{sec.score}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 rounded-full transition-all duration-500"
                        style={{ width: `${sec.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Strengths & Weaknesses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Key Profile Strengths
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {strengths.map((str, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {weaknesses.map((weak, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Missing Skills Recommendation */}
          {missingSkills && missingSkills.length > 0 && (
            <Card className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary-600" />
                Missing High-Demand Skills for Top Engineering Brackets
              </h3>
              <p className="text-xs text-slate-500">
                Adding verified experience with these technologies will substantially increase your shortlist rate:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {missingSkills.map((sk, i) => (
                  <Badge key={i} variant="primary" size="md">
                    + {sk}
                  </Badge>
                ))}
              </div>
            </Card>
          )}

          {/* Improved Bullet Points Comparison Table */}
          {improvedBulletPoints && improvedBulletPoints.length > 0 && (
            <Card className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-600" />
                  Gemini-Optimized Bullet Point Enhancements
                </h3>
                <p className="text-xs text-slate-500">
                  Compare your original experience statements with high-impact versions structured around quantifiable metrics.
                </p>
              </div>

              <div className="space-y-4">
                {improvedBulletPoints.map((bp, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-900/50"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold uppercase text-slate-400">
                          Original Phrasing:
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-400 italic">
                          "{bp.original}"
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-bold uppercase text-emerald-600">
                          AI-Enhanced Alternative:
                        </span>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          "{bp.suggested}"
                        </p>
                      </div>
                    </div>

                    {bp.reason && (
                      <p className="text-[11px] text-slate-500 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <span className="font-semibold text-primary-600">Why this works:</span>{' '}
                        {bp.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      ) : (
        <Card className="p-10 text-center space-y-5">
          <Sparkles className="w-12 h-12 text-primary-500 mx-auto" />
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {resumes.length > 0 ? 'Ready to Evaluate Your Resume?' : 'Upload Your Resume to Get Started'}
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {resumes.length > 0
                ? `Active resume: "${resumes.find((r) => r._id === selectedResumeId)?.title || resumes[0]?.title}". Click below to run an instant Google Gemini diagnostic or upload a new file.`
                : 'Upload your resume (PDF or DOCX, max 10MB) and run an instant Google Gemini diagnostic.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant={resumes.length > 0 ? 'outline' : 'primary'}
              size="md"
              onClick={handleUploadClick}
              isLoading={isUploading}
              icon={Upload}
            >
              {resumes.length > 0 ? 'Upload Another Resume' : 'Upload Resume (PDF/DOCX)'}
            </Button>
            {resumes.length > 0 && (
              <Button
                variant="primary"
                size="md"
                onClick={handleRunAnalysis}
                isLoading={isAnalyzing}
                icon={Sparkles}
              >
                Run AI Resume Diagnostic
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
