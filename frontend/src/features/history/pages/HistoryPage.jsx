import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CalendarDays, ClipboardList, Download, Eye, FileText, History, Loader2, RotateCcw, X } from 'lucide-react';
import { fetchAssessmentHistory, fetchAssessmentDetail } from '../api/historyApi';
import AssessmentView from '../../assessments/components/AssessmentView';
import { downloadQuestionDocx } from '../../assessments/libs/exportDocx';

function readableDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function errorMessage(error, fallback) {
  const status = error?.response?.status;
  if (status === 401 || status === 403) return 'Your session may have expired. Sign in again to view your saved assessments.';
  const detail = error?.response?.data?.detail;
  if (typeof detail === 'string' && detail) return detail;
  return typeof error?.message === 'string' && error.message ? error.message : fallback;
}

function HistorySkeleton() {
  return <div className="history-card-list" aria-label="Loading assessment history" aria-busy="true">
    {[0, 1, 2].map(item => <div className="history-skeleton-card" key={item}><span/><div><i/><i/><i/></div><b/></div>)}
  </div>;
}

export default function HistoryPage({ token }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalData, setModalData] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');
  const detailRequestRef = useRef(0);
  const routedAssessmentRef = useRef(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAssessmentHistory(token);
      if (!Array.isArray(data) || data.some(item => !item || typeof item !== 'object' || item.id === undefined || typeof item.chapter_name !== 'string' || !Number.isFinite(item.questions))) {
        throw new Error('The history response was not in the expected format.');
      }
      setHistory(data);
    } catch (loadError) {
      setError(errorMessage(loadError, 'Could not load your assessment history.'));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void loadHistory(); }, [loadHistory]);

  const handleView = useCallback(async id => {
    const requestId = ++detailRequestRef.current;
    setSelectedId(id);
    setModalData(null);
    setDetailError(null);
    setModalLoading(true);
    try {
      const detail = await fetchAssessmentDetail(token, id);
      if (!detail || typeof detail !== 'object' || !detail.content || typeof detail.content !== 'object') {
        throw new Error('This saved assessment does not contain readable question content.');
      }
      if (detailRequestRef.current === requestId) setModalData(detail);
    } catch (loadError) {
      if (detailRequestRef.current === requestId) setDetailError(errorMessage(loadError, 'Could not load this assessment.'));
    } finally {
      if (detailRequestRef.current === requestId) setModalLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const id = Number(location.state?.openAssessmentId);
    if (!Number.isInteger(id) || id < 1) return;
    if (routedAssessmentRef.current === id) return;
    routedAssessmentRef.current = id;
    void handleView(id);
    navigate(location.pathname, { replace: true, state: null });
  }, [handleView, location.pathname, location.state, navigate]);

  const closeDetail = useCallback(() => { detailRequestRef.current += 1; setSelectedId(null); setModalData(null); setDetailError(null); setModalLoading(false); }, []);

  useEffect(() => {
    if (selectedId === null) return undefined;
    const handleKeyDown = event => { if (event.key === 'Escape') closeDetail(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeDetail, selectedId]);

  const handleDownload = async row => {
    if (downloadingId !== null) return;
    setDownloadingId(row.id);
    setActionMessage('');
    try {
      const detail = await fetchAssessmentDetail(token, row.id);
      const content = detail?.content;
      const mcqs = Array.isArray(content?.mcqs) ? content.mcqs : [];
      const subjective = Array.isArray(content?.subjective_questions) ? content.subjective_questions : [];
      if (!mcqs.length && !subjective.length) throw new Error('There are no questions available to download.');
      await downloadQuestionDocx(mcqs, subjective);
      setActionMessage(`Question paper for ${row.chapter_name || 'this assessment'} is ready.`);
    } catch (downloadError) {
      setActionMessage(errorMessage(downloadError, 'Could not download this assessment.'));
    } finally {
      setDownloadingId(null);
    }
  };

  return <>
    <Motion.section className="history-page" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>
      <header className="app-page-heading">
        <span className="app-page-heading__eyebrow">YOUR WORKSPACE</span>
        <h2 className="app-page-heading__title">My Assessments</h2>
        <p className="app-page-heading__description">Review and reopen the assessments you’ve saved.</p>
      </header>

      {actionMessage && <p className="history-action-message" role="status" aria-live="polite">{actionMessage}</p>}

      {loading && <HistorySkeleton/>}

      {!loading && error && <div className="history-state history-state-error" role="alert"><AlertTriangle size={21}/><div><h3>History is unavailable</h3><p>{error}</p></div><button type="button" onClick={() => void loadHistory()}><RotateCcw size={15}/> Retry</button></div>}

      {!loading && !error && history.length === 0 && <div className="history-empty-state"><span><History size={25}/></span><h3>Your saved assessments will appear here</h3><p>Once you generate and save an assessment, you can return to its questions and answers from this page.</p><Link to="/create-assessment">Create an assessment <ArrowRight size={16}/></Link></div>}

      {!loading && !error && history.length > 0 && <div className="history-card-list">
        {history.map(row => <article className="history-card" key={row.id}>
          <span className="history-card-icon"><FileText size={19}/></span>
          <div className="history-card-main"><h3>{row.chapter_name || 'Untitled assessment'}</h3><div className="history-card-meta"><span><CalendarDays size={14}/>{readableDate(row.created_at)}</span><span><ClipboardList size={14}/>{Number.isFinite(row.questions) ? row.questions : '—'} questions</span></div></div>
          <span className="history-status"><i aria-hidden="true"/>{row.status || 'Saved'}</span>
          <div className="history-card-actions"><button type="button" onClick={() => void handleView(row.id)}><Eye size={15}/> View</button><button type="button" onClick={() => void handleDownload(row)} disabled={downloadingId !== null}>{downloadingId === row.id ? <Loader2 size={15} className="animate-spin"/> : <Download size={15}/>} Download</button></div>
        </article>)}
      </div>}
    </Motion.section>

    <AnimatePresence>
      {(selectedId !== null) && <Motion.div className="history-detail-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={event => { if (event.target === event.currentTarget) closeDetail(); }}>
        <Motion.section className="history-detail-panel" role="dialog" aria-modal="true" aria-labelledby="history-detail-title" initial={{ x: '3%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '3%', opacity: 0 }} transition={{ duration: .2 }}>
          <header className="history-detail-header"><div><span>MY ASSESSMENTS</span><h2 id="history-detail-title">{modalData?.chapter_name || 'Assessment details'}</h2></div><button type="button" onClick={closeDetail} aria-label="Close assessment details"><X size={18}/></button></header>
          <div className="history-detail-content">
            {modalLoading && <div className="history-detail-loading" role="status"><Loader2 size={20} className="animate-spin"/>Loading saved questions…</div>}
            {!modalLoading && detailError && <div className="history-state history-state-error" role="alert"><AlertTriangle size={20}/><div><h3>Could not open assessment</h3><p>{detailError}</p></div><button type="button" onClick={() => void handleView(selectedId)}><RotateCcw size={15}/> Retry</button></div>}
            {!modalLoading && modalData && <AssessmentView assessmentData={modalData.content} chapterName={modalData.chapter_name} />}
          </div>
        </Motion.section>
      </Motion.div>}
    </AnimatePresence>
  </>;
}
