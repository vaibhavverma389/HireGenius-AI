const mongoose = require('mongoose');

const atsReportSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      default: null,
    },
    targetJobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    matchedKeywords: [{ type: String }],
    missingKeywords: [{ type: String }],
    matchedSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    experienceMatchAnalysis: {
      type: String,
      default: '',
    },
    improvementSuggestions: [{ type: String }],
    recommendedKeywords: [{ type: String }],
    disclaimer: {
      type: String,
      default:
        'Note: This score is an AI-powered simulation estimate and does not represent an official proprietary employer ATS decision.',
    },
  },
  {
    timestamps: true,
  }
);

atsReportSchema.index({ candidate: 1, createdAt: -1 });

const ATSReport = mongoose.model('ATSReport', atsReportSchema);
module.exports = ATSReport;
