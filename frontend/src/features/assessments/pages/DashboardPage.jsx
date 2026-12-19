import React from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  Loader2, Sparkles, AlertTriangle, ArrowLeft, Plus, Minus, RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';
import { BLOOMS_LEVELS } from '../../../shared/constants/blooms';
import FileUpload from '../components/FileUpload';
import AssessmentView from '../components/AssessmentView';

export default function DashboardPage({
  appState, collectionName, handleFilesChange, chapterName, setChapterName,
  bloomsLevels, totalQuestions, adjustLevel,
  mcqCount, subjectiveCount, bloomTotal, countsMatch, adjustQuestionCount,
  isProcessingFile, handleFileUpload, handleGenerate,
  assessmentData, resetApp, handleRegenerate, error, loadingMessage,
}) {
  const { user } = useAuth();
  const displayName = user?.name ? `Prof. ${user.name}` : 'Professor';
  return (
    <AnimatePresence mode="wait">

      {/* SETUP */}
      {appState === 'SETUP' && (
        <Motion.div
          key="setup"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="mb-8">
            <p className="text-white/40 text-sm font-medium mb-1">Dashboard</p>
            <h1 className="text-3xl font-bold text-white">
              Welcome back, <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">{displayName}</span>
            </h1>
          </div>

          {/* Create New Assessment card */}
          <div className="glass p-7">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-white">Create New Assessment</h2>
            </div>

            {/* Step 1 — Upload */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
                Step 1 · Upload Material
              </label>
              <FileUpload
                onFileUpload={handleFileUpload}
                onFilesChange={handleFilesChange}
              />
              {isProcessingFile && (
                <p className="text-xs text-violet-400 mt-2 animate-pulse flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Analyzing document structure…
                </p>
              )}
              {collectionName && !isProcessingFile && (
                <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Document ready for AI generation
                </p>
              )}
            </div>

            {/* Step 2 — Question Types */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
                Step 2 · Question Types
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  {
                    key: 'mcq',
                    label: 'Multiple Choice Questions',
                    description: 'Questions with answer options',
                    count: mcqCount,
                  },
                  {
                    key: 'subjective',
                    label: 'Subjective Questions',
                    description: 'Descriptive questions with model answers',
                    count: subjectiveCount,
                  },
                ].map(type => (
                  <div
                    key={type.key}
                    className="glass-inner rounded-xl border border-violet-500/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-white/85">
                          {type.label}
                        </p>
                        <p className="text-xs text-white/40 mt-1">
                          {type.description}
                        </p>
                      </div>

                      <div className="inline-flex items-stretch rounded-lg overflow-hidden border border-violet-500/30">
                        <button
                          type="button"
                          onClick={() => adjustQuestionCount(type.key, -1)}
                          className="px-2.5 flex items-center justify-center bg-violet-500/20 hover:bg-violet-500/45 text-white/70 hover:text-white transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>

                        <span className="min-w-[38px] px-3 py-2 flex items-center justify-center bg-violet-500/35 text-sm font-bold text-white">
                          {type.count}
                        </span>

                        <button
                          type="button"
                          onClick={() => adjustQuestionCount(type.key, 1)}
                          className="px-2.5 flex items-center justify-center bg-violet-500/20 hover:bg-violet-500/45 text-white/70 hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="text-white/45">
                  Requested questions:
                  <span className="ml-1 font-bold text-white">{totalQuestions}</span>
                </span>

                <span className="text-white/45">
                  Bloom's total:
                  <span className="ml-1 font-bold text-white">{bloomTotal}</span>
                </span>

                <span
                  className={
                    countsMatch
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }
                >
                  {countsMatch
                    ? '✓ Counts match — ready to generate'
                    : '⚠ Question-type total must match Bloom’s total'}
                </span>
              </div>
            </div>

            {/* Step 3 — Bloom's */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
                Step 3 · Bloom's Taxonomy Factors
              </label>

              {/* Total questions box — compact */}
              <div className="mb-4 flex items-center gap-2">
                <span className="text-xs text-white/40">Bloom's Total:</span>
                <div className="glass-inner px-3 py-1 rounded-lg flex items-center justify-center min-w-[40px]">
                  <span className="text-white font-bold text-base">{bloomTotal}</span>
                </div>
              </div>

              {/* Bloom's pills — seamless single unit */}
              <div className="flex flex-wrap gap-2">
                {BLOOMS_LEVELS.map(level => (
                  <div
                    key={level.key}
                    className="inline-flex items-stretch rounded-lg overflow-hidden border border-violet-500/30 shadow-md"
                  >
                    {/* Label */}
                    <span className="text-white/80 font-semibold text-sm px-3 flex items-center whitespace-nowrap select-none bg-violet-600/20">
                      {level.label}
                    </span>

                    {/* Minus */}
                    <button
                      type="button"
                      onClick={() => adjustLevel(level.key, -1)}
                      className="px-2.5 flex items-center justify-center bg-violet-500/25 hover:bg-violet-500/50 text-white/70 hover:text-white transition-colors border-l border-violet-500/30"
                    >
                      <Minus className="w-3 h-3" />
                    </button>

                    {/* Counter */}
                    <span className="text-white font-bold text-sm px-3 py-2 flex items-center justify-center bg-violet-500/35 min-w-[34px] select-none">
                      {bloomsLevels[level.key]}
                    </span>

                    {/* Plus */}
                    <button
                      type="button"
                      onClick={() => adjustLevel(level.key, 1)}
                      className="px-2.5 flex items-center justify-center bg-violet-500/25 hover:bg-violet-500/50 text-white/70 hover:text-white transition-colors border-l border-violet-500/30"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3 — Chapter name */}
            <div className="mb-7">
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-3">
                Step 3 · Chapter / Module Name
              </label>
              <input
                type="text"
                value={chapterName}
                onChange={e => setChapterName(e.target.value)}
                placeholder="E.g., Asynchronous Node.js"
                className="glass-input"
              />
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={!chapterName.trim() || !collectionName || isProcessingFile || !countsMatch}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600
                         hover:from-violet-500 hover:to-indigo-500
                         text-white font-semibold text-base
                         flex items-center justify-center gap-2
                         shadow-xl shadow-violet-900/40
                         transition-all duration-200
                         disabled:opacity-40 disabled:cursor-not-allowed
                         active:scale-[0.99]"
            >
              <Sparkles className="w-5 h-5" />
              {isProcessingFile
                ? 'Waiting for file processing…'
                : !collectionName
                  ? 'Upload a file to start'
                  : !countsMatch
                    ? 'Match question counts with Bloom totals'
                    : 'Generate AI Assessment'}
            </button>
          </div>
        </Motion.div>
      )}

      {/* GENERATING */}
      {appState === 'GENERATING' && (
        <Motion.div
          key="generating"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-col items-center justify-center min-h-[60vh] text-center"
        >
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 rounded-full border-t-2 border-violet-500 animate-spin" />
            <div className="absolute inset-3 rounded-full border-t-2 border-indigo-400 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-violet-400 animate-pulse" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Generating Assessment</h3>
          <p className="text-white/40 animate-pulse">{loadingMessage}</p>
        </Motion.div>
      )}

      {/* RESULTS */}
      {appState === 'RESULTS' && assessmentData && (
        <Motion.div
          key="results"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full"
        >
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <button
              onClick={resetApp}
              className="flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> New Assessment
            </button>

            <button
              onClick={handleRegenerate}
              className="flex items-center gap-2 px-4 py-2 rounded-xl
                         bg-gradient-to-r from-violet-600/80 to-indigo-600/80
                         hover:from-violet-500 hover:to-indigo-500
                         text-white text-sm font-semibold
                         shadow-lg shadow-violet-900/30
                         transition-all duration-200 active:scale-95"
            >
              <RefreshCw className="w-4 h-4" /> Regenerate Questions
            </button>
          </div>
          <AssessmentView assessmentData={assessmentData} />
        </Motion.div>
      )}

      {/* ERROR */}
      {appState === 'ERROR' && (
        <Motion.div
          key="error"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center min-h-[60vh]"
        >
          <div className="glass p-10 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Something went wrong</h3>
            <p className="text-white/40 mb-7 text-sm">{error || 'An unexpected error occurred.'}</p>
            <button onClick={resetApp} className="btn-primary w-full py-3">
              Try Again
            </button>
          </div>
        </Motion.div>
      )}

    </AnimatePresence>
  );
}
