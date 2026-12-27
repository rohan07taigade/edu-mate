import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class AssessmentErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Assessment workflow rendering failed:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return <section className="assessment-render-error" role="alert">
        <AlertTriangle size={22}/>
        <div><h2>Assessment workspace needs attention</h2><p>The page hit a display error. Your assessment files and settings are still held by the app shell.</p><details><summary>Technical details</summary><pre>{this.state.error.message}</pre></details></div>
        <button type="button" onClick={() => this.setState({ error: null })}><RotateCcw size={15}/> Try rendering again</button>
      </section>;
    }
    return this.props.children;
  }
}
