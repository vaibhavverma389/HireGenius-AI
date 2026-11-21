import api from './api';

export const jobService = {
  getJobs: async (params = {}) => {
    const res = await api.get('/jobs', { params });
    return res.data;
  },

  getJobById: async (id) => {
    const res = await api.get(`/jobs/${id}`);
    return res.data;
  },

  applyForJob: async (id, data = {}) => {
    const res = await api.post(`/jobs/${id}/apply`, data);
    return res.data;
  },
};
