import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../app/theme/useTheme';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useAssessmentGenerator } from '../features/assessments/hooks/useAssessmentGenerator';
import BloomsGuideModal from '../features/assessments/components/BloomsGuideModal';
import DashboardPage from '../features/assessments/pages/DashboardPage';
import HistoryPage from '../features/history/pages/HistoryPage';
import AboutPage from '../pages/AboutPage';
import QuestionBankPage from '../pages/QuestionBankPage';
import SettingsPage from '../pages/SettingsPage';
import Sidebar from './Sidebar';

export default function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const { getToken } = useAuth();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const activeNav = ({ '/': 'dashboard', '/history': 'history', '/bank': 'bank', '/settings': 'settings', '/about': 'about' })[location.pathname] || 'dashboard';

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
    adjustLevel,
    adjustQuestionCount,
    handleFilesChange,
    handleFileUpload,
    handleGenerate,
    handleRegenerate,
    resetAssessment,
  } = useAssessmentGenerator();

  const resetApp = () => {
    resetAssessment();
    navigate('/');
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

        {/* Theme toggle */}
        <div className="fixed top-5 right-6 z-40">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="glass h-10 w-10 rounded-full flex items-center justify-center border border-[var(--border-glass)] hover:scale-[1.02] transition"
            style={{ color: 'var(--text-primary)' }}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>

        <div className="relative z-10 px-8 py-8 max-w-5xl mx-auto">
          <AnimatePresence mode="wait">

            {activeNav === 'dashboard' && (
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
                handleFileUpload={handleFileUpload}
                handleGenerate={handleGenerate}
                assessmentData={assessmentData}
                resetApp={resetApp}
                handleRegenerate={handleRegenerate}
                error={error}
                loadingMessage={loadingMessage}
              />
            )}

            {activeNav === 'history' && (
              <HistoryPage key="history-page" token={getToken()} />
            )}

            {activeNav === 'bank' && (
              <QuestionBankPage key="bank-page" />
            )}

            {activeNav === 'settings' && (
              <SettingsPage key="settings-page" />
            )}

            {activeNav === 'about' && (
              <AboutPage key="about-page" />
            )}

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
