import React from 'react';
import clsx from 'clsx';
import { AlertTriangle, RefreshCw } from 'lucide-react';

const ErrorState = ({ message, onRetry }) => {
  return (
    <div className="bg-status-error/5 border border-status-error/20 p-6 rounded-card mt-8 flex flex-col items-center text-center">
      <div className="w-12 h-12 bg-status-error/10 rounded-full flex items-center justify-center mb-4">
        <AlertTriangle className="w-6 h-6 text-status-error" />
      </div>
      <h3 className="text-lg font-semibold text-status-error mb-2">Analysis Failed</h3>
      <p className="text-text-muted text-sm max-w-md mb-6">
        {message || "An unexpected error occurred while analyzing the document. Please ensure your API key is correct and try again."}
      </p>
      
      <button 
        onClick={onRetry}
        className="flex items-center px-4 py-2 bg-bg-card border border-border rounded-lg text-text-primary hover:bg-border transition-colors text-sm font-medium"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Try Again
      </button>
    </div>
  );
};

export default ErrorState;
