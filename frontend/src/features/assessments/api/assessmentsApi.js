import axios from 'axios';
import { API_BASE_URL, authHeaders } from '../../../shared/libs/apiClient';

// ─── File upload & chunking ────────────────────────────────────────────────────
export const uploadFile = async (token, files, signal) => {
  const formData = new FormData();

  for (const file of files) {
    formData.append('files', file);
  }

  const response = await axios.post(
    `${API_BASE_URL}/chunking`,
    formData,
    { headers: authHeaders(token), signal }
  );

  return response.data;
};

export const pollChunkingStatus = async (token, jobId, signal) => {
  const response = await axios.get(`${API_BASE_URL}/chunking/status`, {
    params: { job_id: jobId },
    headers: authHeaders(token),
    signal,
  });
  return response.data;
};

// ─── Assessment generation ─────────────────────────────────────────────────────
export const generateAssessment = async (query, collectionName, bloomsRequirements) => {
  const response = await axios.post(`${API_BASE_URL}/chat`, null, {
    params: {
      query: query,
      collection_name: collectionName,
      blooms_requirements: bloomsRequirements,
    },
  });
  return response.data;
};

export const generateMixedAssessment = async ({
  token,
  sourceJobId,
  query,
  collectionName,
  mcqCount,
  subjectiveCount,
  blooms,
  signal,
}) => {
  const response = await axios.post(
    `${API_BASE_URL}/generate`,
    {
      query,
      collection_name: collectionName,
      source_job_id: sourceJobId,
      mcq_count: mcqCount,
      subjective_count: subjectiveCount,
      blooms,
    },
    { headers: authHeaders(token), signal },
  );

  return response.data;
};

export const pollJobStatus = async (token, jobId, signal) => {
  const response = await axios.get(`${API_BASE_URL}/job_status`, {
    params: { job_id: jobId },
    headers: authHeaders(token),
    signal,
  });
  return response.data;
};

// ─── Save assessment to DB ─────────────────────────────────────────────────────
export const saveAssessment = async (token, { chapter_name, bloom_factors, content_json }) => {
  const response = await axios.post(
    `${API_BASE_URL}/api/assessments/save`,
    { chapter_name, bloom_factors, content_json },
    { headers: authHeaders(token) }
  );
  return response.data;
};
