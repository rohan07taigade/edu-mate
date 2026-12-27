import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { AlertTriangle, BookOpenCheck, Check, ChevronLeft, ChevronRight, CircleHelp, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { fetchQuestionBank } from '../features/question-bank/api/questionBankApi';

const BLOOM_LEVELS = ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'];
const PAGE_SIZE = 20;

function errorText(error) {
  const status = error?.response?.status;
  if (status === 401 || status === 403) return 'Your session may have expired. Sign in again to open the Question Bank.';
  const detail = error?.response?.data?.detail;
  return typeof detail === 'string' && detail ? detail : 'Questions could not be loaded. Check your connection and try again.';
}

function QuestionSkeletons() {
  return <div className="question-bank-list" aria-label="Loading questions" aria-busy="true">{[0, 1, 2].map(item => <div className="question-bank-skeleton" key={item}><i/><i/><i/><b/></div>)}</div>;
}

function optionEntries(options) {
  if (Array.isArray(options)) return options.map((option, index) => {
    if (option && typeof option === 'object') {
      const keys = Object.keys(option);
      if (keys.length === 1 && !['label', 'text', 'option', 'value'].some(key => key in option)) return [keys[0], String(option[keys[0]] ?? '')];
      return [String(option.label ?? String.fromCharCode(65 + index)), String(option.text ?? option.option ?? option.value ?? '')];
    }
    return [String.fromCharCode(65 + index), String(option ?? '')];
  });
  if (options && typeof options === 'object') return Object.entries(options).map(([key, value]) => [key, typeof value === 'string' ? value : String(value?.text ?? value?.value ?? '')]);
  return [];
}

function answerMatches(entry, correctAnswer) {
  const correct = String(correctAnswer ?? '').trim().toLowerCase();
  return correct !== '' && (entry[0].trim().toLowerCase() === correct || entry[1].trim().toLowerCase() === correct);
}

function QuestionCard({ item, onOpenSource }) {
  const options = optionEntries(item.answer_options);
  const hasDetails = options.length > 0 || item.correct_answer || item.model_answer || item.explanation;
  return <article className="question-bank-card">
    <div className="question-bank-card-heading">
      <span className={`question-bank-type ${item.question_type === 'mcq' ? 'is-mcq' : 'is-subjective'}`}>{item.question_type === 'mcq' ? 'MCQ' : 'Subjective'}</span>
      {item.bloom_level && <span className="question-bank-bloom">{String(item.bloom_level).replace(/^./, letter => letter.toUpperCase())}</span>}
      <span className="question-bank-number">Question {item.question_no ?? '—'}</span>
    </div>
    <h3>{item.question}</h3>
    <div className="question-bank-source"><span>Source</span><button type="button" onClick={() => onOpenSource(item.assessment_id)}>{item.topic}</button></div>
    {hasDetails && <details className="question-bank-details">
      <summary><CircleHelp size={15}/> View answer details</summary>
      {options.length > 0 && <ul className="question-bank-options">{options.map(([label, value], index) => {
        const correct = answerMatches([label, value], item.correct_answer);
        return <li key={`${label}-${index}`} className={correct ? 'is-correct' : ''}><span>{label}</span><p>{value}</p>{correct && <Check size={16} aria-label="Correct answer"/>}</li>;
      })}</ul>}
      {item.question_type === 'mcq' && item.correct_answer && options.length === 0 && <p className="question-bank-answer"><strong>Correct answer</strong>{String(item.correct_answer)}</p>}
      {item.question_type === 'mcq' && item.correct_answer && options.length > 0 && !options.some(option => answerMatches(option, item.correct_answer)) && <p className="question-bank-answer"><strong>Correct answer</strong>{String(item.correct_answer)}</p>}
      {item.model_answer && <div className="question-bank-answer"><strong>Model answer</strong><p>{item.model_answer}</p></div>}
      {item.explanation && <div className="question-bank-answer"><strong>Explanation</strong><p>{item.explanation}</p></div>}
    </details>}
  </article>;
}

export default function QuestionBankPage() {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [questionType, setQuestionType] = useState('all');
  const [bloomLevel, setBloomLevel] = useState('all');
  const [assessmentId, setAssessmentId] = useState('all');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [response, setResponse] = useState({ key: '', data: null, error: '' });
  const token = getToken();
  const requestKey = JSON.stringify([token, page, search, questionType, bloomLevel, assessmentId, reloadKey]);
  const loading = response.key !== requestKey;
  const error = loading ? '' : response.error;
  const result = response.data;

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    fetchQuestionBank(token, {
      page,
      page_size: PAGE_SIZE,
      search,
      question_type: questionType,
      bloom_level: bloomLevel,
      assessment_id: assessmentId === 'all' ? undefined : Number(assessmentId),
    }, controller.signal).then(data => {
      setResponse({ key: requestKey, data, error: '' });
    }).catch(requestError => {
      if (!controller.signal.aborted && requestError?.code !== 'ERR_CANCELED' && requestError?.name !== 'CanceledError') {
        setResponse({ key: requestKey, data: null, error: errorText(requestError) });
      }
    });
    return () => controller.abort();
  }, [token, page, search, questionType, bloomLevel, assessmentId, reloadKey, requestKey]);

  const bloomOptions = useMemo(() => {
    const present = new Set((result?.available_filters?.bloom_levels || []).map(value => String(value).toLowerCase()));
    return BLOOM_LEVELS.filter(level => present.has(level));
  }, [result?.available_filters?.bloom_levels]);
  const hasFilters = Boolean(searchInput || questionType !== 'all' || bloomLevel !== 'all' || assessmentId !== 'all');

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setQuestionType('all');
    setBloomLevel('all');
    setAssessmentId('all');
    setPage(1);
  };
  const openSourceAssessment = id => navigate('/history', { state: { openAssessmentId: id } });
  const totalPages = result?.total_pages || 0;

  return <Motion.section className="question-bank-page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }}>
    <header className="app-page-heading">
      <span className="app-page-heading__eyebrow">TEACHING RESOURCES</span>
      <h2 className="app-page-heading__title">Question Bank</h2>
      <p className="app-page-heading__description">Search questions from your saved assessments, review their answers, and return to the source assessment.</p>
    </header>

    <section className="question-bank-controls" aria-label="Search and filter questions">
      <label className="question-bank-search"><Search size={18}/><span className="sr-only">Search questions or topics</span><input type="search" value={searchInput} onChange={event => { setSearchInput(event.target.value); setPage(1); }} placeholder="Search questions or topics…" /></label>
      <div className="question-bank-filters">
        <label><span>Question type</span><select value={questionType} onChange={event => { setQuestionType(event.target.value); setPage(1); }}><option value="all">All types</option><option value="mcq">MCQ</option><option value="subjective">Subjective</option></select></label>
        <label><span>Bloom’s level</span><select value={bloomLevel} onChange={event => { setBloomLevel(event.target.value); setPage(1); }}><option value="all">All available levels</option>{bloomOptions.map(level => <option value={level} key={level}>{level[0].toUpperCase() + level.slice(1)}</option>)}</select></label>
        <label className="question-bank-source-filter"><span>Source assessment</span><select value={assessmentId} onChange={event => { setAssessmentId(event.target.value); setPage(1); }}><option value="all">All assessments</option>{(result?.available_filters?.assessments || []).map(source => <option key={source.id} value={source.id}>{source.topic} · {source.question_count}</option>)}</select></label>
      </div>
      {hasFilters && <button className="question-bank-reset" type="button" onClick={resetFilters}><RotateCcw size={15}/> Clear filters</button>}
    </section>

    <div className="question-bank-summary" aria-live="polite"><span><BookOpenCheck size={17}/><strong>{loading ? 'Loading…' : (result?.total_questions ?? 0)}</strong> saved questions</span>{!loading && hasFilters && result?.total > 0 && <span>{result.total} matching questions</span>}{!loading && result?.total > 0 && <span>Page {page} of {totalPages}</span>}</div>

    {loading && <QuestionSkeletons/>}
    {!loading && error && <div className="question-bank-state is-error" role="alert"><AlertTriangle size={21}/><div><h3>Question Bank is unavailable</h3><p>{error}</p></div><button type="button" onClick={() => setReloadKey(value => value + 1)}><RotateCcw size={15}/> Retry</button></div>}
    {!loading && !error && result?.total === 0 && !hasFilters && <div className="question-bank-state is-empty"><BookOpenCheck size={25}/><h3>No saved questions yet</h3><p>Questions appear here after you generate and save an assessment.</p><Link to="/create-assessment">Create an assessment <ChevronRight size={16}/></Link></div>}
    {!loading && !error && result?.total === 0 && hasFilters && <div className="question-bank-state is-empty"><SlidersHorizontal size={24}/><h3>No questions match these filters</h3><p>Try another search or clear the selected filters to see more saved questions.</p><button type="button" onClick={resetFilters}><RotateCcw size={15}/> Clear filters</button></div>}
    {!loading && !error && result?.total > 0 && <div className="question-bank-list">{result.questions.map(item => <QuestionCard key={item.id} item={item} onOpenSource={openSourceAssessment}/>)}</div>}
    {!loading && !error && totalPages > 1 && <nav className="question-bank-pagination" aria-label="Question bank pages"><button type="button" onClick={() => setPage(value => Math.max(1, value - 1))} disabled={page <= 1}><ChevronLeft size={16}/> Previous</button><span>Page {page} of {totalPages}</span><button type="button" onClick={() => setPage(value => Math.min(totalPages, value + 1))} disabled={page >= totalPages}>Next <ChevronRight size={16}/></button></nav>}
  </Motion.section>;
}
