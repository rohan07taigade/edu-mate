import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, ChevronDown, CircleHelp, FileQuestion, Files, Library, LifeBuoy, Search, Sparkles, Workflow } from 'lucide-react';

const topics = [
  { id: 'getting-started', label: 'Getting started', icon: Workflow, title: 'Getting started', paragraphs: ['EduMate turns your teaching PDFs into assessment questions. Begin in Create New Assessment: choose your PDF files, upload and process them, and enter a topic or chapter to focus the assessment.', 'Set the number of multiple-choice and subjective questions, then distribute the same total across the six Bloom’s levels. Generate the assessment when the source and configuration are ready. Saved results are available in My Assessments.'], link: ['/create-assessment', 'Create an assessment'] },
  { id: 'creating-assessments', label: 'Creating assessments', icon: Sparkles, title: 'Creating assessments', paragraphs: ['On Create New Assessment, select PDF materials and use the upload/process action. Processing prepares the document collection for question generation; wait for it to finish before generating.', 'Enter a topic or chapter name, set MCQ and subjective counts, and allocate every question to a Bloom’s level. The allocation total must match the question total. You can also start from a ready-made template, then review or adjust its settings before you generate.'], link: ['/templates', 'Browse templates'] },
  { id: 'blooms', label: 'Bloom’s Taxonomy', icon: BookOpenCheck, title: 'Understanding Bloom’s Taxonomy', paragraphs: ['Remember, Understand, Apply, Analyze, Evaluate, and Create describe different kinds of thinking. A question’s wording and the thinking needed to answer it both matter; action verbs are a guide, not a guarantee of difficulty.', 'Choose levels that match the learning goal and taught material. A balanced set can check foundational knowledge and ask learners to explain, use, examine, judge, or develop ideas.'], link: ['/resources/blooms-taxonomy', 'Open the Bloom’s guide'] },
  { id: 'assessments', label: 'My Assessments', icon: Files, title: 'My Assessments', paragraphs: ['My Assessments lists saved assessments for your account. Open an assessment to review its generated content and details, or use the available download action where shown.', 'If a newly generated item is not listed, check whether its save status completed and refresh the page.'], link: ['/history', 'View My Assessments'] },
  { id: 'question-bank', label: 'Question Bank', icon: Library, title: 'Question Bank', paragraphs: ['Question Bank searches questions from your saved assessment content. Search by text and narrow results using the available question-type, Bloom-level, and source-assessment filters.', 'Open a question’s details to review its answer content and associated information. Available filters depend on the questions currently saved in your account.'], link: ['/bank', 'Open Question Bank'] },
  { id: 'templates', label: 'Templates', icon: FileQuestion, title: 'Templates', paragraphs: ['Ready-made templates provide a starting mix of MCQ and subjective questions plus a balanced allocation across Bloom’s levels. Preview a template, choose Use Template, then review the populated settings in Create New Assessment.', 'Custom Templates is marked Coming Soon. Creating or managing personal templates is not available yet.'], link: ['/templates', 'Explore templates'] },
  { id: 'troubleshooting', label: 'Troubleshooting', icon: LifeBuoy, title: 'Troubleshooting', paragraphs: ['PDF upload failure: confirm the file is a readable PDF and try selecting it again. If it still fails, check that the app and its document-processing service are available.', 'Processing delay: keep the workspace open and check the processing status. Larger documents can take longer; if status does not progress, retry when the service is available.', 'Generation failure: confirm processing completed, a topic is entered, and Bloom’s allocation matches the total question count. If the error continues, retry later.', 'Missing saved assessment: check My Assessments and the save status shown after generation, then refresh. Only assessments successfully saved to your account appear there.', 'Theme preference: choose Dark or Light in Profile & Settings. EduMate stores the selection in this browser’s local storage; clearing browser data can remove it.'], link: ['/settings', 'Open Profile & Settings'] },
];

const faqs = [
  { question: 'What file types can I use for a source?', answer: 'The assessment workflow accepts PDF documents as learning material.' },
  { question: 'Can I use a template and still change its settings?', answer: 'Yes. Use Template fills the assessment setup; review and adjust the counts and Bloom’s allocation before starting generation.' },
  { question: 'Why is Generate unavailable?', answer: 'The document collection and topic need to be ready, and the Bloom’s allocation must equal the total MCQ and subjective question count.' },
  { question: 'Where are generated assessments kept?', answer: 'Saved assessments appear in My Assessments. Question Bank also searches questions from saved assessment content.' },
  { question: 'Can I create and save my own template?', answer: 'Not yet. The Custom Templates area is marked Coming Soon.' },
  { question: 'Can I change my name or email here?', answer: 'The account page currently displays the profile details available from your account. Profile editing is not available.' },
];

export default function HelpPage() {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();
  const visibleFaqs = faqs.filter(item => `${item.question} ${item.answer}`.toLowerCase().includes(normalizedQuery));

  return <div className="phase8-page help-page">
    <header className="app-page-heading"><span className="app-page-heading__eyebrow">EDUMATE HELP CENTRE</span><h2 className="app-page-heading__title">Help &amp; Support</h2><p className="app-page-heading__description">Guidance for preparing materials, building assessments, and finding your saved work.</p></header>
    <nav className="help-topic-nav" aria-label="Help topics">{topics.map(topic => <a key={topic.id} href={`#help-${topic.id}`}>{topic.label}</a>)}</nav>
    <div className="help-topic-list">{topics.map(topic => {
      const Icon = topic.icon;
      return <section className="phase8-card help-topic-card" id={`help-${topic.id}`} key={topic.id}>
        <div className="phase8-card-heading"><span className="phase8-icon"><Icon size={19}/></span><div><h3>{topic.title}</h3></div></div>
        <div className="help-topic-copy">{topic.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
        <Link to={topic.link[0]} className="phase8-link-action">{topic.link[1]} <ArrowRight size={16}/></Link>
      </section>;
    })}</div>
    <section className="phase8-card help-faq" aria-labelledby="faq-heading">
      <div className="phase8-card-heading"><span className="phase8-icon"><CircleHelp size={19}/></span><div><h3 id="faq-heading">Frequently asked questions</h3><p>Quick answers about the current EduMate workflow.</p></div></div>
      <label className="help-faq-search"><Search size={17}/><span className="sr-only">Search frequently asked questions</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search questions" /></label>
      <div className="help-faq-list">{visibleFaqs.map(item => <details key={item.question}><summary>{item.question}<ChevronDown size={17}/></summary><p>{item.answer}</p></details>)}</div>
      {visibleFaqs.length === 0 && <p className="help-faq-empty">No FAQ matches that search. Try a different word or browse the help topics above.</p>}
    </section>
  </div>;
}
