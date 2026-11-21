const Resume = require('../models/Resume');
const CandidateProfile = require('../models/CandidateProfile');
const Job = require('../models/Job');
const AIResumeReport = require('../models/AIResumeReport');
const ATSReport = require('../models/ATSReport');
const MockInterview = require('../models/MockInterview');
const ChatConversation = require('../models/ChatConversation');

const {
  analyzeResumeWithGemini,
  checkAtsCompatibility,
  getExplainableJobRecommendations,
  generateInterviewQuestions,
  evaluateInterviewAnswer,
  chatWithCareerAssistant,
} = require('../services/aiService');

const { sendSuccess, sendCreated, sendError } = require('../utils/responseHandler');

// @desc    Analyze resume with Google Gemini
// @route   POST /api/ai/resume/analyze
// @access  Private (Candidate)
const analyzeResume = async (req, res, next) => {
  try {
    const { resumeId } = req.body;
    let resume = null;

    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, candidate: req.user._id });
    } else {
      const profile = await CandidateProfile.findOne({ user: req.user._id }).populate('activeResume');
      resume = profile?.activeResume;
      if (!resume) {
        resume = await Resume.findOne({ candidate: req.user._id, isDefault: true });
      }
    }

    if (!resume) {
      return sendError(res, 400, 'Please upload a resume first before running AI analysis.');
    }

    const resumeText = resume.parsedText || `${req.user.name}. Experienced software engineer with expertise in MERN stack, React, Node.js, and cloud architectures.`;

    const analysis = await analyzeResumeWithGemini(resumeText);

    const report = await AIResumeReport.create({
      candidate: req.user._id,
      resume: resume._id,
      overallScore: analysis.overallScore,
      sectionScores: analysis.sectionScores,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingInformation: analysis.missingInformation,
      missingSkills: analysis.missingSkills,
      improvementSuggestions: analysis.improvementSuggestions,
      improvedBulletPoints: analysis.improvedBulletPoints,
    });

    return sendCreated(res, 'Resume analyzed successfully with Gemini AI', {
      report,
      resumeTitle: resume.title,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate's latest AI Resume Reports
// @route   GET /api/ai/resume/reports
// @access  Private (Candidate)
const getResumeReports = async (req, res, next) => {
  try {
    const reports = await AIResumeReport.find({ candidate: req.user._id })
      .populate('resume', 'title fileUrl')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Resume reports retrieved', reports);
  } catch (error) {
    next(error);
  }
};

// @desc    Check ATS Compatibility
// @route   POST /api/ai/ats/check
// @access  Private (Candidate)
const checkATS = async (req, res, next) => {
  try {
    const { targetJobTitle, jobDescription, jobId, resumeId } = req.body;

    if (!targetJobTitle || !jobDescription) {
      return sendError(res, 400, 'Job title and description are required for ATS evaluation.');
    }

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, candidate: req.user._id });
    } else {
      const profile = await CandidateProfile.findOne({ user: req.user._id }).populate('activeResume');
      resume = profile?.activeResume || (await Resume.findOne({ candidate: req.user._id }));
    }

    if (!resume) {
      return sendError(res, 400, 'Please upload a resume before running ATS compatibility checks.');
    }

    const resumeText = resume.parsedText || `${req.user.name}. Senior Full-Stack Engineer with React, Node.js, and MongoDB experience.`;

    const atsResult = await checkAtsCompatibility(resumeText, targetJobTitle, jobDescription);

    const report = await ATSReport.create({
      candidate: req.user._id,
      resume: resume._id,
      job: jobId || null,
      targetJobTitle,
      jobDescription,
      atsScore: atsResult.atsScore,
      matchedKeywords: atsResult.matchedKeywords,
      missingKeywords: atsResult.missingKeywords,
      matchedSkills: atsResult.matchedSkills,
      missingSkills: atsResult.missingSkills,
      experienceMatchAnalysis: atsResult.experienceMatchAnalysis,
      improvementSuggestions: atsResult.improvementSuggestions,
      recommendedKeywords: atsResult.recommendedKeywords,
    });

    return sendCreated(res, 'ATS compatibility scored successfully', report);
  } catch (error) {
    next(error);
  }
};

// @desc    Get Explainable AI Job Recommendations
// @route   GET /api/ai/recommendations
// @access  Private (Candidate)
const getRecommendations = async (req, res, next) => {
  try {
    const [profile, publishedJobs] = await Promise.all([
      CandidateProfile.findOne({ user: req.user._id }).populate('activeResume'),
      Job.find({ status: 'Published' }).populate('company', 'name logo verificationStatus location industry'),
    ]);

    const resumeText = profile?.activeResume?.parsedText || '';
    const recommendations = await getExplainableJobRecommendations(profile, resumeText, publishedJobs);

    return sendSuccess(res, 200, 'AI job recommendations generated', recommendations);
  } catch (error) {
    next(error);
  }
};

// @desc    Start AI Mock Interview session
// @route   POST /api/ai/mock-interview/start
// @access  Private (Candidate)
const startMockInterview = async (req, res, next) => {
  try {
    const { domainType = 'Technical', topic = 'React', difficulty = 'Intermediate' } = req.body;

    const questions = await generateInterviewQuestions(domainType, topic, difficulty, 4);

    const mockSession = await MockInterview.create({
      candidate: req.user._id,
      domainType,
      topic,
      difficulty,
      questions,
      totalQuestions: questions.length,
      currentQuestionIndex: 0,
      status: 'In-Progress',
    });

    return sendCreated(res, 'Mock interview session initialized', {
      sessionId: mockSession._id,
      topic: mockSession.topic,
      difficulty: mockSession.difficulty,
      totalQuestions: mockSession.totalQuestions,
      currentQuestionIndex: 0,
      currentQuestion: mockSession.questions[0],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit answer for current mock interview question
// @route   POST /api/ai/mock-interview/:id/answer
// @access  Private (Candidate)
const submitMockAnswer = async (req, res, next) => {
  try {
    const { questionIndex, candidateAnswer } = req.body;
    const session = await MockInterview.findOne({
      _id: req.params.id,
      candidate: req.user._id,
    });

    if (!session) {
      return sendError(res, 404, 'Mock interview session not found');
    }

    if (session.status === 'Completed') {
      return sendError(res, 400, 'This mock interview session is already completed');
    }

    const currentQ = session.questions[questionIndex];
    if (!currentQ) {
      return sendError(res, 400, 'Invalid question index');
    }

    // Evaluate answer with Gemini AI
    const evaluation = await evaluateInterviewAnswer(
      currentQ.questionText,
      currentQ.idealKeyPoints,
      candidateAnswer
    );

    currentQ.candidateAnswer = candidateAnswer;
    currentQ.score = evaluation.score;
    currentQ.feedback = evaluation.feedback;
    currentQ.strengths = evaluation.strengths;
    currentQ.weaknesses = evaluation.weaknesses;
    currentQ.suggestedAnswer = evaluation.suggestedAnswer;
    currentQ.answeredAt = new Date();

    const isLastQuestion = questionIndex >= session.totalQuestions - 1;

    if (isLastQuestion) {
      session.status = 'Completed';
      session.completedAt = new Date();

      // Calculate overall score (0-100)
      const totalScore = session.questions.reduce((acc, q) => acc + (q.score || 0), 0);
      const avgScoreOutOf10 = totalScore / session.totalQuestions;
      session.overallScore = Math.round(avgScoreOutOf10 * 10);

      session.finalFeedback = {
        summary: `You completed all ${session.totalQuestions} interview questions on ${session.topic} with an overall score of ${session.overallScore}/100.`,
        strengths: ['Demonstrated clear problem solving ability', 'Used accurate domain terminology'],
        areasOfImprovement: ['Practice explaining edge cases and production constraints'],
        readinessLevel:
          session.overallScore >= 85
            ? 'Outstanding'
            : session.overallScore >= 70
            ? 'Job Ready'
            : session.overallScore >= 50
            ? 'Competent'
            : 'Needs Improvement',
      };
    } else {
      session.currentQuestionIndex = questionIndex + 1;
    }

    await session.save();

    return sendSuccess(res, 200, 'Answer evaluated successfully', {
      evaluation,
      isCompleted: isLastQuestion,
      nextQuestionIndex: isLastQuestion ? null : session.currentQuestionIndex,
      nextQuestion: isLastQuestion ? null : session.questions[session.currentQuestionIndex],
      finalFeedback: isLastQuestion ? session.finalFeedback : null,
      overallScore: isLastQuestion ? session.overallScore : null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get candidate's mock interview history
// @route   GET /api/ai/mock-interview/history
// @access  Private (Candidate)
const getMockInterviewHistory = async (req, res, next) => {
  try {
    const history = await MockInterview.find({ candidate: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    return sendSuccess(res, 200, 'Mock interview history retrieved', history);
  } catch (error) {
    next(error);
  }
};

// @desc    Chat with AI Career Guidance Assistant
// @route   POST /api/ai/career-chat
// @access  Private (Candidate)
const chatCareerAssistant = async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;
    if (!message || !message.trim()) {
      return sendError(res, 400, 'Message cannot be empty.');
    }

    let conversation = null;
    if (conversationId) {
      conversation = await ChatConversation.findOne({
        _id: conversationId,
        user: req.user._id,
      });
    }

    if (!conversation) {
      conversation = new ChatConversation({
        user: req.user._id,
        title: message.slice(0, 40),
        messages: [],
      });
    }

    // Add user message
    conversation.messages.push({
      sender: 'user',
      text: message.trim(),
      timestamp: new Date(),
    });

    // Profile context
    const profile = await CandidateProfile.findOne({ user: req.user._id });
    const profileSummary = {
      name: req.user.name,
      skills: profile?.skills || [],
      headline: profile?.headline || '',
    };

    const aiReplyText = await chatWithCareerAssistant(conversation.messages, profileSummary);

    // Add assistant reply
    conversation.messages.push({
      sender: 'assistant',
      text: aiReplyText,
      timestamp: new Date(),
    });
    conversation.lastMessageAt = new Date();

    await conversation.save();

    return sendSuccess(res, 200, 'Career assistant reply generated', {
      conversationId: conversation._id,
      reply: aiReplyText,
      messages: conversation.messages,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeResume,
  getResumeReports,
  checkATS,
  getRecommendations,
  startMockInterview,
  submitMockAnswer,
  getMockInterviewHistory,
  chatCareerAssistant,
};
