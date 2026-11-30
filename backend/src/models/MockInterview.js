const mongoose = require('mongoose');

const questionItemSchema = new mongoose.Schema({
  questionIndex: { type: Number, required: true },
  questionText: { type: String, required: true },
  idealKeyPoints: [{ type: String }],
  candidateAnswer: { type: String, default: '' },
  score: { type: Number, default: 0, min: 0, max: 10 },
  feedback: { type: String, default: '' },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  suggestedAnswer: { type: String, default: '' },
  answeredAt: { type: Date, default: null },
});

const mockInterviewSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    domainType: {
      type: String,
      enum: ['Technical', 'HR'],
      required: true,
    },
    topic: {
      type: String,
      required: true,
      enum: [
        'JavaScript',
        'React',
        'Node.js',
        'Python',
        'Java',
        'SQL',
        'DSA',
        'System Design',
        'Behavioral & HR',
        'Full Stack',
      ],
    },
    difficulty: {
      type: String,
      enum: ['Entry-Level', 'Intermediate', 'Senior'],
      default: 'Intermediate',
    },
    questions: [questionItemSchema],
    totalQuestions: {
      type: Number,
      default: 5,
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    overallScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['In-Progress', 'Completed', 'Abandoned'],
      default: 'In-Progress',
    },
    finalFeedback: {
      summary: { type: String, default: '' },
      strengths: [{ type: String }],
      areasOfImprovement: [{ type: String }],
      readinessLevel: {
        type: String,
        enum: ['Needs Improvement', 'Competent', 'Job Ready', 'Outstanding'],
        default: 'Competent',
      },
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

mockInterviewSchema.index({ candidate: 1, createdAt: -1 });

const MockInterview = mongoose.model('MockInterview', mockInterviewSchema);
module.exports = MockInterview;
