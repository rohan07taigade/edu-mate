import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Check, FileText, Key, ChevronDown, ChevronUp, Brain, Download } from 'lucide-react';
import clsx from 'clsx';
import { downloadQuestionDocx, downloadAnswerKeyDocx } from '../lib/exportDocx';

// ─── Bloom's badge styles (website only — dark glass theme) ──────────────────
const BLOOMS_BADGE_STYLES = {
    remember: { label: 'Remember', classes: 'bg-blue-500/10 text-blue-300 border-blue-500/20' },
    understand: { label: 'Understand', classes: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20' },
    apply: { label: 'Apply', classes: 'bg-green-500/10 text-green-300 border-green-500/20' },
    analyze: { label: 'Analyze', classes: 'bg-purple-500/10 text-purple-300 border-purple-500/20' },
    evaluate: { label: 'Evaluate', classes: 'bg-orange-500/10 text-orange-300 border-orange-500/20' },
    create: { label: 'Create', classes: 'bg-pink-500/10 text-pink-300 border-pink-500/20' },
};

// ─── Component ────────────────────────────────────────────────────────────────
const AssessmentView = ({ assessmentData }) => {
    const [viewMode, setViewMode] = useState('question');
    const [expandedExplanations, setExpandedExplanations] = useState({});
    const [downloading, setDownloading] = useState(false);

    const mcqs = assessmentData?.mcqs || [];
    const subjectiveQuestions = assessmentData?.subjective_questions || [];

    const [activeQuestionType, setActiveQuestionType] = useState(
        mcqs.length > 0 ? 'mcq' : 'subjective',
    );

    useEffect(() => {
        if (mcqs.length === 0 && subjectiveQuestions.length > 0) {
            setActiveQuestionType('subjective');
        }

        if (subjectiveQuestions.length === 0 && mcqs.length > 0) {
            setActiveQuestionType('mcq');
        }
    }, [mcqs.length, subjectiveQuestions.length]);

    if (mcqs.length === 0 && subjectiveQuestions.length === 0) {
        return (
            <div className="text-center p-8 text-gray-500">
                No assessment data available.
            </div>
        );
    }

    const toggleExplanation = (key) => {
        setExpandedExplanations(previous => ({
            ...previous,
            [key]: !previous[key],
        }));
    };

    const handleDownload = async (fn) => {
        setDownloading(true);
        try { await fn(mcqs, subjectiveQuestions); } finally { setDownloading(false); }
    };

    return (
        <div className="w-full pb-20">

            {/* ── Sticky header ── */}
            <div className="sticky top-0 z-20 backdrop-blur-xl bg-black/60 border-b border-white/[0.08] px-3 py-2.5 mb-8 flex justify-between items-center gap-3 rounded-2xl overflow-x-auto">
                <div className="flex items-center gap-3 flex-shrink-0">
                    <h2 className="text-base font-semibold text-white/80 ml-2 hidden sm:block whitespace-nowrap">
                        Assessment Result
                    </h2>

                    {mcqs.length > 0 && subjectiveQuestions.length > 0 && (
                        <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl">
                            <button
                                onClick={() => setActiveQuestionType('mcq')}
                                className={clsx(
                                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                                    activeQuestionType === 'mcq'
                                        ? 'bg-violet-600/80 text-white'
                                        : 'text-white/40 hover:text-white/70'
                                )}
                            >
                                MCQs ({mcqs.length})
                            </button>

                            <button
                                onClick={() => setActiveQuestionType('subjective')}
                                className={clsx(
                                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                                    activeQuestionType === 'subjective'
                                        ? 'bg-violet-600/80 text-white'
                                        : 'text-white/40 hover:text-white/70'
                                )}
                            >
                                Subjective ({subjectiveQuestions.length})
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl">
                        <button
                            onClick={() => setViewMode('question')}
                            className={clsx(
                                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200',
                                viewMode === 'question'
                                    ? 'bg-violet-600/80 text-white shadow-sm'
                                    : 'text-white/40 hover:text-white/70'
                            )}
                        >
                            <FileText size={15} />
                            <span>Question Paper</span>
                        </button>

                        <button
                            onClick={() => setViewMode('answer')}
                            className={clsx(
                                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200',
                                viewMode === 'answer'
                                    ? 'bg-emerald-600/80 text-white shadow-sm'
                                    : 'text-white/40 hover:text-white/70'
                            )}
                        >
                            <Key size={15} />
                            <span>Answer Key</span>
                        </button>
                    </div>

                    {viewMode === 'question' ? (
                        <button
                            onClick={() => handleDownload(downloadQuestionDocx)}
                            disabled={downloading}
                            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-violet-900/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                            <Download size={15} />
                            {downloading ? 'Generating…' : 'Download Question Paper (.docx)'}
                        </button>
                    ) : (
                        <button
                            onClick={() => handleDownload(downloadAnswerKeyDocx)}
                            disabled={downloading}
                            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-900/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                            <Download size={15} />
                            {downloading ? 'Generating…' : 'Download Answer Key (.docx)'}
                        </button>
                    )}
                </div>
            </div>

            {/* ── Questions list ── */}
            <Motion.div layout className="space-y-5">
                {activeQuestionType === 'mcq' && mcqs.map((mcq, index) => (
                    <Motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04 }}
                        className="glass p-6 hover:border-violet-500/30 transition-all duration-300"
                    >
                        {/* Question header */}
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-white/30 uppercase tracking-widest">
                                    Question {mcq.question_no || index + 1}
                                </span>
                                {/* Bloom's badge — website only, never in Word docs */}
                                {mcq.bloom_level && (() => {
                                    const key = mcq.bloom_level.toLowerCase();
                                    const badge = BLOOMS_BADGE_STYLES[key];
                                    return badge ? (
                                        <span className={clsx(
                                            'inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border',
                                            badge.classes
                                        )}>
                                            <Brain className="w-3 h-3" />
                                            {badge.label}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border bg-white/5 text-white/50 border-white/10">
                                            <Brain className="w-3 h-3" />
                                            {mcq.bloom_level}
                                        </span>
                                    );
                                })()}
                            </div>
                            {viewMode === 'answer' && (
                                <span className="text-xs px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md font-mono">
                                    Correct: {mcq.correct_answer}
                                </span>
                            )}
                        </div>

                        <h3 className="text-base font-medium text-white/90 mb-5 leading-relaxed">
                            {mcq.question}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {mcq.answer_options.map((option, optIndex) => {
                                const isAnswerMode = viewMode === 'answer';
                                const isCorrect = isAnswerMode && (
                                    option === mcq.correct_answer ||
                                    option.startsWith(`${mcq.correct_answer})`) ||
                                    option.startsWith(`${mcq.correct_answer}.`)
                                );
                                return (
                                    <div
                                        key={optIndex}
                                        className={clsx(
                                            'p-3 rounded-xl border text-sm transition-all duration-200 flex items-center gap-3',
                                            isCorrect
                                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-medium'
                                                : 'bg-white/[0.03] border-white/[0.08] text-white/60 hover:bg-white/[0.06]'
                                        )}
                                    >
                                        <div className={clsx(
                                            'w-6 h-6 rounded-full flex items-center justify-center text-xs border flex-shrink-0 font-semibold',
                                            isCorrect
                                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                                : 'bg-white/5 border-white/15 text-white/40'
                                        )}>
                                            {String.fromCharCode(65 + optIndex)}
                                        </div>
                                        <span className="flex-1">{option}</span>
                                        {isCorrect && <Check className="ml-auto w-4 h-4 text-emerald-400 flex-shrink-0" />}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Explanation — answer mode only, website only */}
                        {viewMode === 'answer' && mcq.explaination && (
                            <div className="mt-5 pt-4 border-t border-white/[0.08]">
                                <button
                                    onClick={() => toggleExplanation(`mcq-${index}`)}
                                    className="flex items-center text-sm text-violet-400 font-medium hover:text-violet-300 transition-colors focus:outline-none"
                                >
                                    {expandedExplanations[`mcq-${index}`]
                                        ? <><ChevronUp className="w-4 h-4 mr-1" /> Hide Explanation</>
                                        : <><ChevronDown className="w-4 h-4 mr-1" /> Show Explanation</>
                                    }
                                </button>
                                <Motion.div
                                    initial={false}
                                    animate={{ height: expandedExplanations[`mcq-${index}`] ? 'auto' : 0, opacity: expandedExplanations[`mcq-${index}`] ? 1 : 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="overflow-hidden"
                                >
                                    <div className="pt-2 text-sm text-white/50 leading-relaxed bg-violet-500/5 border border-violet-500/10 p-3 rounded-xl mt-2">
                                        <span className="font-semibold text-violet-300">Explanation: </span>
                                        {mcq.explaination}
                                    </div>
                                </Motion.div>
                            </div>
                        )}
                    </Motion.div>
                ))}
                {activeQuestionType === 'subjective' && subjectiveQuestions.map((item, index) => {
                    const explanationKey = `subjective-${index}`;
                    const bloomKey = item.bloom_level?.toLowerCase();
                    const badge = BLOOMS_BADGE_STYLES[bloomKey];

                    return (
                        <Motion.div
                            key={`subjective-${index}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04 }}
                            className="glass p-6 hover:border-violet-500/30 transition-all duration-300"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs font-bold text-white/30 uppercase tracking-widest">
                                        Question {item.question_no || index + 1}
                                    </span>

                                    {item.bloom_level && (
                                        <span className={clsx(
                                            'inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border',
                                            badge
                                                ? badge.classes
                                                : 'bg-white/5 text-white/50 border-white/10'
                                        )}>
                                            <Brain className="w-3 h-3" />
                                            {badge?.label || item.bloom_level}
                                        </span>
                                    )}
                                </div>

                                <span className="text-xs px-2 py-1 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-md">
                                    Subjective
                                </span>
                            </div>

                            <h3 className="text-base font-medium text-white/90 leading-relaxed">
                                {item.question}
                            </h3>

                            {viewMode === 'answer' && (
                                <div className="mt-5 pt-4 border-t border-white/[0.08]">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                                        Model Answer
                                    </p>
                                    <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">
                                        {item.model_answer}
                                    </p>

                                    {item.explanation && (
                                        <div className="mt-4">
                                            <button
                                                onClick={() => toggleExplanation(explanationKey)}
                                                className="flex items-center text-sm text-violet-400 font-medium hover:text-violet-300"
                                            >
                                                {expandedExplanations[explanationKey]
                                                    ? <><ChevronUp className="w-4 h-4 mr-1" /> Hide Explanation</>
                                                    : <><ChevronDown className="w-4 h-4 mr-1" /> Show Explanation</>
                                                }
                                            </button>

                                            {expandedExplanations[explanationKey] && (
                                                <div className="mt-2 p-3 rounded-xl text-sm text-white/50 leading-relaxed bg-violet-500/5 border border-violet-500/10">
                                                    <span className="font-semibold text-violet-300">Explanation: </span>
                                                    {item.explanation}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </Motion.div>
                    );
                })}
            </Motion.div>
        </div>
    );
};

export default AssessmentView;
