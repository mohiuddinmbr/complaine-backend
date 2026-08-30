import apiClient from './client';

export const getComplaints = async (params = {}) => {
  const response = await apiClient.get('/complaints', { params });
  return response.data;
};

export const getMyComplaints = async () => {
  const response = await apiClient.get('/complaints/mine');
  return response.data.data;
};

export const getComplaintById = async (id) => {
  const response = await apiClient.get(`/complaints/${id}`);
  return response.data.data;
};

export const createComplaint = async (formData) => {
  const response = await apiClient.post('/complaints', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const toggleUpvote = async (id) => {
  const response = await apiClient.patch(`/complaints/${id}/upvote`);
  return response.data.data;
};

export const updateComplaintStatus = async (id, data) => {
  const response = await apiClient.patch(`/complaints/${id}/status`, data);
  return response.data.data;
};

export const submitComplaintFeedback = async (id, feedback) => {
  const response = await apiClient.patch(`/complaints/${id}/feedback`, feedback);
  return response.data.data;
};

export const getComplaintStats = async () => {
  const response = await apiClient.get('/complaints/stats');
  return response.data.stats;
};

export const exportComplaintsCSV = async (params = {}) => {
  const response = await apiClient.get('/complaints/export', {
    params,
    responseType: 'blob',
  });
  
  // Trigger browser download
  const blob = new Blob([response.data], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().split('T')[0];
  a.download = `complaints_export_${dateStr}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
};
