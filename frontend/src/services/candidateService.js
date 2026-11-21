import api from './api';

export const candidateService = {
  getProfile: async () => {
    const res = await api.get('/candidate/profile');
    return res.data;
  },

  updateProfile: async (data) => {
    const res = await api.put('/candidate/profile', data);
    return res.data;
  },

  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    const res = await api.post('/candidate/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  getResumes: async () => {
    const res = await api.get('/candidate/resumes');
    return res.data;
  },

  deleteResume: async (id) => {
    const res = await api.delete(`/candidate/resumes/${id}`);
    return res.data;
  },

  getApplications: async () => {
    const res = await api.get('/candidate/applications');
    return res.data;
  },

  withdrawApplication: async (id, reason) => {
    const res = await api.post(`/candidate/applications/${id}/withdraw`, { reason });
    return res.data;
  },

  getBookmarks: async () => {
    const res = await api.get('/candidate/bookmarks');
    return res.data;
  },

  toggleBookmark: async (jobId) => {
    const res = await api.post(`/candidate/bookmarks/${jobId}`);
    return res.data;
  },
};
