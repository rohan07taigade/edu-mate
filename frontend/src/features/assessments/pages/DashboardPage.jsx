import React from 'react';
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles, AlertTriangle, ArrowLeft, Plus, Minus, RefreshCw, FileText, CheckCircle2, BookOpen, CircleHelp, Loader2 } from 'lucide-react';
import { BLOOMS_LEVELS } from '../../../shared/constants/blooms';
import FileUpload from '../components/FileUpload';
import AssessmentView from '../components/AssessmentView';

const explanations = {
  remember: 'Recall facts, terms and basic information.',
  understand: 'Explain concepts and interpret information.',
  apply: 'Use knowledge to solve problems.',
  analyze: 'Break information into parts and examine relationships.',
  evaluate: 'Judge ideas using evidence and criteria.',
  create: 'Develop something new using acquired knowledge.',
};

function CountControl({ label, value, onChange, min = 0 }) {
  return <div className="assessment-count-control" aria-label={`${label}: ${value}`}>
    <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(-1)}><Minus size={15}/></button>
    <output aria-live="polite">{value}</output>
    <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(1)}><Plus size={15}/></button>
  </div>;
}

export default function DashboardPage({
  appState, collectionName, handleFilesChange, chapterName, setChapterName,
  bloomsLevels, totalQuestions, adjustLevel, mcqCount, subjectiveCount,
  bloomTotal, countsMatch, adjustQuestionCount, isProcessingFile,
  handleFileUpload, handleGenerate, selectedFiles, setSelectedFiles,
  uploadStatus, chunkingProgress, assessmentData, resetApp, handleRegenerate, error, loadingMessage, saveStatus,
}) {
  const reducedMotion = useReducedMotion();
  const ready = Boolean(chapterName.trim() && collectionName && !isProcessingFile && countsMatch && totalQuestions > 0);
  const allocationValid = bloomTotal === totalQuestions;
  const allocationText = allocationValid
    ? `${bloomTotal} of ${totalQuestions} questions allocated`
    : bloomTotal < totalQuestions
      ? `${totalQuestions - bloomTotal} questions remaining`
      : `${bloomTotal - totalQuestions} questions over allocated`;

  return <AnimatePresence mode="wait">
    {appState === 'SETUP' && <Motion.div key="setup" className="assessment-page" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
      <header className="assessment-intro">
        <span className="assessment-eyebrow"><Sparkles size={15}/> ASSESSMENT BUILDER</span>
        <h2>Create New Assessment</h2>
        <p>Build a balanced assessment from your learning materials using AI-powered question generation.</p>
      </header>

      <div className="assessment-layout">
        <div className="assessment-form-column">
          <section className="assessment-section">
            <div className="assessment-section-heading"><span className="assessment-step">01</span><div><h3>Learning material</h3><p>Upload the PDFs you want to use as source material.</p></div></div>
            <FileUpload onFileUpload={handleFileUpload} onFilesChange={handleFilesChange} files={selectedFiles} setFiles={setSelectedFiles} isProcessing={isProcessingFile} uploadStatus={uploadStatus} progress={chunkingProgress}/>
            {error && appState === 'SETUP' && <p className="assessment-upload-error" role="alert">{error}</p>}
          </section>

          <section className="assessment-section">
            <div className="assessment-section-heading"><span className="assessment-step">02</span><div><h3>Topic / Chapter / Module</h3><p>Identify the subject matter for which the assessment is being generated.</p></div></div>
            <label className="sr-only" htmlFor="assessment-topic">Topic / Chapter / Module</label>
            <input id="assessment-topic" type="text" value={chapterName} onChange={event => setChapterName(event.target.value)} placeholder="e.g., Unit 3 – Asynchronous JavaScript" className="glass-input"/>
          </section>

          <section className="assessment-section">
            <div className="assessment-section-heading"><span className="assessment-step">03</span><div><h3>Question configuration</h3><p>Choose the number of questions in each format.</p></div></div>
            <div className="assessment-question-grid">
              <article className="assessment-question-card"><div><h4>MCQs</h4><p>Questions with answer options</p></div><CountControl label="MCQ count" value={mcqCount} onChange={delta => adjustQuestionCount('mcq', delta)}/></article>
              <article className="assessment-question-card"><div><h4>Subjective Questions</h4><p>Descriptive questions with model answers</p></div><CountControl label="Subjective question count" value={subjectiveCount} onChange={delta => adjustQuestionCount('subjective', delta)}/></article>
            </div>
            <div className="assessment-total-line"><span>Total questions</span><strong>{totalQuestions}</strong></div>
          </section>

          <section className="assessment-section assessment-blooms-section">
            <div className="assessment-section-heading"><span className="assessment-step">04</span><div><h3>Bloom’s Taxonomy distribution</h3><p>Allocate every question across the six learning levels.</p></div></div>
            <div className={`assessment-allocation ${allocationValid ? 'is-valid' : bloomTotal > totalQuestions ? 'is-over' : 'is-under'}`} role="status" aria-live="polite">
              {allocationValid ? <CheckCircle2 size={17}/> : <AlertTriangle size={17}/>}<strong>{allocationText}</strong><span>Bloom’s total: {bloomTotal}</span>
            </div>
            <div className="assessment-bloom-list">
              {BLOOMS_LEVELS.map(level => <div className="assessment-bloom-row" key={level.key}>
                <div className="assessment-bloom-copy"><h4>{level.label}</h4><p>{explanations[level.key]}</p></div>
                <CountControl label={`${level.label} questions`} value={bloomsLevels[level.key]} onChange={delta => adjustLevel(level.key, delta)}/>
              </div>)}
            </div>
          </section>

          <button type="button" onClick={handleGenerate} disabled={!ready} className="assessment-generate-button">
            {isProcessingFile ? <Loader2 size={19} className="animate-spin"/> : <Sparkles size={19}/>}
            {isProcessingFile ? 'Waiting for file processing…' : !collectionName ? 'Upload and process PDFs to continue' : !chapterName.trim() ? 'Add a topic to continue' : !countsMatch ? 'Match Bloom’s allocation to the question total' : 'Generate Assessment'}
          </button>
        </div>

        <aside className="assessment-blueprint" aria-label="Live assessment blueprint">
          <div className="assessment-blueprint-heading"><span><FileText size={17}/></span><div><p>LIVE BLUEPRINT</p><h3>Your assessment</h3></div></div>
          <div className="assessment-blueprint-topic"><span>TOPIC</span><strong>{chapterName.trim() || 'Add a topic or chapter'}</strong></div>
          <div className="assessment-blueprint-total"><span>Total questions</span><strong>{totalQuestions}</strong></div>
          <div className="assessment-blueprint-stat-grid"><div><span>MCQs</span><strong>{mcqCount}</strong></div><div><span>Subjective</span><strong>{subjectiveCount}</strong></div></div>
          <div className="assessment-blueprint-levels"><h4>Bloom’s distribution</h4>{BLOOMS_LEVELS.map(level => <div key={level.key}><span>{level.label}</span><strong>{bloomsLevels[level.key]}</strong></div>)}</div>
          <p className="assessment-blueprint-files">{collectionName ? `${selectedFiles.length} PDF${selectedFiles.length === 1 ? '' : 's'} processed and ready` : `${selectedFiles.length} PDF${selectedFiles.length === 1 ? '' : 's'} selected`}</p>
        </aside>
      </div>
    </Motion.div>}

    {appState === 'GENERATING' && <Motion.div key="generating" className="assessment-progress" initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .28 }}>
      <div className="assessment-progress-art" aria-hidden="true"><span className="assessment-progress-ring assessment-progress-ring-one"/><span className="assessment-progress-ring assessment-progress-ring-two"/><span className="assessment-progress-core"><BookOpen size={30}/></span><Sparkles className="assessment-progress-spark" size={19}/></div>
      <span className="assessment-eyebrow"><CircleHelp size={14}/> AI ASSESSMENT BUILDER</span><h2>Generating Your Assessment</h2><p>EduMate is transforming your learning material into an assessment.</p><p className="assessment-progress-status" role="status" aria-live="polite">{loadingMessage || 'Preparing your questions from the selected learning material…'}</p>
    </Motion.div>}
    {appState === 'RESULTS' && assessmentData && <Motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full">
      <div className="assessment-result-actions"><button type="button" onClick={resetApp}><ArrowLeft size={16}/> New Assessment</button><button type="button" onClick={handleRegenerate}><RefreshCw size={16}/> Regenerate Questions</button></div><AssessmentView assessmentData={assessmentData} chapterName={chapterName} saveStatus={saveStatus}/>
    </Motion.div>}
    {appState === 'ERROR' && <Motion.div key="error" className="assessment-error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1 }}><div className="assessment-error-icon"><AlertTriangle size={28}/></div><h2>Something went wrong</h2><p>{error || 'An unexpected error occurred.'}</p><button type="button" className="btn-primary" onClick={resetApp}>Try Again</button></Motion.div>}
  </AnimatePresence>;
}
