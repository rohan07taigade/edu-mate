import { BLOOMS_LEVELS } from '../../../shared/constants/blooms.js';

const createTemplate = (id, name, description, intendedPurpose, mcqCount, subjectiveCount, allocation) => {
  const bloomAllocation = Object.fromEntries(BLOOMS_LEVELS.map(({ key }) => [key, allocation[key] ?? 0]));
  return {
    id,
    name,
    description,
    intendedPurpose,
    mcqCount,
    subjectiveCount,
    totalQuestions: mcqCount + subjectiveCount,
    bloomAllocation,
  };
};

export const ASSESSMENT_TEMPLATES = [
  createTemplate('quick-revision', 'Quick Revision', 'A short check for recall and core concepts.', 'Review essential material at the end of a lesson or before a quiz.', 10, 0, { remember: 5, understand: 5, apply: 0, analyze: 0, evaluate: 0, create: 0 }),
  createTemplate('concept-mastery', 'Concept Mastery', 'Check understanding, then ask learners to use and explain ideas.', 'Assess understanding and early application across a topic.', 10, 5, { remember: 3, understand: 5, apply: 3, analyze: 2, evaluate: 1, create: 1 }),
  createTemplate('practical-application', 'Practical Application', 'Emphasise using knowledge to solve realistic problems.', 'Assess transfer of learning through applied and analytical questions.', 5, 10, { remember: 0, understand: 2, apply: 5, analyze: 4, evaluate: 2, create: 2 }),
  createTemplate('critical-thinking', 'Critical Thinking', 'Focus on analysis, evaluation and reasoned responses.', 'Invite learners to examine evidence, make judgments and develop ideas.', 5, 10, { remember: 0, understand: 1, apply: 2, analyze: 5, evaluate: 4, create: 3 }),
  createTemplate('comprehensive-assessment', 'Comprehensive Assessment', 'A balanced question set spanning foundational and advanced thinking.', 'Review a full unit with a broad range of question formats and cognitive levels.', 10, 10, { remember: 3, understand: 3, apply: 4, analyze: 3, evaluate: 3, create: 4 }),
  createTemplate('mcq-focused', 'MCQ Focused', 'A larger multiple-choice set with a varied Bloom’s distribution.', 'Prepare a scannable knowledge check or practice quiz.', 20, 0, { remember: 5, understand: 5, apply: 4, analyze: 3, evaluate: 2, create: 1 }),
  createTemplate('descriptive-assessment', 'Descriptive Assessment', 'Use written responses to explore explanation and reasoning.', 'Assess learners’ ability to explain, apply and develop ideas in their own words.', 0, 10, { remember: 1, understand: 2, apply: 2, analyze: 2, evaluate: 2, create: 1 }),
  createTemplate('beginner-assessment', 'Beginner Assessment', 'Start with accessible recall and understanding questions.', 'Check foundational learning while introducing a small amount of application and analysis.', 10, 5, { remember: 5, understand: 5, apply: 3, analyze: 2, evaluate: 0, create: 0 }),
];

export function validateAssessmentTemplate(template) {
  if (!template || typeof template.id !== 'string' || !template.id || !Number.isInteger(template.mcqCount) || !Number.isInteger(template.subjectiveCount)) return false;
  if (template.mcqCount < 0 || template.subjectiveCount < 0 || template.mcqCount + template.subjectiveCount <= 0) return false;
  if (template.totalQuestions !== template.mcqCount + template.subjectiveCount) return false;
  const bloomKeys = BLOOMS_LEVELS.map(({ key }) => key);
  if (!template.bloomAllocation || bloomKeys.some(key => !Number.isInteger(template.bloomAllocation[key]) || template.bloomAllocation[key] < 0)) return false;
  return bloomKeys.reduce((total, key) => total + template.bloomAllocation[key], 0) === template.mcqCount + template.subjectiveCount;
}

if (new Set(ASSESSMENT_TEMPLATES.map(template => template.id)).size !== ASSESSMENT_TEMPLATES.length || ASSESSMENT_TEMPLATES.some(template => !validateAssessmentTemplate(template))) {
  throw new Error('Assessment template presets must have valid, balanced Bloom’s allocations.');
}
