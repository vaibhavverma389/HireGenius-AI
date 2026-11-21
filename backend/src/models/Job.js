const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Associated company is required'],
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter user reference is required'],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    responsibilities: [
      {
        type: String,
        trim: true,
      },
    ],
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],
    requiredSkills: [
      {
        type: String,
        required: true,
        trim: true,
      },
    ],
    experienceMin: {
      type: Number,
      default: 0,
      min: 0,
    },
    experienceMax: {
      type: Number,
      default: 5,
      min: 0,
    },
    salaryMin: {
      type: Number,
      default: 0,
    },
    salaryMax: {
      type: Number,
      default: 0,
    },
    salaryCurrency: {
      type: String,
      default: 'INR',
    },
    isSalaryDisclosed: {
      type: Boolean,
      default: true,
    },
    location: {
      city: { type: String, default: 'Bengaluru' },
      state: { type: String, default: 'Karnataka' },
      country: { type: String, default: 'India' },
      workplaceType: {
        type: String,
        enum: ['On-site', 'Hybrid', 'Remote'],
        default: 'Hybrid',
      },
    },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship'],
      default: 'Full-Time',
    },
    openingsCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    applicationDeadline: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
    },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Closed', 'Archived'],
      default: 'Published',
    },
    // Fraud Risk Assessment
    fraudRiskScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    fraudRiskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Low',
    },
    fraudAnalysis: {
      flags: [{ type: String }],
      reasoning: { type: String, default: '' },
      evaluatedAt: { type: Date, default: null },
    },
    isFlaggedByAdmin: {
      type: Boolean,
      default: false,
    },
    totalViews: {
      type: Number,
      default: 0,
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Search and Compound Indexes
jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ company: 1 });
jobSchema.index({ recruiter: 1 });
jobSchema.index({ 'location.city': 1 });
jobSchema.index({ employmentType: 1 });
jobSchema.index({ salaryMin: 1, salaryMax: 1 });
jobSchema.index({ experienceMin: 1, experienceMax: 1 });
jobSchema.index({ requiredSkills: 1 });

const Job = mongoose.model('Job', jobSchema);
module.exports = Job;
