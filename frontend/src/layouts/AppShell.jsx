import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../app/theme/useTheme';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useAssessmentGenerator } from '../features/assessments/hooks/useAssessmentGenerator';
import BloomsGuideModal from '../features/assessments/components/BloomsGuideModal';
import DashboardPage from '../features/assessments/pages/DashboardPage';
import AssessmentErrorBoundary from '../features/assessments/components/AssessmentErrorBoundary';
import HistoryPage from '../features/history/pages/HistoryPage';
import AboutPage from '../pages/AboutPage';
import QuestionBankPage from '../pages/QuestionBankPage';
import TemplatesPage from '../pages/TemplatesPage';
import SettingsPage from '../pages/SettingsPage';
import DashboardHomePage from '../features/assessments/pages/DashboardHomePage';
import Sidebar from './Sidebar';

export default function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const { getToken } = useAuth();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const activeNav = ({ '/': 'dashboard', '/create-assessment': 'create', '/history': 'history', '/bank': 'bank', '/templates': 'templates', '/resources/blooms-taxonomy': 'blooms', '/help': 'help', '/settings': 'settings' })[location.pathname] || 'dashboard';
  const pageTitles = { dashboard: 'Dashboard', create: 'Create New Assessment', history: 'My Assessments', bank: 'Question Bank', templates: 'Templates', blooms: "Bloom's Taxonomy Guide", help: 'Help & Support', settings: 'Settings' };

  const {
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
    setSelectedFiles,
    uploadStatus,
    chunkingJobId,
    chunkingProgress,
    generationJobId,
    generationStatus,
    saveStatus,
    adjustLevel,
    adjustQuestionCount,
    applyAssessmentTemplate,
    handleFilesChange,
    handleFileUpload,
    handleGenerate,
    handleRegenerate,
    resetAssessment,
  } = useAssessmentGenerator();

  useEffect(() => {
    const shouldWarn = isProcessingFile || appState === 'GENERATING' || selectedFiles.length > 0;
    if (!shouldWarn) return undefined;
    const warnBeforeExit = event => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warnBeforeExit);
    return () => window.removeEventListener('beforeunload', warnBeforeExit);
  }, [appState, isProcessingFile, selectedFiles.length]);

  const resetApp = () => {
    resetAssessment();
    navigate('/');
  };

  const handleUseTemplate = template => {
    const applied = applyAssessmentTemplate(template);
    if (!applied) return false;
    navigate('/create-assessment');
    return true;
  };

  return (
    <div className="app-shell min-h-screen w-full bg-[var(--bg-base)] text-[var(--text-primary)] font-sans flex">

      {/* ── Sidebar ── */}
      <Sidebar
        activeNav={activeNav}
        onReset={resetApp}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* ── Main content ── */}
      <main className="app-shell-main ml-[250px] flex-1 min-h-screen overflow-y-auto">

        {/* Ambient glow blobs */}
        <div className="fixed top-0 left-[250px] right-0 h-screen pointer-events-none overflow-hidden -z-0">
          <div className="absolute top-[-20%] right-[10%] w-[500px] h-[500px] rounded-full glow-primary blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[5%] w-[400px] h-[400px] rounded-full glow-secondary blur-[100px]" />
        </div>

        <header className="app-header">
          <h1>{pageTitles[activeNav]}</h1>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="glass h-10 w-10 rounded-xl flex items-center justify-center border border-[var(--border-glass)] hover:scale-[1.02] transition"
            style={{ color: 'var(--text-primary)' }}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </header>

        <div className="relative z-10 px-8 py-8 max-w-5xl mx-auto">
          <AnimatePresence mode="wait">

            {activeNav === 'dashboard' && <DashboardHomePage key="dashboard-home" />}
            {activeNav === 'create' && (
              <AssessmentErrorBoundary key="assessment-render-boundary">
              <DashboardPage
                key="dashboard-page"
                appState={appState}
                collectionName={collectionName}
                handleFilesChange={handleFilesChange}
                chapterName={chapterName}
                setChapterName={setChapterName}
                bloomsLevels={bloomsLevels}
                totalQuestions={totalQuestions}
                adjustLevel={adjustLevel}
                mcqCount={mcqCount}
                subjectiveCount={subjectiveCount}
                bloomTotal={bloomTotal}
                countsMatch={countsMatch}
                adjustQuestionCount={adjustQuestionCount}
                isProcessingFile={isProcessingFile}
                uploadStatus={uploadStatus}
                chunkingJobId={chunkingJobId}
                chunkingProgress={chunkingProgress}
                generationJobId={generationJobId}
                generationStatus={generationStatus}
                saveStatus={saveStatus}
                selectedFiles={selectedFiles}
                setSelectedFiles={setSelectedFiles}
                handleFileUpload={handleFileUpload}
                handleGenerate={handleGenerate}
                assessmentData={assessmentData}
                resetApp={resetApp}
                handleRegenerate={handleRegenerate}
                error={error}
                loadingMessage={loadingMessage}
              />
              </AssessmentErrorBoundary>
            )}

            {activeNav === 'history' && (
              <HistoryPage key="history-page" token={getToken()} />
            )}

            {activeNav === 'bank' && (
              <QuestionBankPage key="bank-page" />
            )}

            {activeNav === 'templates' && (
              <TemplatesPage key="templates-page" onUseTemplate={handleUseTemplate} isWorkflowBusy={isProcessingFile || appState === 'GENERATING'} />
            )}

            {activeNav === 'settings' && (
              <SettingsPage key="settings-page" />
            )}
            {activeNav === 'help' && <section className="glass p-8" key={activeNav}><h2>{pageTitles[activeNav]}</h2><p>This section is under development.</p></section>}

          </AnimatePresence>
        </div>
      </main>

      {/* ── Bloom's Guide Modal ── */}
      {isGuideOpen && (
        <BloomsGuideModal onClose={() => setIsGuideOpen(false)} />
      )}
    </div>
  );
}
