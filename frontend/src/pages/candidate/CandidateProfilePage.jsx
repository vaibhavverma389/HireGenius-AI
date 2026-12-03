import React, { useState, useEffect } from 'react';
import {
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  FileText,
  Upload,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  X,
} from 'lucide-react';
import { candidateService } from '../../services/candidateService';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';

export const CandidateProfilePage = () => {
  const { user, updateUserData } = useAuth();
  const [activeTab, setActiveTab] = useState('personal'); // 'personal', 'skills', 'experience', 'education', 'projects', 'resume'

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [isRemotePreferred, setIsRemotePreferred] = useState(false);

  // Skills
  const [skills, setSkills] = useState([]);
  const [newSkillInput, setNewSkillInput] = useState('');

  // Education
  const [education, setEducation] = useState([]);

  // Experience
  const [experience, setExperience] = useState([]);

  // Projects
  const [projects, setProjects] = useState([]);

  // Resumes
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(null);
  const [isUploadingResume, setIsUploadingResume] = useState(false);

  const [completionScore, setCompletionScore] = useState(0);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const [profileRes, resumesRes] = await Promise.all([
        candidateService.getProfile(),
        candidateService.getResumes().catch(() => ({ data: [] })),
      ]);

      if (profileRes.success && profileRes.data) {
        const p = profileRes.data;
        setName(p.user?.name || user?.name || '');
        setHeadline(p.headline || '');
        setSummary(p.summary || '');
        setPhone(p.phone || '');
        setCity(p.location?.city || '');
        setState(p.location?.state || '');
        setIsRemotePreferred(p.location?.isRemotePreferred || false);
        setSkills(p.skills || []);
        setEducation(p.education || []);
        setExperience(p.experience || []);
        setProjects(p.projects || []);
        setActiveResume(p.activeResume || null);
        setCompletionScore(p.profileCompletionScore || 70);
      }

      if (resumesRes.success) {
        setResumes(resumesRes.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load candidate profile.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setError('');
    setSaveSuccess(false);

    try {
      const payload = {
        name,
        headline,
        summary,
        phone,
        location: {
          city,
          state,
          country: 'India',
          isRemotePreferred,
        },
        skills,
        education,
        experience,
        projects,
      };

      const res = await candidateService.updateProfile(payload);
      if (res.success) {
        setSaveSuccess(true);
        setCompletionScore(res.data?.profileCompletionScore || completionScore);
        if (name !== user?.name) {
          updateUserData({ ...user, name });
        }
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving profile.');
    } finally {
      setIsSaving(false);
    }
  };

  // Skill Handlers
  const handleAddSkill = (e) => {
    e?.preventDefault();
    if (newSkillInput.trim() && !skills.includes(newSkillInput.trim())) {
      setSkills([...skills, newSkillInput.trim()]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  // Resume Upload Handler
  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingResume(true);
    try {
      const res = await candidateService.uploadResume(file);
      if (res.success) {
        fetchProfile();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload resume file.');
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleDeleteResume = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await candidateService.deleteResume(id);
      fetchProfile();
    } catch (err) {
      alert('Failed to delete resume');
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const tabs = [
    { id: 'personal', label: 'Basic Info', icon: User },
    { id: 'skills', label: 'Skills & Tech', icon: Sparkles },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'resume', label: 'Resume Files', icon: FileText },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card with Profile Completion Progress */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-600 text-white flex items-center justify-center font-bold text-xl uppercase shadow-sm">
              {name.charAt(0) || 'C'}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{name}</h1>
              <p className="text-xs text-slate-500">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="primary">Job Seeker</Badge>
                {user?.isEmailVerified && (
                  <Badge variant="success" size="sm">
                    Verified Email
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Profile Completeness Meter */}
          <div className="w-full sm:w-64 space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-300">Profile Completeness</span>
              <span className="text-primary-600">{completionScore}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${completionScore}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400">
              Profiles with 80%+ completeness receive 3x more recruiter interview requests.
            </p>
          </div>
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Notifications */}
      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Profile saved successfully!</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab 1: Personal & Contact */}
      {activeTab === 'personal' && (
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Basic Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Rivera"
            />
            <Input
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
          </div>

          <Input
            label="Professional Headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g. Senior Full-Stack MERN Developer | React, Node.js, Cloud Solutions"
            helperText="Appears below your name in recruiter search results"
          />

          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Professional Summary
            </label>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief overview of your technical background, core competencies, and career goals..."
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru"
            />
            <Input
              label="State / Province"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g. Karnataka"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isRemotePreferred}
              onChange={(e) => setIsRemotePreferred(e.target.checked)}
              className="rounded text-primary-600 focus:ring-primary-500"
            />
            <span>Open to Remote & Hybrid Roles</span>
          </label>
        </Card>
      )}

      {/* Tab 2: Skills */}
      {activeTab === 'skills' && (
        <Card className="p-6 space-y-5">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Technical Skills & Competencies</h3>
            <p className="text-xs text-slate-500">
              Add technical languages, frameworks, libraries, and tools to match with employer job requirements.
            </p>
          </div>

          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              type="text"
              placeholder="Type a skill (e.g. TypeScript, Docker, Tailwind)..."
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              className="flex-1 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <Button type="submit" size="sm" icon={Plus}>
              Add Skill
            </Button>
          </form>

          {/* Active Skills Tag Cloud */}
          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary-50 dark:bg-primary-950/60 border border-primary-200 dark:border-primary-800 text-xs font-semibold text-primary-700 dark:text-primary-300"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-rose-500 text-slate-400 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          {/* Suggested Common Skills */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Suggested Tech Stack:</span>
            <div className="flex flex-wrap gap-1.5">
              {['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Python', 'Tailwind CSS', 'Docker', 'AWS', 'GraphQL', 'PostgreSQL'].map((suggested) => (
                <button
                  key={suggested}
                  type="button"
                  onClick={() => {
                    if (!skills.includes(suggested)) setSkills([...skills, suggested]);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                >
                  + {suggested}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Tab 3: Experience */}
      {activeTab === 'experience' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Work Experience</h3>
            <Button
              size="sm"
              variant="outline"
              icon={Plus}
              onClick={() =>
                setExperience([
                  ...experience,
                  {
                    title: 'Software Engineer',
                    company: 'Company Name',
                    location: 'City, Country',
                    startDate: new Date(),
                    current: true,
                    description: '',
                  },
                ])
              }
            >
              Add Experience
            </Button>
          </div>

          <div className="space-y-4">
            {experience.map((exp, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Role #{idx + 1}</span>
                  <button
                    onClick={() => setExperience(experience.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Job Title"
                    value={exp.title}
                    onChange={(e) => {
                      const updated = [...experience];
                      updated[idx].title = e.target.value;
                      setExperience(updated);
                    }}
                  />
                  <Input
                    label="Company Name"
                    value={exp.company}
                    onChange={(e) => {
                      const updated = [...experience];
                      updated[idx].company = e.target.value;
                      setExperience(updated);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Key Achievements & Responsibilities
                  </label>
                  <textarea
                    rows={2}
                    value={exp.description}
                    onChange={(e) => {
                      const updated = [...experience];
                      updated[idx].description = e.target.value;
                      setExperience(updated);
                    }}
                    placeholder="Built high-throughput services, improved latency by 35%..."
                    className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 4: Education */}
      {activeTab === 'education' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Education Details</h3>
            <Button
              size="sm"
              variant="outline"
              icon={Plus}
              onClick={() =>
                setEducation([
                  ...education,
                  {
                    degree: 'B.Tech in Computer Science and Engineering',
                    institution: 'University / College Name',
                    fieldOfStudy: 'Computer Science',
                    startYear: 2020,
                    endYear: 2024,
                    grade: '8.5 CGPA',
                  },
                ])
              }
            >
              Add Education
            </Button>
          </div>

          <div className="space-y-4">
            {education.map((edu, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Degree #{idx + 1}</span>
                  <button
                    onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Degree / Diploma"
                    value={edu.degree}
                    onChange={(e) => {
                      const updated = [...education];
                      updated[idx].degree = e.target.value;
                      setEducation(updated);
                    }}
                  />
                  <Input
                    label="Institution / University"
                    value={edu.institution}
                    onChange={(e) => {
                      const updated = [...education];
                      updated[idx].institution = e.target.value;
                      setEducation(updated);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 5: Projects */}
      {activeTab === 'projects' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Technical Projects</h3>
            <Button
              size="sm"
              variant="outline"
              icon={Plus}
              onClick={() =>
                setProjects([
                  ...projects,
                  {
                    title: 'New Project',
                    description: '',
                    technologies: ['React', 'Node.js'],
                    liveUrl: '',
                    githubUrl: '',
                  },
                ])
              }
            >
              Add Project
            </Button>
          </div>

          <div className="space-y-4">
            {projects.map((proj, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Project #{idx + 1}</span>
                  <button
                    onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                    className="text-rose-500 hover:text-rose-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    label="Project Title"
                    value={proj.title}
                    onChange={(e) => {
                      const updated = [...projects];
                      updated[idx].title = e.target.value;
                      setProjects(updated);
                    }}
                  />
                  <Input
                    label="Live Demo URL"
                    value={proj.liveUrl}
                    onChange={(e) => {
                      const updated = [...projects];
                      updated[idx].liveUrl = e.target.value;
                      setProjects(updated);
                    }}
                  />
                  <Input
                    label="GitHub Repo URL"
                    value={proj.githubUrl}
                    onChange={(e) => {
                      const updated = [...projects];
                      updated[idx].githubUrl = e.target.value;
                      setProjects(updated);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 6: Resume Files */}
      {activeTab === 'resume' && (
        <Card className="p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Resume Management</h3>
            <p className="text-xs text-slate-500">
              Upload PDF or Word resumes. The active resume is used for 1-click applications and Gemini AI scoring.
            </p>
          </div>

          {/* Upload Dropzone */}
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-3">
            <div className="w-12 h-12 bg-primary-50 dark:bg-primary-950/60 text-primary-600 rounded-full flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Upload your resume (PDF or DOCX)
              </p>
              <p className="text-[11px] text-slate-400">Max file size: 10MB</p>
            </div>
            <label className="inline-block cursor-pointer">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                disabled={isUploadingResume}
                className="hidden"
              />
              <Button
                variant="primary"
                size="sm"
                isLoading={isUploadingResume}
                icon={Upload}
                type="button"
                onClick={(e) => e.currentTarget.closest('label')?.querySelector('input')?.click()}
              >
                Select File & Upload
              </Button>
            </label>
          </div>

          {/* Uploaded Resumes List */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Uploaded Documents
            </h4>
            {resumes.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No resumes uploaded yet.</p>
            ) : (
              resumes.map((resItem) => {
                const isActive = activeResume?._id === resItem._id || resItem.isDefault;
                return (
                  <div
                    key={resItem._id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-6 h-6 text-primary-600 flex-shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            {resItem.title}
                          </p>
                          {isActive && <Badge variant="success">Active Default</Badge>}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Uploaded {new Date(resItem.createdAt).toLocaleDateString()} • {(resItem.fileSize / 1024).toFixed(0)} KB
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={resItem.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1 p-2"
                      >
                        Preview <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => handleDeleteResume(resItem._id)}
                        className="text-slate-400 hover:text-rose-500 p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      )}

      {/* Global Save Profile Button */}
      <div className="flex justify-end pt-2">
        <Button
          variant="primary"
          size="md"
          isLoading={isSaving}
          onClick={handleSaveProfile}
          icon={Save}
          className="px-8"
        >
          Save All Changes
        </Button>
      </div>
    </div>
  );
};
