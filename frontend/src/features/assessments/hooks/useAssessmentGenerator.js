import { useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import {
  uploadFile,
  pollChunkingStatus,
  generateMixedAssessment,
  pollJobStatus,
  saveAssessment,
} from '../api/assessmentsApi';
import { DEFAULT_BLOOMS, DEFAULT_MCQ_COUNT } from '../../../shared/constants/blooms';

export function useAssessmentGenerator() {
  const [appState, setAppState] = useState('SETUP');
  const [collectionName, setCollectionName] = useState(null);
  const [chapterName, setChapterName] = useState('');
  const [bloomsLevels, setBloomsLevels] = useState(DEFAULT_BLOOMS);
  const [mcqCount, setMcqCount] = useState(10);
  const [subjectiveCount, setSubjectiveCount] = useState(10);
  const [assessmentData, setAssessmentData] = useState(null);
  const [error, setError] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);

  const { getToken } = useAuth();

  const totalQuestions = mcqCount + subjectiveCount;
  const bloomTotal = Object.values(bloomsLevels).reduce(
    (total, count) => total + count,
    0,
  );
  const countsMatch = totalQuestions > 0 && totalQuestions === bloomTotal;

  const adjustLevel = (key, delta) =>
    setBloomsLevels(prev => ({ ...prev, [key]: Math.max(0, prev[key] + delta) }));

  const adjustQuestionCount = (type, delta) => {
    if (type === 'mcq') {
      setMcqCount(previous => Math.max(0, previous + delta));
    } else {
      setSubjectiveCount(previous => Math.max(0, previous + delta));
    }
  };

  const handleFilesChange = () => {
    setCollectionName(null);
    setError(null);
  };

  const pollChunking = async (jobId) => {
    const maxAttempts = 300;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const response = await pollChunkingStatus(jobId);

      if (response.status === 'chunked') {
        if (!response.result?.stored || response.result.chunks === 0) {
          throw new Error('No document chunks were stored.');
        }

        return response.result;
      }

      if (response.status === 'failed') {
        throw new Error(response.error || 'PDF indexing failed.');
      }

      if (!response.status) {
        throw new Error('Indexing job not found.');
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    throw new Error('PDF indexing timed out.');
  };

  const handleFileUpload = async (files) => {
    setIsProcessingFile(true);
    setCollectionName(null);
    setError(null);

    try {
      const response = await uploadFile(files);

      if (response.status !== 'queued') {
        throw new Error('Upload failed to queue.');
      }

      await pollChunking(response.job_id);

      setCollectionName(response.collection_name);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Failed to upload PDFs.'
      );

      throw err;
    } finally {
      setIsProcessingFile(false);
    }
  };

  const pollGeneration = (jobId, chapterNameSnap, generationSettingsSnap) => {
    const iv = setInterval(async () => {
      try {
        const s = await pollJobStatus(jobId);
        if (s.status === 'finished') {
          clearInterval(iv);
          if (s.result) {
            setAssessmentData(s.result);
            setAppState('RESULTS');
            // ── Persist to DB in the background ──
            try {
              const token = getToken();
              if (token) {
                await saveAssessment(token, {
                  chapter_name: chapterNameSnap,
                  bloom_factors: generationSettingsSnap,
                  content_json: s.result,
                });
              }
            } catch (saveErr) {
              console.warn('Could not save assessment to history:', saveErr);
            }
          } else {
            setError('Generation finished but returned no data.');
            setAppState('ERROR');
          }
        } else if (s.status === 'failed') {
          clearInterval(iv);
          setError(`Generation failed: ${s.error}`);
          setAppState('ERROR');
        }
      } catch {
        clearInterval(iv);
        setError('Network error while polling.');
        setAppState('ERROR');
      }
    }, 2000);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (
      !chapterName.trim() ||
      !collectionName ||
      isProcessingFile ||
      !countsMatch
    ) return;

    try {
      setAppState('GENERATING');
      setLoadingMessage('Crafting your assessment with AI…');

      const generationSettings = {
        blooms: { ...bloomsLevels },
        mcq_count: mcqCount,
        subjective_count: subjectiveCount,
      };

      const response = await generateMixedAssessment({
        query: chapterName.trim(),
        collectionName,
        mcqCount,
        subjectiveCount,
        blooms: { ...bloomsLevels },
      });

      if (response.status === 'queued') {
        pollGeneration(
          response.job_id,
          chapterName.trim(),
          generationSettings,
        );
      } else {
        throw new Error('Generation failed to queue.');
      }
    } catch (err) {
      setError(err.message || 'Failed to start generation.');
      setAppState('ERROR');
    }
  };

  const handleRegenerate = async () => {
    if (!collectionName || !countsMatch) return;

    try {
      setAssessmentData(null);
      setAppState('GENERATING');
      setLoadingMessage(
        'Generating a fresh set of questions from the same document…',
      );

      const query = chapterName.trim() || 'Assessment';

      const generationSettings = {
        blooms: { ...bloomsLevels },
        mcq_count: mcqCount,
        subjective_count: subjectiveCount,
      };

      const response = await generateMixedAssessment({
        query,
        collectionName,
        mcqCount,
        subjectiveCount,
        blooms: { ...bloomsLevels },
      });

      if (response.status === 'queued') {
        pollGeneration(
          response.job_id,
          query,
          generationSettings,
        );
      } else {
        throw new Error('Generation failed to queue.');
      }
    } catch (err) {
      setError(err.message || 'Failed to start regeneration.');
      setAppState('ERROR');
    }
  };

  const resetAssessment = () => {
    setAppState('SETUP');
    setCollectionName(null);
    setChapterName('');
    setBloomsLevels(DEFAULT_BLOOMS);
    setAssessmentData(null);
    setError(null);
    setIsProcessingFile(false);
    setMcqCount(DEFAULT_MCQ_COUNT);
    setSubjectiveCount(0);
  };

  return {
    appState,
    collectionName,
    chapterName,
    setChapterName,
    bloomsLevels,
    mcqCount,
    subjectiveCount,
    totalQuestions,
    bloomTotal,
    countsMatch,
    assessmentData,
    error,
    loadingMessage,
    isProcessingFile,
    adjustLevel,
    adjustQuestionCount,
    handleFilesChange,
    handleFileUpload,
    handleGenerate,
    handleRegenerate,
    resetAssessment,
  };
}
