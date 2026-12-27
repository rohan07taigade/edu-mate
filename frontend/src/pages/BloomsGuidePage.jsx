import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Compass, Lightbulb, SearchCheck, Sparkles, WandSparkles } from 'lucide-react';
import { BLOOMS_LEVELS } from '../shared/constants/blooms';

const content = {
  remember: { icon: SearchCheck, color: 'violet', explanation: 'Learners retrieve facts, terms, and foundational information from memory. This level establishes the vocabulary and knowledge they need before they can explain or use an idea.', objective: 'Recall essential information accurately.', verbs: ['define', 'identify', 'list', 'name', 'recall', 'recognise'], prompts: ['Which term describes…?', 'List the stages of…', 'What is the definition of…?'], application: 'Use for low-stakes checks of prerequisite knowledge, key vocabulary, dates, or core facts.' },
  understand: { icon: Lightbulb, color: 'indigo', explanation: 'Learners make meaning from information by describing it in their own words, interpreting examples, or explaining relationships. They show that they understand an idea beyond simply recognising it.', objective: 'Explain meaning and show comprehension.', verbs: ['classify', 'describe', 'explain', 'illustrate', 'paraphrase', 'summarise'], prompts: ['Explain why…', 'Summarise the main idea in…', 'How would you classify…?'], application: 'Ask learners to interpret a diagram, compare examples, summarise a reading, or explain a process.' },
  apply: { icon: Compass, color: 'blue', explanation: 'Learners use knowledge or a method in a specific situation. They select an appropriate concept, procedure, or rule and carry it out in a task that gives the learning a practical context.', objective: 'Use learning to solve a task or situation.', verbs: ['calculate', 'demonstrate', 'execute', 'implement', 'solve', 'use'], prompts: ['How would you use… to solve…?', 'Demonstrate the steps for…', 'Apply the rule to…'], application: 'Set a problem, case, or worked task where learners must choose and use a relevant method.' },
  analyze: { icon: Brain, color: 'cyan', explanation: 'Learners break material into parts and examine how those parts relate. They identify patterns, distinguish evidence from claims, and trace causes, assumptions, or structure.', objective: 'Examine structure, relationships, and evidence.', verbs: ['categorise', 'compare', 'differentiate', 'examine', 'organise', 'relate'], prompts: ['What evidence supports…?', 'How are these approaches different?', 'What assumptions connect…?'], application: 'Invite learners to sort evidence, compare explanations, diagnose an error, or trace causes and effects.' },
  evaluate: { icon: Sparkles, color: 'amber', explanation: 'Learners make and defend a judgement using stated criteria. Strong evaluation tasks ask for a reasoned decision supported by evidence, rather than a preference without explanation.', objective: 'Judge quality or merit against criteria.', verbs: ['appraise', 'argue', 'assess', 'critique', 'defend', 'justify'], prompts: ['Which solution is most effective, and why?', 'Assess the claim using…', 'What is the strongest evidence for…?'], application: 'Provide criteria or ask learners to establish them, then require evidence for the judgement.' },
  create: { icon: WandSparkles, color: 'pink', explanation: 'Learners combine ideas and evidence to produce a coherent new plan, product, or explanation. Creation draws on earlier thinking levels and asks learners to make choices about how the parts fit together.', objective: 'Develop an original, purposeful product or plan.', verbs: ['compose', 'design', 'develop', 'formulate', 'plan', 'propose'], prompts: ['Design a method that…', 'Develop a proposal for…', 'How could you combine… into…?'], application: 'Ask for a design, model, plan, or solution with clear constraints and criteria for success.' },
};

export default function BloomsGuidePage() {
  return <div className="phase8-page blooms-guide-page">
    <header className="app-page-heading">
      <span className="app-page-heading__eyebrow">A PRACTICAL EDUCATOR GUIDE</span>
      <h2 className="app-page-heading__title">Bloom’s Taxonomy</h2>
      <p className="app-page-heading__description">Use six kinds of thinking to shape questions that move from foundational knowledge to purposeful creation.</p>
    </header>

    <section className="phase8-card blooms-intro" aria-labelledby="bloom-intro-title">
      <span className="phase8-icon"><Brain size={20}/></span>
      <div><h3 id="bloom-intro-title">A framework for planning learning</h3><p>Bloom’s Taxonomy describes learning objectives through increasingly complex cognitive processes. The levels are a planning aid, not a rigid ladder: a useful assessment usually combines several levels and fits the learning outcomes being taught.</p></div>
      <nav className="bloom-level-index" aria-label="Jump to a Bloom’s level">{BLOOMS_LEVELS.map((level, index) => <a key={level.key} href={`#bloom-${level.key}`}><span>{String(index + 1).padStart(2, '0')}</span>{level.label}</a>)}</nav>
    </section>

    <div className="bloom-level-list">
      {BLOOMS_LEVELS.map((level, index) => {
        const item = content[level.key];
        const Icon = item.icon;
        return <article className={`bloom-level-card bloom-level-${item.color}`} id={`bloom-${level.key}`} key={level.key}>
          <header><span className="bloom-level-number">{String(index + 1).padStart(2, '0')}</span><span className="phase8-icon"><Icon size={19}/></span><div><span className="bloom-level-kicker">THINKING LEVEL</span><h3>{level.label}</h3></div></header>
          <p className="bloom-level-explanation">{item.explanation}</p>
          <div className="bloom-level-details">
            <section><h4>Educational objective</h4><p>{item.objective}</p></section>
            <section><h4>Common action verbs</h4><div className="bloom-verb-list">{item.verbs.map(verb => <span key={verb}>{verb}</span>)}</div></section>
            <section><h4>Example question prompts</h4><ul>{item.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ul></section>
            <section><h4>In practice</h4><p>{item.application}</p></section>
          </div>
        </article>;
      })}
    </div>

    <section className="phase8-card bloom-design-guidance"><div><span className="app-page-heading__eyebrow">ASSESSMENT DESIGN</span><h3>Build a balanced question set</h3><p>Start with the learning outcome, choose a mix of thinking levels that fits it, and make sure each question gives learners enough context to show that thinking. Bloom’s action verbs can help you draft prompts, but the task itself determines the level.</p></div><Link className="dashboard-primary-cta" to="/create-assessment">Create an assessment <ArrowRight size={17}/></Link></section>
  </div>;
}
