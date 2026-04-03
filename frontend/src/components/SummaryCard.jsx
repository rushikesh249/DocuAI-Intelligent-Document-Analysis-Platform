import React, { useState } from 'react';
import { FileText, Copy, Check } from 'lucide-react';

const SummaryCard = ({ summary }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="bg-bg-card p-6 rounded-card border border-border mt-8 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="p-2 bg-brand-blue/10 rounded-lg mr-3">
            <FileText className="w-5 h-5 text-brand-blue" />
          </div>
          <h2 className="text-lg font-semibold text-text-primary">Executive Summary</h2>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-text-muted hover:text-white hover:bg-brand-blue bg-bg-main hover:bg-brand-blue border border-border rounded-lg transition-all duration-300 shadow-sm hover:shadow-md"
          title="Copy summary"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-status-success" />
              <span className="text-status-success">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <p className="text-text-primary leading-relaxed text-[15px]">
        {summary || "No summary available."}
      </p>
    </div>
  );
};

export default SummaryCard;
