import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-bg-card rounded-card border border-border mt-8">
      <Loader2 className="w-10 h-10 text-brand-blue animate-spin mb-4" />
      <h3 className="text-lg font-medium text-text-primary">Analyzing your document...</h3>
      <p className="text-text-muted text-sm mt-2">Extracting text, analyzing sentiment, and detecting entities.</p>
    </div>
  );
};

export default Loader;
