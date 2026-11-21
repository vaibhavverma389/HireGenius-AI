const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      default: '',
    },
    fileType: {
      type: String,
      enum: ['pdf', 'doc', 'docx', 'text'],
      default: 'pdf',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    parsedText: {
      type: String,
      default: '',
    },
    structuredData: {
      skills: [{ type: String }],
      estimatedExperienceYears: { type: Number, default: 0 },
      education: [{ type: String }],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

resumeSchema.index({ candidate: 1, isDefault: 1 });

const Resume = mongoose.model('Resume', resumeSchema);
module.exports = Resume;
