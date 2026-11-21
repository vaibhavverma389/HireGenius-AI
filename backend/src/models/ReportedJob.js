const mongoose = require('mongoose');

const reportedJobSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      enum: [
        'Suspicious / Scam',
        'Unrealistic Salary',
        'Misleading Job Details',
        'Spam',
        'Offensive Content',
        'Other',
      ],
      required: true,
    },
    details: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Investigating', 'Dismissed', 'Action Taken'],
      default: 'Pending',
    },
    adminActionTaken: {
      type: String,
      enum: ['None', 'Warning Sent', 'Job Removed', 'Recruiter Suspended'],
      default: 'None',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    adminNotes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

reportedJobSchema.index({ status: 1, createdAt: -1 });
reportedJobSchema.index({ job: 1, reportedBy: 1 });

const ReportedJob = mongoose.model('ReportedJob', reportedJobSchema);
module.exports = ReportedJob;
