import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown, ArrowRight, BookOpen, Brain, Check, CircleHelp,
  ClipboardList, FileText, History, Layers3, Lightbulb, Menu, SlidersHorizontal,
  Sparkles, Upload, X, Sun, Moon,
} from 'lucide-react';
import './LandingPage.css';
import { BLOOMS_LEVELS } from '../shared/constants/blooms';
import { useTheme } from '../app/theme/useTheme';

const navigation = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'Features', href: '#features', id: 'features' },
  { label: 'How It Works', href: '#how-it-works', id: 'how-it-works' },
  { label: 'Benefits', href: '#benefits', id: 'benefits' },
  { label: 'FAQ', href: '#faq', id: 'faq' },
];

const useCases = [
  { title: 'Classroom Assessment', detail: 'Prepare a focused question set from the PDF materials used in class. Choose a chapter, question mix, and Bloom’s levels to reflect the lesson objectives.', support: 'Useful for checking understanding after a lesson or unit.', capabilities: 'PDF source material · MCQ and subjective questions · Bloom’s taxonomy', icon: ClipboardList },
  { title: 'Chapter-Wise Evaluation', detail: 'Organize an assessment around a named chapter or module, with question quantities and cognitive levels selected for that topic.', support: 'Keep evaluation focused on the course section learners have completed.', capabilities: 'Chapter or module · question quantities · level selection', icon: BookOpen },
  { title: 'Revision & Practice', detail: 'Use existing learning PDFs to prepare a varied set of questions learners can revisit while reviewing course material.', support: 'Bring recall and deeper explanation into the same practice plan.', capabilities: 'Multiple-choice and subjective formats · saved assessment history', icon: Layers3 },
  { title: 'Knowledge Evaluation', detail: 'Set a deliberate mix of Bloom’s levels and question formats to examine learning from more than one angle.', support: 'Review generated questions and revisit saved assessment details.', capabilities: 'Six Bloom’s levels · generated question review · assessment history', icon: Brain },
];

const capabilityDetails = [
  {
    icon: SlidersHorizontal,
    label: 'Configure around your course',
    description: 'Name a chapter or module, choose question quantities, and set the balance that fits your teaching focus.',
    payoff: 'Keep the assessment anchored to what your class is studying.',
  },
  {
    icon: ClipboardList,
    label: 'Choose question formats',
    description: 'Set counts for multiple-choice and subjective questions, including descriptive questions with model answers.',
    payoff: 'Build a mix that suits the way you want learners to respond.',
  },
  {
    icon: FileText,
    label: 'Start from PDF materials',
    description: 'Upload one or more PDF teaching documents for the assessment workflow to process as source material.',
    payoff: 'Bring existing course resources into assessment preparation.',
  },
  {
    icon: History,
    label: 'Return to saved assessments',
    description: 'Open your assessment history to revisit saved assessment details and their generated content.',
    payoff: 'Keep your assessment work available in one place.',
  },
];

const workflowSteps = [
  {
    number: '01', icon: Upload, label: 'SOURCE MATERIAL', title: 'Upload learning material',
    description: 'Choose PDF teaching documents you already use. EduMate processes them as the source material for your assessment.',
    note: 'PDF documents',
  },
  {
    number: '02', icon: SlidersHorizontal, label: 'TEACHING FOCUS', title: 'Configure the assessment',
    description: 'Set the chapter or module, choose question formats and quantities, then assign Bloom’s taxonomy levels.',
    note: 'Chapter · formats · levels',
  },
  {
    number: '03', icon: Sparkles, label: 'QUESTION DRAFT', title: 'Generate questions',
    description: 'Run the assessment workflow using the processed material and your selected configuration, then review the result.',
    note: 'MCQ & subjective',
  },
  {
    number: '04', icon: History, label: 'ASSESSMENT HISTORY', title: 'Review and manage',
    description: 'Examine the generated questions and return to saved assessments through the history view.',
    note: 'Review · revisit',
  },
];

const faqItems = [
  {
    question: 'What is EduMate?',
    answer: 'EduMate is an AI-powered educational assessment platform. Educators can use teaching documents, assessment settings, and Bloom’s taxonomy levels to create assessment question sets.',
  },
  {
    question: 'How does assessment generation work?',
    answer: 'Upload PDF learning material, enter a chapter or module name, choose question formats and quantities, and set Bloom’s levels. EduMate processes the source material and generates questions for review.',
  },
  {
    question: 'What educational documents can I use?',
    answer: 'The current upload workflow accepts PDF files. You can select multiple PDFs as source material for an assessment.',
  },
  {
    question: 'Can I control question types?',
    answer: 'Yes. The assessment setup lets you set quantities for multiple-choice and subjective questions, and match the requested total to the Bloom’s level totals.',
  },
  {
    question: 'What is Bloom’s taxonomy?',
    answer: 'It is a framework for describing levels of learning. EduMate’s assessment setup includes Remember, Understand, Apply, Analyze, Evaluate, and Create so educators can set the level mix for a question set.',
  },
  {
    question: 'Can I revisit previously generated assessments?',
    answer: 'Generated assessments can be saved to your account history. From the History view, you can reopen saved assessment details and review their content.',
  },
];

function HeroIllustration() {
  return (
    <figure className="hero-illustration" role="img" aria-label="Illustrative example showing course material next to a related assessment question">
      <div className="hero-paper hero-source-paper">
        <div className="hero-paper-top"><span className="hero-paper-icon"><FileText size={16} /></span><span>COURSE MATERIAL · EXAMPLE</span></div>
        <h2>Energy in an ecosystem</h2>
        <p>Organisms interact as energy moves through a food web. Producers capture energy, while consumers obtain it through feeding relationships.</p>
        <div className="hero-paper-rule" />
        <div className="hero-paper-lines"><i /><i /><i /></div>
        <div className="hero-paper-foot"><span>Environmental Science</span><span>Unit 04</span></div>
      </div>
      <div className="hero-flow-connector" aria-hidden="true"><span><ArrowRight size={17} /></span><i /></div>
      <div className="hero-paper hero-question-paper">
        <div className="hero-paper-top"><span className="hero-paper-icon"><ClipboardList size={16} /></span><span>ASSESSMENT · EXAMPLE</span></div>
        <span className="hero-question-tag">MULTIPLE CHOICE <i /> UNDERSTAND</span>
        <h3>What does an arrow in a food chain show?</h3>
        <div className="hero-choice"><b>A</b><span>Direction of energy transfer</span></div>
        <div className="hero-choice quiet"><b>B</b><span>Population size over time</span></div>
        <div className="hero-question-foot"><span className="hero-answer-key"><Check size={12} /></span> Question preview</div>
      </div>
      <figcaption className="hero-illustration-caption">An example of source material informing question design</figcaption>
    </figure>
  );
}

function EducatorUseCases({ reducedMotion }) {
  const [selected, setSelected] = useState(0);
  const scenario = useCases[selected];
  const Icon = scenario.icon;
  return (
    <section className="usecase-section landing-section" aria-labelledby="usecase-title">
      <header className="section-intro"><span className="section-kicker">MADE FOR REAL TEACHING NEEDS</span><h2 id="usecase-title">One Platform. Multiple Assessment Possibilities.</h2><p>Every classroom has different assessment needs. Explore how EduMate can support the way you teach and evaluate learning.</p></header>
      <div className="usecase-layout">
        <div className="usecase-tabs" role="tablist" aria-label="Educator assessment scenarios">
          {useCases.map((item, index) => { const ScenarioIcon = item.icon; return <button key={item.title} role="tab" id={`usecase-tab-${index}`} aria-selected={selected === index} aria-controls="usecase-panel" tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); const next = (index + 1) % useCases.length; setSelected(next); document.getElementById(`usecase-tab-${next}`)?.focus(); } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); const next = (index - 1 + useCases.length) % useCases.length; setSelected(next); document.getElementById(`usecase-tab-${next}`)?.focus(); } }}><ScenarioIcon size={18} /><span className="usecase-tab-title">{item.title}</span><ArrowRight size={16}/></button>; })}
        </div>
        <AnimatePresence mode="wait" initial={false}><Motion.article key={scenario.title} id="usecase-panel" role="tabpanel" aria-labelledby={`usecase-tab-${selected}`} className="usecase-panel" initial={reducedMotion ? false : { opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={reducedMotion ? undefined : { opacity: 0, x: -8 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} aria-live="polite"><span className="usecase-icon"><Icon size={23}/></span><span className="section-kicker">ASSESSMENT SCENARIO</span><h3>{scenario.title}</h3><p>{scenario.detail}</p><p className="usecase-support">{scenario.support}</p><div className="usecase-capabilities"><b>Relevant capabilities</b><span>{scenario.capabilities}</span></div></Motion.article></AnimatePresence>
      </div>
    </section>
  );
}

function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [openFaq, setOpenFaq] = useState(0);
  const reducedMotion = useReducedMotion();
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const targets = navigation.map(item => document.getElementById(item.id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, 0.2, 0.5, 0.8] });
    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const revealInitial = reducedMotion ? false : { opacity: 0, y: 18 };
  const revealTarget = { opacity: 1, y: 0 };

  return (
    <div className="landing-page">
      <header className="landing-header">
        <nav className="landing-nav" aria-label="Main navigation">
          <a className="landing-brand" href="#home" onClick={closeMenu} aria-label="EduMate home">
            <span className="brand-mark"><BookOpen size={22} /></span><span>EduMate</span>
          </a>
          <div className={`landing-nav-links${menuOpen ? ' is-open' : ''}`} id="landing-navigation">
            {navigation.map(item => (
              <a key={item.id} href={item.href} onClick={closeMenu} aria-current={activeSection === item.id ? 'location' : undefined}>
                {item.label}
              </a>
            ))}
            <div className="mobile-nav-actions">
              <button type="button" className="landing-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
                {theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}
              </button>
              <Link to="/login" className="nav-signin" onClick={closeMenu}>Sign In</Link>
              <Link to="/signup" className="button-primary nav-get-started" onClick={closeMenu}>Get Started <ArrowRight size={15} /></Link>
            </div>
          </div>
          <div className="landing-nav-actions">
            <button type="button" className="landing-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
              {theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}
            </button>
            <Link to="/login" className="nav-signin">Sign In</Link>
            <Link to="/signup" className="button-primary nav-get-started">Get Started <ArrowRight size={15} /></Link>
          </div>
          <button type="button" className="mobile-menu-toggle" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="landing-navigation" onClick={() => setMenuOpen(open => !open)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </header>

      <main>
        <section className="landing-hero" id="home">
          <div className="hero-ambient hero-ambient-left" aria-hidden="true" />
          <div className="hero-ambient hero-ambient-right" aria-hidden="true" />
          <div className="hero-shell">
            <Motion.div className="hero-copy" initial={revealInitial} animate={revealTarget} transition={{ duration: reducedMotion ? 0 : 0.46, ease: 'easeOut' }}>
              <span className="hero-kicker"><Sparkles size={14} /> ASSESSMENT DESIGN FOR EDUCATORS</span>
              <h1>Turn learning materials into <span>meaningful assessments.</span></h1>
              <p>EduMate helps professors and educators create curriculum-aligned assessments from their teaching materials with AI, guided by the question types and Bloom’s levels they choose.</p>
              <div className="hero-actions">
                <Link to="/signup" className="button-primary button-large">Start Creating <ArrowRight size={17} /></Link>
                <a href="#features" className="button-secondary button-large">Explore Features <ArrowDown size={15} /></a>
              </div>
              <div className="hero-proofline"><span><Check size={13} /></span> Start with your course material. Shape the assessment around your goals.</div>
            </Motion.div>
            <Motion.div className="hero-visual-wrap" initial={revealInitial} animate={revealTarget} transition={{ duration: reducedMotion ? 0 : 0.56, delay: reducedMotion ? 0 : 0.08, ease: 'easeOut' }}>
              <HeroIllustration />
            </Motion.div>
          </div>
          <a href="#usecase-title" className="hero-bottom-link"><span /> Explore assessment possibilities <ArrowDown size={13} /></a>
        </section>

        <EducatorUseCases reducedMotion={reducedMotion} />

        <section className="landing-section features-section" id="features" aria-labelledby="features-title">
          <div className="section-intro">
            <span className="section-kicker">CAPABILITIES FOR THE ASSESSMENT WORKFLOW</span>
            <h2 id="features-title">The details that make assessment preparation yours.</h2>
            <p>Start from your teaching material, set the learning focus, and choose how learners will respond.</p>
          </div>

          <div className="features-layout">
            <div className="feature-primary-stack">
              <Motion.article className="feature-generation" initial={revealInitial} whileInView={revealTarget} viewport={{ once: true, amount: 0.22 }} transition={{ duration: reducedMotion ? 0 : 0.4 }}>
                <div className="feature-generation-copy">
                  <span className="feature-index"><strong>01</strong><i /> GENERATION</span>
                  <span className="feature-icon feature-icon-violet"><Brain size={20} /></span>
                  <h3>Build questions from the material you teach.</h3>
                  <p>Upload PDF learning resources, set the chapter or module, and use EduMate’s AI assessment workflow to produce questions from that source material.</p>
                  <span className="feature-payoff">A starting point grounded in your course content.</span>
                </div>
                <div className="generation-visual" aria-hidden="true">
                  <div className="generation-doc"><FileText size={16} /><span>COURSE PDF</span><i /><i /><i /></div>
                  <div className="generation-connector"><span><ArrowRight size={14} /></span></div>
                  <div className="generation-result"><span className="generation-result-kicker"><Check size={11} /> QUESTION SET</span><b>Question 01</b><i /><i className="short" /><div><span>A</span><span>B</span><span>C</span></div></div>
                </div>
              </Motion.article>

              <Motion.article className="feature-taxonomy" initial={revealInitial} whileInView={revealTarget} viewport={{ once: true, amount: 0.22 }} transition={{ duration: reducedMotion ? 0 : 0.4, delay: reducedMotion ? 0 : 0.06 }}>
                <div className="taxonomy-copy">
                  <span className="feature-index"><strong>02</strong><i /> LEARNING LEVELS</span>
                  <span className="feature-icon feature-icon-indigo"><Layers3 size={19} /></span>
                  <h3>Use Bloom’s taxonomy to set the level mix.</h3>
                  <p>Choose quantities across six cognitive levels to give your assessment a deliberate learning focus.</p>
                  <span className="feature-payoff">Tune each set to the learning objectives you have in mind.</span>
                </div>
                <div className="taxonomy-staircase" aria-label="The six Bloom’s taxonomy levels">
                  {BLOOMS_LEVELS.map((level, index) => <span className={`taxonomy-step taxonomy-step-${index + 1}`} key={level.key}><b>0{index + 1}</b>{level.label}</span>)}
                </div>
              </Motion.article>
            </div>

            <div className="feature-details-panel">
              <div className="feature-details-heading"><span className="section-kicker">MORE CONTROL, BUILT IN</span><span>03—06</span></div>
              {capabilityDetails.map(({ icon, label, description, payoff }, index) => (
                <Motion.article className="capability-row" key={label} initial={revealInitial} whileInView={revealTarget} viewport={{ once: true, amount: 0.18 }} transition={{ duration: reducedMotion ? 0 : 0.36, delay: reducedMotion ? 0 : index * 0.04 }}>
                  <span className={`capability-icon capability-icon-${index + 1}`}>{React.createElement(icon, { size: 17 })}</span>
                  <div><span className="capability-number">0{index + 3}</span><h3>{label}</h3><p>{description}</p><small>{payoff}</small></div>
                </Motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="workflow-section" id="how-it-works" aria-labelledby="workflow-title">
          <div className="landing-section workflow-inner">
            <div className="workflow-header">
              <div><span className="section-kicker">A CLEAR PATH FROM SOURCE TO REVIEW</span><h2 id="workflow-title">Four steps. Your course stays at the center.</h2></div>
              <p>Use the workflow to move from existing learning material to an assessment you can inspect and revisit.</p>
            </div>
            <div className="workflow-timeline">
              <div className="workflow-line" aria-hidden="true" />
              {workflowSteps.map(({ number, icon, label, title, description, note }, index) => (
                <Motion.article className="workflow-stage" key={number} initial={revealInitial} whileInView={revealTarget} viewport={{ once: true, amount: 0.22 }} transition={{ duration: reducedMotion ? 0 : 0.38, delay: reducedMotion ? 0 : index * 0.06 }}>
                  <div className="workflow-stage-top"><span className="workflow-stage-number">{number}</span><span className="workflow-stage-icon">{React.createElement(icon, { size: 18 })}</span></div>
                  <span className="workflow-stage-label">{label}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="workflow-stage-note"><Check size={12} /> {note}</span>
                </Motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section benefits-section" id="benefits" aria-labelledby="benefits-title">
          <div className="benefit-editorial">
            <span className="section-kicker">MADE FOR THE WAY EDUCATORS PREPARE</span>
            <h2 id="benefits-title">Keep your attention on learning. Let the workflow handle the structure.</h2>
            <p>Assessment design takes more than writing questions. EduMate brings your source material, learning focus, and question settings together so you can shape a useful draft and review it in context.</p>
            <Link to="/signup" className="benefit-link">Create your educator account <ArrowRight size={15} /></Link>
          </div>
          <div className="benefit-list">
            <article><span className="benefit-list-icon"><FileText size={17} /></span><div><h3>Begin with resources you already teach from</h3><p>Bring PDF course material into an assessment workflow built around that content.</p></div></article>
            <article><span className="benefit-list-icon"><SlidersHorizontal size={17} /></span><div><h3>Set the question balance yourself</h3><p>Choose MCQ and subjective quantities, then align the total with your Bloom’s level mix.</p></div></article>
            <article><span className="benefit-list-icon"><History size={17} /></span><div><h3>Keep assessment work easy to revisit</h3><p>Review generated questions and return to saved assessment details through history.</p></div></article>
          </div>
        </section>

        <section className="faq-section" id="faq" aria-labelledby="faq-title">
          <div className="landing-section faq-inner">
            <div className="faq-intro"><span className="section-kicker">QUESTIONS, ANSWERED</span><h2 id="faq-title">A few things educators ask.</h2><p>Learn how EduMate fits into your assessment workflow.</p><span className="faq-mark"><CircleHelp size={24} /></span></div>
            <div className="faq-list">
              {faqItems.map((item, index) => {
                const isOpen = openFaq === index;
                const answerId = `faq-answer-${index + 1}`;
                const questionId = `faq-question-${index + 1}`;
                return (
                  <div className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.question}>
                    <h3><button id={questionId} type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenFaq(isOpen ? -1 : index)}><span>{item.question}</span><span className="faq-toggle" aria-hidden="true">{isOpen ? '−' : '+'}</span></button></h3>
                    <Motion.div className="faq-answer-wrap" id={answerId} role="region" aria-labelledby={questionId} aria-hidden={!isOpen} initial={false} animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }} transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeInOut' }}><p>{item.answer}</p></Motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-cta-section">
          <div className="cta-glow" aria-hidden="true" />
          <div className="cta-content">
            <span className="section-kicker">BRING YOUR NEXT TOPIC</span>
            <h2>Make your next assessment start with the learning.</h2>
            <p>Set up your educator workspace and shape assessments around the material and outcomes that matter to your course.</p>
            <div className="cta-actions"><Link to="/signup" className="button-primary button-large">Get Started <ArrowRight size={17} /></Link><Link to="/login" className="cta-signin">Already have an account? <span>Sign in</span></Link></div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand-block"><a className="landing-brand" href="#home" aria-label="EduMate home"><span className="brand-mark"><BookOpen size={22} /></span><span>EduMate</span></a><p>Assessment creation for professors, lecturers, and educators—grounded in the learning material you provide.</p></div>
          <div className="footer-links-group"><span className="footer-heading">Explore</span><a href="#features">Features</a><a href="#how-it-works">How It Works</a><a href="#benefits">Benefits</a><a href="#faq">FAQ</a></div>
          <div className="footer-links-group"><span className="footer-heading">Your workspace</span><Link to="/login">Sign In</Link><Link to="/signup">Get Started</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} EduMate</span><a href="#home">Back to top ↑</a></div>
      </footer>
    </div>
  );
}

export default LandingPage;

