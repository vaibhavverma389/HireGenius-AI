import api from './api';

export const adminService = {
  getUsers: async (params = {}) => {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  toggleUserSuspension: async (id, isSuspended, suspensionReason = '') => {
    const res = await api.patch(`/admin/users/${id}/status`, { isSuspended, suspensionReason });
    return res.data;
  },

  getCompanies: async (params = {}) => {
    const res = await api.get('/admin/companies', { params });
    return res.data;
  },

  verifyCompany: async (id, status, rejectionReason = '') => {
    const res = await api.patch(`/admin/companies/${id}/verify`, { status, rejectionReason });
    return res.data;
  },

  getFraudReports: async (params = {}) => {
    const res = await api.get('/admin/fraud-reports', { params });
    return res.data;
  },

  resolveFraudReport: async (id, data) => {
    const res = await api.patch(`/admin/fraud-reports/${id}`, data);
    return res.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/admin/analytics');
    return res.data;
  },

  getAuditLogs: async () => {
    const res = await api.get('/admin/audit-logs');
    return res.data;
  },
};
