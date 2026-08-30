import apiClient from './client';

export const getOfficerDailyBriefing = async () => {
  const response = await apiClient.post('/ai/officer-summary');
  return response.data;
};
