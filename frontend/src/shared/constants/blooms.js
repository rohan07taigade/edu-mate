export const BLOOMS_LEVELS = [
  { key: 'remember', label: 'Remember' },
  { key: 'understand', label: 'Understand' },
  { key: 'apply', label: 'Apply' },
  { key: 'analyze', label: 'Analyze' },
  { key: 'evaluate', label: 'Evaluate' },
  { key: 'create', label: 'Create' },
];

export const DEFAULT_BLOOMS = {
  remember: 5,
  understand: 3,
  apply: 4,
  analyze: 3,
  evaluate: 2,
  create: 3,
};

export const DEFAULT_MCQ_COUNT = Object.values(DEFAULT_BLOOMS).reduce(
  (total, count) => total + count,
  0,
);
