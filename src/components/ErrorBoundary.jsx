// ErrorBoundary: Production-ready React error boundary for graceful fault isolation
// Syllabus Topic: Best practices for production-ready React apps
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('[ErrorBoundary caught render error]:', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-content">
          <div className="panel empty-state" role="alert">
            <h2>Unable to display this section</h2>
            <p>
              {this.state.errorMessage || 'A temporary rendering error occurred while loading this view.'}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="primary-btn" onClick={this.handleReset}>
                Try Again
              </button>
              <a href="/" className="outline-btn">
                Return to Dashboard
              </a>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
