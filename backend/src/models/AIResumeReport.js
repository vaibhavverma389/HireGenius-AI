const mongoose = require('mongoose');

const bulletPointSchema = new mongoose.Schema({
  original: { type: String, default: '' },
  suggested: { type: String, default: '' },
  reason: { type: String, default: '' },
});

const aiResumeReportSchema = new mongoose.Schema(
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
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    sectionScores: {
      professionalSummary: { type: Number, default: 0, min: 0, max: 100 },
      technicalSkills: { type: Number, default: 0, min: 0, max: 100 },
      softSkills: { type: Number, default: 0, min: 0, max: 100 },
      education: { type: Number, default: 0, min: 0, max: 100 },
      workExperience: { type: Number, default: 0, min: 0, max: 100 },
      projects: { type: Number, default: 0, min: 0, max: 100 },
      formattingReadability: { type: Number, default: 0, min: 0, max: 100 },
    },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    missingInformation: [{ type: String }],
    missingSkills: [{ type: String }],
    improvementSuggestions: [{ type: String }],
    improvedBulletPoints: [bulletPointSchema],
    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

aiResumeReportSchema.index({ candidate: 1, resume: 1 });
aiResumeReportSchema.index({ candidate: 1, createdAt: -1 });

const AIResumeReport = mongoose.model('AIResumeReport', aiResumeReportSchema);
module.exports = AIResumeReport;
