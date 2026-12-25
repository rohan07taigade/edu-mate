import React, { useEffect, useRef, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { ArrowRight, Clock3, FileQuestion, Layers3, X } from 'lucide-react';
import { BLOOMS_LEVELS } from '../shared/constants/blooms';
import { ASSESSMENT_TEMPLATES } from '../features/templates/constants/assessmentTemplates';

function TemplateMetrics({ template }) {
  return <div className="template-metrics" aria-label={`${template.mcqCount} MCQ, ${template.subjectiveCount} subjective, ${template.totalQuestions} total questions`}>
    <div><strong>{template.mcqCount}</strong><span>MCQ</span></div>
    <div><strong>{template.subjectiveCount}</strong><span>Subjective</span></div>
    <div><strong>{template.totalQuestions}</strong><span>Total</span></div>
  </div>;
}

function BloomAllocation({ allocation, compact = false }) {
  return <div className={`template-bloom-allocation${compact ? ' is-compact' : ''}`}>
    {BLOOMS_LEVELS.map(({ key, label }) => <div key={key}><span>{label}</span><strong>{allocation[key]}</strong></div>)}
  </div>;
}

function TemplatePreview({ template, onClose, onUse, busy }) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  useEffect(() => {
    const priorFocus = document.activeElement;
    closeButtonRef.current?.focus();
    const handleKeys = event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), [href], select, input, [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', handleKeys);
    return () => { window.removeEventListener('keydown', handleKeys); priorFocus?.focus?.(); };
  }, [onClose]);

  return <div className="template-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="template-preview-modal" role="dialog" aria-modal="true" aria-labelledby="template-preview-title" ref={dialogRef}>
      <header className="template-preview-header"><div><span>READY-MADE BLUEPRINT</span><h2 id="template-preview-title">{template.name}</h2></div><button type="button" aria-label="Close template preview" onClick={onClose} ref={closeButtonRef}><X size={18}/></button></header>
      <div className="template-preview-content">
        <p className="template-preview-description">{template.description}</p>
        <div className="template-intended-use"><strong>Intended use</strong><p>{template.intendedPurpose}</p></div>
        <TemplateMetrics template={template}/>
        <section className="template-preview-bloom"><h3>Bloom’s Taxonomy allocation</h3><BloomAllocation allocation={template.bloomAllocation}/></section>
      </div>
      <footer className="template-preview-actions"><button type="button" className="template-button-secondary" onClick={onClose}>Close preview</button><button type="button" className="template-button-primary" disabled={busy} onClick={() => onUse(template)}>Use Template <ArrowRight size={16}/></button></footer>
    </section>
  </div>;
}

export default function TemplatesPage({ onUseTemplate, isWorkflowBusy = false }) {
  const [preview, setPreview] = useState(null);
  const [applyError, setApplyError] = useState('');
  const closePreview = () => setPreview(null);
  const handleApplyTemplate = template => {
    setApplyError('');
    if (isWorkflowBusy || !onUseTemplate(template)) {
      setApplyError('A file upload or assessment generation is active. Finish it before applying a template.');
      return;
    }
  };

  return <Motion.section className="templates-page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }}>
    <header className="app-page-heading">
      <span className="app-page-heading__eyebrow">ASSESSMENT BLUEPRINTS</span>
      <h2 className="app-page-heading__title">Assessment Templates</h2>
      <p className="app-page-heading__description">Start with a structured assessment blueprint and adapt it to your teaching objectives.</p>
    </header>

    <section aria-labelledby="ready-templates-heading">
      <div className="templates-section-heading"><div><span className="app-page-heading__eyebrow">READY TO USE</span><h3 id="ready-templates-heading">Ready-made templates</h3></div><span className="templates-count">{ASSESSMENT_TEMPLATES.length} blueprints</span></div>
      {isWorkflowBusy && <p className="template-workflow-note" role="status">A file upload or assessment generation is active. Template application is paused until it finishes.</p>}
      {applyError && <p className="template-workflow-note" role="alert">{applyError}</p>}
      <div className="template-grid">
        {ASSESSMENT_TEMPLATES.map(template => <article className="template-card" key={template.id}>
          <div className="template-card-top"><span className="template-card-icon"><Layers3 size={18}/></span><span className="template-card-total"><FileQuestion size={14}/>{template.totalQuestions} questions</span></div>
          <h4>{template.name}</h4>
          <p className="template-card-description">{template.description}</p>
          <TemplateMetrics template={template}/>
          <div className="template-card-bloom-heading">Bloom’s distribution</div>
          <BloomAllocation allocation={template.bloomAllocation} compact/>
          <div className="template-card-actions"><button type="button" className="template-button-secondary" onClick={() => setPreview(template)}>Preview</button><button type="button" className="template-button-primary" disabled={isWorkflowBusy} onClick={() => handleApplyTemplate(template)}>Use Template <ArrowRight size={15}/></button></div>
        </article>)}
      </div>
    </section>

    <section className="custom-templates-panel" aria-labelledby="custom-templates-heading">
      <div className="custom-templates-copy"><span className="custom-templates-icon"><Clock3 size={20}/></span><div><span className="custom-template-badge">COMING SOON</span><h3 id="custom-templates-heading">Create Your Own Template</h3><p>Build personalised assessment templates by choosing your preferred question types, Bloom’s Taxonomy distribution and assessment settings.</p></div></div>
      <div className="custom-template-actions"><button type="button" disabled aria-disabled="true"><span>Create Custom Template</span><small>Coming Soon</small></button><button type="button" disabled aria-disabled="true"><span>Manage My Templates</span><small>Coming Soon</small></button></div>
      <span className="sr-only">Custom template creation is not available yet.</span>
    </section>

    {preview && <TemplatePreview template={preview} onClose={closePreview} onUse={handleApplyTemplate} busy={isWorkflowBusy}/>}
  </Motion.section>;
}
