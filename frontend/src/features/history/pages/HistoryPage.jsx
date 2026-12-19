import React from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  Loader2, AlertTriangle, History, FileText, Calendar, Hash, Eye, Download, X,
} from 'lucide-react';
import { fetchAssessmentHistory, fetchAssessmentDetail } from '../api/historyApi';
import AssessmentView from '../../assessments/components/AssessmentView';
import { downloadQuestionDocx } from '../../assessments/lib/exportDocx';

export default function HistoryPage({ token }) {
  const [history, setHistory] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  // Modal state
  const [modalData, setModalData] = React.useState(null);  // { id, chapter_name, content }
  const [modalLoading, setModalLoading] = React.useState(false);
  const [downloadingId, setDownloadingId] = React.useState(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchAssessmentHistory(token);
        if (!cancelled) setHistory(data);
      } catch {
        if (!cancelled) setError('Failed to load history.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  const handleView = async (id) => {
    setModalLoading(true);
    setModalData(null);
    try {
      const detail = await fetchAssessmentDetail(token, id);
      setModalData(detail);
    } catch {
      setError('Could not load assessment.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleDownload = async (id) => {
    setDownloadingId(id);
    try {
      const detail = await fetchAssessmentDetail(token, id);
      if (detail?.content) {
        await downloadQuestionDocx(
          detail.content.mcqs || [],
          detail.content.subjective_questions || []
        );
      }
    } catch (e) {
      console.error('Download failed', e);
    } finally {
      setDownloadingId(null);
    }
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch { return iso; }
  };

  return (
    <>
      <Motion.div
        key="history"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-8">
          <p className="text-white/40 text-sm font-medium mb-1">History</p>
          <h1 className="text-3xl font-bold text-white">Recent Assessments</h1>
        </div>

        {/* Loading */}
        {loading && (
          <div className="glass p-12 flex items-center justify-center gap-3 text-white/40">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Loading your assessment history…</span>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="glass p-8 flex items-center gap-3 text-red-400">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && history.length === 0 && (
          <div className="glass p-12 flex flex-col items-center justify-center text-center min-h-[260px]">
            <History className="w-12 h-12 text-white/10 mb-4" />
            <p className="text-white/30 text-sm">No assessments yet. Generate your first one!</p>
          </div>
        )}

        {/* Table */}
        {!loading && !error && history.length > 0 && (
          <div className="glass overflow-hidden">
            <div className="history-table-scroll">
            <table className="w-full text-sm min-w-[680px]">
              <thead>
                <tr className="border-b border-white/[0.08]">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-white/30 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Assessment Name</span>
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-white/30 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Date</span>
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-white/30 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><Hash className="w-3.5 h-3.5" /> Questions</span>
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-white/30 uppercase tracking-widest">Status</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-white/30 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-white/80">{row.chapter_name}</td>
                    <td className="px-6 py-4 text-white/40">{formatDate(row.created_at)}</td>
                    <td className="px-6 py-4 text-white/40">{row.questions}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleView(row.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/40 text-violet-300 text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <button
                          onClick={() => handleDownload(row.id)}
                          disabled={downloadingId === row.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                          {downloadingId === row.id
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <Download className="w-3.5 h-3.5" />}
                          Download
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </Motion.div>

      {/* ─── View Modal (slide-over) ────────────────────────────────────────────── */}
      <AnimatePresence>
        {(modalLoading || modalData) && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
            onClick={(e) => { if (e.target === e.currentTarget) { setModalData(null); } }}
          >
            <Motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative w-full max-w-3xl h-full bg-[#0d0d0f] border-l border-white/[0.08] overflow-y-auto"
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-black/80 backdrop-blur-xl border-b border-white/[0.08]">
                <div>
                  <p className="text-white/40 text-xs font-medium">Viewing Assessment</p>
                  <h2 className="text-white font-semibold">{modalData?.chapter_name || '…'}</h2>
                </div>
                <button
                  onClick={() => setModalData(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {modalLoading && (
                  <div className="flex items-center justify-center gap-3 text-white/40 min-h-[300px]">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Loading assessment…</span>
                  </div>
                )}
                {modalData && (
                  <AssessmentView assessmentData={modalData.content} />
                )}
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
