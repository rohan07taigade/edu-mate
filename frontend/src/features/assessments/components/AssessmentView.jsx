import React, { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Check, FileText, Key, ChevronDown, ChevronUp, Brain, Download } from 'lucide-react';
import clsx from 'clsx';
import { downloadQuestionDocx, downloadAnswerKeyDocx } from '../libs/exportDocx';

// ─── Bloom's badge styles (website only — dark glass theme) ──────────────────
const BLOOMS_BADGE_STYLES = {
    remember: { label: 'Remember', classes: 'bg-blue-500/10 text-blue-300 border-blue-500/20' },
    understand: { label: 'Understand', classes: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20' },
    apply: { label: 'Apply', classes: 'bg-green-500/10 text-green-300 border-green-500/20' },
    analyze: { label: 'Analyze', classes: 'bg-purple-500/10 text-purple-300 border-purple-500/20' },
    evaluate: { label: 'Evaluate', classes: 'bg-orange-500/10 text-orange-300 border-orange-500/20' },
    create: { label: 'Create', classes: 'bg-pink-500/10 text-pink-300 border-pink-500/20' },
};
const questionNumber = (value, fallback) => typeof value === 'string' || typeof value === 'number' ? value : fallback;

// ─── Component ────────────────────────────────────────────────────────────────
const AssessmentView = ({ assessmentData, chapterName = '', saveStatus = 'idle' }) => {
    const [viewMode, setViewMode] = useState('question');
    const [expandedExplanations, setExpandedExplanations] = useState({});
    const [downloading, setDownloading] = useState(false);
    const [downloadMessage, setDownloadMessage] = useState('');

    const rawMcqs = assessmentData?.mcqs;
    const rawSubjective = assessmentData?.subjective_questions;
    const validShape = assessmentData && (Array.isArray(rawMcqs) || Array.isArray(rawSubjective));
    const mcqs = Array.isArray(rawMcqs) ? rawMcqs.filter(item => item && typeof item === 'object') : [];
    const subjectiveQuestions = Array.isArray(rawSubjective) ? rawSubjective.filter(item => item && typeof item === 'object') : [];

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
            <div className="assessment-empty-state" role="status">
                <h3>No questions were returned</h3><p>The assessment contains no multiple-choice or subjective questions.</p>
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
        setDownloadMessage('');
        try { await fn(mcqs, subjectiveQuestions); setDownloadMessage('Download prepared.'); }
        catch (error) { setDownloadMessage(error?.message || 'The document could not be created. Please try again.'); }
        finally { setDownloading(false); }
    };

    if (!validShape) return <div className="assessment-empty-state" role="alert"><h3>Assessment results could not be displayed</h3><p>The generation response did not contain the expected question lists. Your setup is still available; try generating again.</p></div>;

    return (
        <div className="w-full pb-20">

            <section className="assessment-results-overview" aria-label="Assessment overview">
                <div><span>ASSESSMENT TOPIC</span><h2>{chapterName || 'Generated Assessment'}</h2></div>
                <strong className="results-total">{mcqs.length + subjectiveQuestions.length}<small> questions</small></strong>
                <div className="results-overview-counts"><span>MCQs <b>{mcqs.length}</b></span><span>Subjective <b>{subjectiveQuestions.length}</b></span></div>
                {(mcqs.length + subjectiveQuestions.length) > 0 && <div className="results-bloom-summary"><span>Bloom’s levels</span>{Object.entries([...mcqs, ...subjectiveQuestions].reduce((counts, item) => { const level = typeof item.bloom_level === 'string' ? item.bloom_level.trim() : ''; if (level) counts[level] = (counts[level] || 0) + 1; return counts; }, {})).map(([level, count]) => <span key={level}>{level} <b>{count}</b></span>)}</div>}
            </section>
            {saveStatus !== 'idle' && <p className={`assessment-save-feedback save-${saveStatus}`} role="status" aria-live="polite">{saveStatus === 'saving' ? 'Saving this assessment to My Assessments…' : saveStatus === 'saved' ? 'Assessment saved to My Assessments.' : 'Assessment was generated, but could not be saved to My Assessments.'}</p>}
            {downloadMessage && <p className="assessment-download-feedback" role="status" aria-live="polite">{downloadMessage}</p>}

            {/* ── Sticky header ── */}
            <div className="assessment-results-toolbar">
                <div className="assessment-results-primary">
                    <h2>
                        Assessment Result
                    </h2>

                    {mcqs.length > 0 && subjectiveQuestions.length > 0 && (
                        <div className="assessment-results-tabs" role="group" aria-label="Question type">
                            <button
                                onClick={() => setActiveQuestionType('mcq')}
                                aria-pressed={activeQuestionType === 'mcq'}
                                className={clsx(
                                    'assessment-results-tab', activeQuestionType === 'mcq' && 'is-active'
                                )}
                            >
                                MCQs ({mcqs.length})
                            </button>

                            <button
                                onClick={() => setActiveQuestionType('subjective')}
                                aria-pressed={activeQuestionType === 'subjective'}
                                className={clsx(
                                    'assessment-results-tab', activeQuestionType === 'subjective' && 'is-active'
                                )}
                            >
                                Subjective ({subjectiveQuestions.length})
                            </button>
                        </div>
                    )}
                </div>

                <div className="assessment-results-actions">
                    <div className="assessment-results-tabs assessment-results-view-tabs" role="group" aria-label="Assessment document view">
                        <button
                            onClick={() => setViewMode('question')}
                            aria-pressed={viewMode === 'question'}
                            className={clsx(
                                'assessment-results-tab', viewMode === 'question' && 'is-active'
                            )}
                        >
                            <FileText size={15} />
                            <span>Question Paper</span>
                        </button>

                        <button
                            onClick={() => setViewMode('answer')}
                            aria-pressed={viewMode === 'answer'}
                            className={clsx(
                                'assessment-results-tab', viewMode === 'answer' && 'is-answer-active'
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
                            className="assessment-results-download"
                        >
                            <Download size={15} />
                            {downloading ? 'Generating…' : 'Download Question Paper (.docx)'}
                        </button>
                    ) : (
                        <button
                            onClick={() => handleDownload(downloadAnswerKeyDocx)}
                            disabled={downloading}
                            className="assessment-results-download is-answer-download"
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
                                    Question {questionNumber(mcq.question_no, index + 1)}
                                </span>
                                {/* Bloom's badge — website only, never in Word docs */}
                                {typeof mcq.bloom_level === 'string' && mcq.bloom_level && (() => {
                                    const key = typeof mcq.bloom_level === 'string' ? mcq.bloom_level.toLowerCase() : '';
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
                                    Correct: {typeof mcq.correct_answer === 'string' ? mcq.correct_answer : 'Not provided'}
                                </span>
                            )}
                        </div>

                        <h3 className="text-base font-medium text-white/90 mb-5 leading-relaxed">
                            {typeof mcq.question === 'string' && mcq.question ? mcq.question : 'Question text is unavailable.'}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {(Array.isArray(mcq.answer_options) ? mcq.answer_options : []).map((rawOption, optIndex) => {
                                const option = String(rawOption ?? '');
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
                        {viewMode === 'answer' && ((typeof mcq.explaination === 'string' && mcq.explaination) || (typeof mcq.explanation === 'string' && mcq.explanation)) && (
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
                                        {typeof mcq.explaination === 'string' && mcq.explaination ? mcq.explaination : mcq.explanation}
                                    </div>
                                </Motion.div>
                            </div>
                        )}
                    </Motion.div>
                ))}
                {activeQuestionType === 'subjective' && subjectiveQuestions.map((item, index) => {
                    const explanationKey = `subjective-${index}`;
                    const bloomKey = typeof item.bloom_level === 'string' ? item.bloom_level.toLowerCase() : '';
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
                                        Question {questionNumber(item.question_no, index + 1)}
                                    </span>

                                    {typeof item.bloom_level === 'string' && item.bloom_level && (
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
                                {typeof item.question === 'string' && item.question ? item.question : 'Question text is unavailable.'}
                            </h3>

                            {viewMode === 'answer' && (
                                <div className="mt-5 pt-4 border-t border-white/[0.08]">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                                        Model Answer
                                    </p>
                                    <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">
                                        {typeof item.model_answer === 'string' && item.model_answer ? item.model_answer : 'No model answer was provided.'}
                                    </p>

                                    {typeof item.explanation === 'string' && item.explanation && (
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
