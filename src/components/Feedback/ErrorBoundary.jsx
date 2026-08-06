import React, { Component } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an uncaught error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-aviation-bg flex items-center justify-center p-6 text-aviation-text">
          <div className="max-w-md w-full bg-aviation-card border border-aviation-border rounded-lg p-6 shadow-aviation text-center">
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-red-500/10 text-red-500 mb-4">
              <AlertOctagon size={32} />
            </div>
            
            <h1 className="text-xl font-semibold font-sans mb-2">Instrument Failure</h1>
            <p className="text-sm text-aviation-muted mb-6 leading-relaxed">
              The application encountered an unexpected runtime error and had to suspend flight operations. Technical logs have been printed to the developer console.
            </p>

            <div className="bg-aviation-bg border border-aviation-border rounded p-3 text-left font-technical text-xs mb-6 overflow-x-auto text-red-400 select-text max-h-32">
              {this.state.error?.toString() || 'Unknown Runtime Exception'}
            </div>

            <button
              onClick={this.handleReset}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-aviation-accent hover:bg-aviation-accentHover text-aviation-bg font-medium rounded transition-colors duration-200"
            >
              <RotateCcw size={16} />
              Reset Console
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
