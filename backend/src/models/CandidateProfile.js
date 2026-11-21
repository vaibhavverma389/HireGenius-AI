const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  fieldOfStudy: { type: String, default: '' },
  startYear: { type: Number },
  endYear: { type: Number },
  grade: { type: String, default: '' },
});

const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, default: '' },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  current: { type: Boolean, default: false },
  description: { type: String, default: '' },
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  technologies: [{ type: String }],
  liveUrl: { type: String, default: '' },
  githubUrl: { type: String, default: '' },
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuingOrganization: { type: String, required: true },
  issueDate: { type: Date },
  credentialUrl: { type: String, default: '' },
});

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      default: '',
      trim: true,
    },
    summary: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    location: {
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: 'India' },
      isRemotePreferred: { type: Boolean, default: false },
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    education: [educationSchema],
    experience: [experienceSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    socialLinks: {
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      portfolio: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    activeResume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    preferences: {
      desiredJobTitle: { type: String, default: '' },
      expectedSalaryMin: { type: Number, default: 0 },
      expectedSalaryMax: { type: Number, default: 0 },
      employmentTypes: [
        {
          type: String,
          enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'],
        },
      ],
      preferredLocations: [{ type: String }],
    },
    profileCompletionScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate profile completion score automatically
candidateProfileSchema.methods.calculateCompletionScore = function () {
  let score = 20; // baseline for created user account
  if (this.headline) score += 10;
  if (this.summary) score += 10;
  if (this.phone) score += 5;
  if (this.skills && this.skills.length >= 3) score += 15;
  if (this.education && this.education.length > 0) score += 10;
  if (this.experience && this.experience.length > 0) score += 10;
  if (this.projects && this.projects.length > 0) score += 10;
  if (this.activeResume) score += 10;
  this.profileCompletionScore = Math.min(100, score);
  return this.profileCompletionScore;
};

candidateProfileSchema.index({ skills: 1 });
candidateProfileSchema.index({ 'location.city': 1 });

const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
module.exports = CandidateProfile;
