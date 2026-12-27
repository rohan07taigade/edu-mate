import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useAssessmentGenerator } from '../features/assessments/hooks/useAssessmentGenerator';
import BloomsGuidePage from '../pages/BloomsGuidePage';
import HelpPage from '../pages/HelpPage';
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
  const { getToken } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('edu_sidebar_collapsed') === 'true');
  const activeNav = ({ '/': 'dashboard', '/create-assessment': 'create', '/history': 'history', '/bank': 'bank', '/templates': 'templates', '/resources/blooms-taxonomy': 'blooms', '/help': 'help', '/settings': 'settings' })[location.pathname] || 'dashboard';
  const pageTitles = { dashboard: 'Dashboard', create: 'Create New Assessment', history: 'My Assessments', bank: 'Question Bank', templates: 'Templates', blooms: "Bloom's Taxonomy Guide", help: 'Help & Support', settings: 'Profile & Settings' };

  useEffect(() => {
    localStorage.setItem('edu_sidebar_collapsed', String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  useLayoutEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname, location.key]);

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

  const goDashboard = () => navigate('/');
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
        onReset={goDashboard}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(value => !value)}
      />

      {/* ── Main content ── */}
      <main ref={mainRef} className={`app-shell-main flex-1 min-h-screen overflow-y-auto${sidebarCollapsed ? ' sidebar-is-collapsed' : ''}`} style={{ '--sidebar-width': `${sidebarCollapsed ? 76 : 250}px`, marginLeft: sidebarCollapsed ? 76 : 250 }}>

        {/* Ambient glow blobs */}
        <div className="app-shell-ambient fixed top-0 right-0 h-screen pointer-events-none overflow-hidden -z-0">
          <div className="absolute top-[-20%] right-[10%] w-[500px] h-[500px] rounded-full glow-primary blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[5%] w-[400px] h-[400px] rounded-full glow-secondary blur-[100px]" />
        </div>

        <header className="app-header">
          <h1>{pageTitles[activeNav]}</h1>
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
            {activeNav === 'blooms' && <BloomsGuidePage key="blooms-page" />}
            {activeNav === 'help' && <HelpPage key="help-page" />}

          </AnimatePresence>
        </div>
      </main>

    </div>
  );
}
