import api from './api';

export const recruiterService = {
  getCompany: async () => {
    const res = await api.get('/recruiter/company');
    return res.data;
  },

  updateCompany: async (data) => {
    const res = await api.put('/recruiter/company', data);
    return res.data;
  },

  getJobs: async () => {
    const res = await api.get('/recruiter/jobs');
    return res.data;
  },

  createJob: async (jobData) => {
    const res = await api.post('/recruiter/jobs', jobData);
    return res.data;
  },

  updateJob: async (id, jobData) => {
    const res = await api.put(`/recruiter/jobs/${id}`, jobData);
    return res.data;
  },

  deleteJob: async (id) => {
    const res = await api.delete(`/recruiter/jobs/${id}`);
    return res.data;
  },

  getApplicants: async (params = {}) => {
    const res = await api.get('/recruiter/applicants', { params });
    return res.data;
  },

  updateApplicationStatus: async (id, status, note = '') => {
    const res = await api.patch(`/recruiter/applications/${id}/status`, { status, note });
    return res.data;
  },

  scheduleInterview: async (data) => {
    const res = await api.post('/recruiter/interviews', data);
    return res.data;
  },

  getInterviews: async () => {
    const res = await api.get('/recruiter/interviews');
    return res.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/recruiter/analytics');
    return res.data;
  },
};
