import axios from 'axios';
import { API_BASE_URL, authHeaders } from '../../../shared/libs/apiClient';

export async function fetchQuestionBank(token, params, signal) {
  const response = await axios.get(`${API_BASE_URL}/api/assessments/question-bank`, {
    headers: authHeaders(token),
    params,
    signal,
  });
  return response.data;
}
