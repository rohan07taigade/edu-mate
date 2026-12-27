import axios from 'axios';
import { API_BASE_URL, authHeaders } from '../../../shared/libs/apiClient';

export const fetchAssessmentHistory = async (token) => {
  const response = await axios.get(`${API_BASE_URL}/api/assessments/history`, {
    headers: authHeaders(token),
  });
  return response.data;
};

export const fetchAssessmentDetail = async (token, assessmentId) => {
  const response = await axios.get(`${API_BASE_URL}/api/assessments/${assessmentId}`, {
    headers: authHeaders(token),
  });
  return response.data;
};
