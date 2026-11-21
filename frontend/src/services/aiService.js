import api from './api';

export const aiService = {
  analyzeResume: async (resumeId = null) => {
    const res = await api.post('/ai/resume/analyze', { resumeId });
    return res.data;
  },

  getResumeReports: async () => {
    const res = await api.get('/ai/resume/reports');
    return res.data;
  },

  checkATS: async (data) => {
    const res = await api.post('/ai/ats/check', data);
    return res.data;
  },

  getRecommendations: async () => {
    const res = await api.get('/ai/recommendations');
    return res.data;
  },

  startMockInterview: async (data) => {
    const res = await api.post('/ai/mock-interview/start', data);
    return res.data;
  },

  submitMockAnswer: async (sessionId, questionIndex, candidateAnswer) => {
    const res = await api.post(`/ai/mock-interview/${sessionId}/answer`, {
      questionIndex,
      candidateAnswer,
    });
    return res.data;
  },

  getMockInterviewHistory: async () => {
    const res = await api.get('/ai/mock-interview/history');
    return res.data;
  },

  chatCareerAssistant: async (message, conversationId = null) => {
    const res = await api.post('/ai/career-chat', { message, conversationId });
    return res.data;
  },
};
