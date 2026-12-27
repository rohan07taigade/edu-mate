import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import {
  uploadFile,
  pollChunkingStatus,
  generateMixedAssessment,
  pollJobStatus,
  saveAssessment,
} from '../api/assessmentsApi';
import { BLOOMS_LEVELS, DEFAULT_BLOOMS, DEFAULT_MCQ_COUNT } from '../../../shared/constants/blooms';

const waitForPoll = (milliseconds, signal) => new Promise(resolve => {
  if (signal?.aborted) return resolve();
  const finish = () => {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', finish);
    resolve();
  };
  const timer = window.setTimeout(finish, milliseconds);
  signal?.addEventListener('abort', finish, { once: true });
});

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
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [chunkingJobId, setChunkingJobId] = useState(null);
  const [chunkingProgress, setChunkingProgress] = useState(null);
  const [generationJobId, setGenerationJobId] = useState(null);
  const [generationStatus, setGenerationStatus] = useState('idle');
  const [saveStatus, setSaveStatus] = useState('idle');
  const generationRequestRef = useRef(false);
  const uploadRequestRef = useRef(false);
  const activeGenerationJobRef = useRef(null);
  const savedGenerationJobsRef = useRef(new Set());
  const mountedRef = useRef(false);
  const uploadAbortRef = useRef(null);
  const generationAbortRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activeGenerationJobRef.current = null;
      uploadAbortRef.current?.abort();
      generationAbortRef.current?.abort();
    };
  }, []);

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

  const applyAssessmentTemplate = template => {
    if (uploadRequestRef.current || generationRequestRef.current || isProcessingFile || appState === 'GENERATING') return false;
    if (!template || !Number.isInteger(template.mcqCount) || !Number.isInteger(template.subjectiveCount)) return false;
    const total = template.mcqCount + template.subjectiveCount;
    const allocation = template.bloomAllocation;
    if (template.mcqCount < 0 || template.subjectiveCount < 0 || total <= 0 || template.totalQuestions !== total || !allocation) return false;
    if (BLOOMS_LEVELS.some(({ key }) => !Number.isInteger(allocation[key]) || allocation[key] < 0)) return false;
    if (BLOOMS_LEVELS.reduce((sum, { key }) => sum + allocation[key], 0) !== total) return false;

    setMcqCount(template.mcqCount);
    setSubjectiveCount(template.subjectiveCount);
    setBloomsLevels(Object.fromEntries(BLOOMS_LEVELS.map(({ key }) => [key, allocation[key]])));
    setError(null);
    setAppState('SETUP');
    return true;
  };

  const handleFilesChange = (files) => {
    if (isProcessingFile) return;
    setSelectedFiles(files);
    setCollectionName(null);
    setChunkingJobId(null);
    setChunkingProgress(null);
    setError(null);
    setUploadStatus('idle');
  };

  const pollChunking = async (jobId, token, signal) => {
    const maxAttempts = 300;

    for (let attempt = 0; attempt < maxAttempts && !signal.aborted && mountedRef.current; attempt++) {
      const response = await pollChunkingStatus(token, jobId, signal);
      if (signal.aborted || !mountedRef.current) return null;
      if (!response || typeof response !== 'object') throw new Error('The indexing status response was invalid.');
      setChunkingProgress(response.progress || null);

      if (response.status === 'chunked') {
        if (!response.result?.stored || !Number.isFinite(response.result.chunks) || response.result.chunks <= 0) {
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

      await waitForPoll(2000, signal);
    }

    throw new Error('PDF indexing timed out.');
  };

  const handleFileUpload = async (files) => {
    if (uploadRequestRef.current || !Array.isArray(files) || files.length === 0) return;
    uploadAbortRef.current?.abort();
    const controller = new AbortController();
    uploadAbortRef.current = controller;
    uploadRequestRef.current = true;
    setIsProcessingFile(true);
    setUploadStatus('uploading');
    setCollectionName(null);
    setError(null);

    try {
      const token = getToken();
      const response = await uploadFile(token, files, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;

      if (response.status !== 'queued') {
        throw new Error('Upload failed to queue.');
      }
      if (typeof response.job_id !== 'string' || !response.job_id || typeof response.collection_name !== 'string' || !response.collection_name) {
        throw new Error('Upload response did not include a valid job and collection identifier.');
      }

      setChunkingJobId(response.job_id);
      setUploadStatus('indexing');
      const result = await pollChunking(response.job_id, token, controller.signal);
      if (!result || controller.signal.aborted || !mountedRef.current) return;
      if (result.collection_name && result.collection_name !== response.collection_name) {
        throw new Error('Indexed collection does not match the upload collection.');
      }

      setCollectionName(response.collection_name);
      setChunkingProgress({
        stage: 'completed',
        pages_processed: result.pages_processed,
        total_pages: result.total_pages,
        percentage: Number.isFinite(result.total_pages) && result.total_pages === result.pages_processed ? 100 : null,
        total_chunks: result.chunks,
        indexed_chunks: result.chunks,
      });
      setUploadStatus('ready');
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setUploadStatus('failed');
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Failed to upload PDFs.'
      );

      throw err;
    } finally {
      uploadRequestRef.current = false;
      if (uploadAbortRef.current === controller) uploadAbortRef.current = null;
      if (mountedRef.current) setIsProcessingFile(false);
    }
  };

  const pollGeneration = async (jobId, chapterNameSnap, generationSettingsSnap, controller) => {
    activeGenerationJobRef.current = jobId;
    if (mountedRef.current) {
      setGenerationJobId(jobId);
      setGenerationStatus('queued');
    }
    let attempts = 0;
    while (activeGenerationJobRef.current === jobId && attempts < 450 && !controller.signal.aborted && mountedRef.current) {
      try {
        const s = await pollJobStatus(getToken(), jobId, controller.signal);
        if (activeGenerationJobRef.current !== jobId || controller.signal.aborted || !mountedRef.current) return;
        if (!s || typeof s.status !== 'string') throw new Error('The generation status response was invalid.');
        if (s.status === 'finished') {
          activeGenerationJobRef.current = null;
          if (generationAbortRef.current === controller) generationAbortRef.current = null;
          if (s.result && typeof s.result === 'object' && (Array.isArray(s.result.mcqs) || Array.isArray(s.result.subjective_questions))) {
            setAssessmentData(s.result);
            setAppState('RESULTS');
            setGenerationStatus('finished');
            const token = getToken();
            if (token && !savedGenerationJobsRef.current.has(jobId)) {
              savedGenerationJobsRef.current.add(jobId);
              setSaveStatus('saving');
              try {
                await saveAssessment(token, {
                  chapter_name: chapterNameSnap,
                  bloom_factors: generationSettingsSnap,
                  content_json: s.result,
                });
                if (mountedRef.current) setSaveStatus('saved');
              } catch (saveErr) {
                if (mountedRef.current) {
                  console.warn('Could not save assessment to history:', saveErr);
                  setSaveStatus('failed');
                }
              }
            }
          } else {
            setError('Generation finished but returned no data.');
            setGenerationStatus('failed');
            setAppState('ERROR');
          }
          generationRequestRef.current = false;
          return;
        } else if (s.status === 'failed') {
          activeGenerationJobRef.current = null;
          if (generationAbortRef.current === controller) generationAbortRef.current = null;
          generationRequestRef.current = false;
          setGenerationStatus('failed');
          setError(`Generation failed: ${s.error}`);
          setAppState('ERROR');
          return;
        } else {
          setGenerationStatus(s.status);
        }
      } catch (pollError) {
        if (controller.signal.aborted || !mountedRef.current) return;
        activeGenerationJobRef.current = null;
        if (generationAbortRef.current === controller) generationAbortRef.current = null;
        generationRequestRef.current = false;
        setGenerationStatus('failed');
        setError(pollError.message || 'Network error while polling.');
        setAppState('ERROR');
        return;
      }
      attempts += 1;
      await waitForPoll(2000, controller.signal);
    }
    if (activeGenerationJobRef.current === jobId && !controller.signal.aborted && mountedRef.current) {
      activeGenerationJobRef.current = null;
      if (generationAbortRef.current === controller) generationAbortRef.current = null;
      generationRequestRef.current = false;
      setGenerationStatus('failed');
      setError('Generation took longer than expected. You can try again.');
      setAppState('ERROR');
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (generationRequestRef.current || appState === 'GENERATING' ||
      !chapterName.trim() ||
      !collectionName ||
      !chunkingJobId ||
      isProcessingFile ||
      !countsMatch ||
      mcqCount < 0 || subjectiveCount < 0 || totalQuestions <= 0
    ) return;

    const controller = new AbortController();
    generationAbortRef.current = controller;
    try {
      generationRequestRef.current = true;
      setError(null);
      setSaveStatus('idle');
      setGenerationStatus('starting');
      setAppState('GENERATING');
      setLoadingMessage('Crafting your assessment with AI…');

      const generationSettings = {
        blooms: { ...bloomsLevels },
        mcq_count: mcqCount,
        subjective_count: subjectiveCount,
      };

      const response = await generateMixedAssessment({
        token: getToken(),
        sourceJobId: chunkingJobId,
        query: chapterName.trim(),
        collectionName,
        mcqCount,
        subjectiveCount,
        blooms: { ...bloomsLevels },
        signal: controller.signal,
      });
      if (controller.signal.aborted || !mountedRef.current) return;

      if (response.status === 'queued') {
        if (!response.job_id) throw new Error('Generation response did not include a job identifier.');
        void pollGeneration(
          response.job_id,
          chapterName.trim(),
          generationSettings,
          controller,
        );
      } else {
        throw new Error('Generation failed to queue.');
      }
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      if (generationAbortRef.current === controller) generationAbortRef.current = null;
      generationRequestRef.current = false;
      setGenerationStatus('failed');
      setError(err.message || 'Failed to start generation.');
      setAppState('ERROR');
    }
  };

  const handleRegenerate = async () => {
    if (generationRequestRef.current || appState === 'GENERATING' || !collectionName || !chunkingJobId || !countsMatch) return;

    const controller = new AbortController();
    generationAbortRef.current = controller;
    try {
      generationRequestRef.current = true;
      setError(null);
      setSaveStatus('idle');
      setGenerationStatus('starting');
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
        token: getToken(),
        sourceJobId: chunkingJobId,
        query,
        collectionName,
        mcqCount,
        subjectiveCount,
        blooms: { ...bloomsLevels },
        signal: controller.signal,
      });
      if (controller.signal.aborted || !mountedRef.current) return;

      if (response.status === 'queued') {
        if (!response.job_id) throw new Error('Generation response did not include a job identifier.');
        void pollGeneration(
          response.job_id,
          query,
          generationSettings,
          controller,
        );
      } else {
        throw new Error('Generation failed to queue.');
      }
    } catch (err) {
      if (controller.signal.aborted || !mountedRef.current) return;
      if (generationAbortRef.current === controller) generationAbortRef.current = null;
      generationRequestRef.current = false;
      setGenerationStatus('failed');
      setError(err.message || 'Failed to start regeneration.');
      setAppState('ERROR');
    }
  };

  const resetAssessment = () => {
    uploadAbortRef.current?.abort();
    generationAbortRef.current?.abort();
    uploadAbortRef.current = null;
    generationAbortRef.current = null;
    setAppState('SETUP');
    setCollectionName(null);
    setChapterName('');
    setBloomsLevels(DEFAULT_BLOOMS);
    setAssessmentData(null);
    setError(null);
    setIsProcessingFile(false);
    setSelectedFiles([]);
    setUploadStatus('idle');
    setChunkingJobId(null);
    setChunkingProgress(null);
    setGenerationJobId(null);
    setGenerationStatus('idle');
    setSaveStatus('idle');
    activeGenerationJobRef.current = null;
    generationRequestRef.current = false;
    uploadRequestRef.current = false;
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
    selectedFiles,
    uploadStatus,
    chunkingJobId,
    chunkingProgress,
    generationJobId,
    generationStatus,
    saveStatus,
    setSelectedFiles,
    adjustLevel,
    adjustQuestionCount,
    applyAssessmentTemplate,
    handleFilesChange,
    handleFileUpload,
    handleGenerate,
    handleRegenerate,
    resetAssessment,
  };
}
