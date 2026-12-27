import React from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Brain, ClipboardList, FileText, History, Layers3, SlidersHorizontal, Sparkles, Upload } from 'lucide-react';
import { useAuth } from '../../auth/hooks/useAuth';

const steps = [
  { title: 'Prepare', text: 'Choose the PDF material for the topic you want to assess.', icon: Upload },
  { title: 'Configure', text: 'Set MCQ and subjective counts, then balance the six Bloom levels to the same total.', icon: SlidersHorizontal },
  { title: 'Generate', text: 'Submit the selected material and configuration for question generation.', icon: Sparkles },
  { title: 'Review', text: 'Check the generated question paper and answer key. Completed assessments are saved to history.', icon: ClipboardList },
];
const capabilities = [
  { title: 'Work from PDFs', text: 'Upload one or more PDF files to index as assessment source material.', icon: FileText },
  { title: 'Choose the question mix', text: 'Configure multiple-choice and subjective question counts.', icon: ClipboardList },
  { title: 'Set cognitive levels', text: 'Distribute the requested total across Remember, Understand, Apply, Analyze, Evaluate, and Create.', icon: Layers3 },
  { title: 'Inspect generated answers', text: 'Switch between the question paper and answer key, including available explanations.', icon: Brain },
  { title: 'Save and revisit', text: 'Completed results are saved and can be reopened from My Assessments.', icon: History },
  { title: 'Question Bank', text: 'This section is not implemented yet.', icon: BookOpen },
];

export default function DashboardHomePage() {
  const { user } = useAuth();
  const reducedMotion = useReducedMotion();
  const name = user?.name?.trim().split(/\s+/)[0] || 'Educator';
  return <Motion.div initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .3 }} className="dashboard-home">
    <section className="dashboard-welcome glass">
      <span className="section-kicker"><Sparkles size={14}/> EDUCATOR WORKSPACE</span>
      <h2>Welcome back, <span>{name}.</span></h2>
      <p>Turn your learning materials into meaningful assessments. Create balanced questions, evaluate understanding, and save time with AI-powered assessment generation.</p>
      <div className="dashboard-welcome-actions"><Link to="/create-assessment" className="dashboard-primary-cta">Create New Assessment <ArrowRight size={17}/></Link><Link to="/history" className="dashboard-secondary-cta">My Assessments</Link></div>
    </section>
    <section className="dashboard-home-section"><header><span className="section-kicker">A SIMPLE, TEACHER-LED WORKFLOW</span><h2>From course material to assessment</h2></header><div className="dashboard-step-grid">{steps.map(({title,text,icon},i)=><Motion.article key={title} whileHover={reducedMotion ? undefined : { y:-3 }} className="dashboard-info-card"><span className="dashboard-step-icon">{React.createElement(icon,{size:20})}</span><span className="dashboard-step-number">0{i+1}</span><h3>{title}</h3><p>{text}</p></Motion.article>)}</div></section>
    <section className="dashboard-home-section"><header><span className="section-kicker">BUILT AROUND YOUR TEACHING</span><h2>Capabilities for thoughtful assessment</h2></header><div className="dashboard-capability-grid">{capabilities.map(({title,text,icon})=><article key={title} className="dashboard-info-card"><span className="dashboard-step-icon">{React.createElement(icon,{size:20})}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="dashboard-closing-cta"><div><span className="section-kicker">READY WHEN YOU ARE</span><h2>Bring your next topic into focus.</h2><p>Start with the material your learners are studying.</p></div><Link to="/create-assessment" className="dashboard-primary-cta">Create an assessment <ArrowRight size={17}/></Link></section>
  </Motion.div>;
}
