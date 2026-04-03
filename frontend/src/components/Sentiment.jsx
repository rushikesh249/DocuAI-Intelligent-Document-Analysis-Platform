import React from 'react';
import { Activity } from 'lucide-react';
import clsx from 'clsx';

const Sentiment = ({ sentiment }) => {  
  // Handle both old {label, confidence} format and new plain string format from HCL specs
  const isString = typeof sentiment === 'string';
  const label = isString ? sentiment : (sentiment?.label || 'Neutral');
  // API no longer returns confidence, so default to 1 for visual display
  const confidence = isString ? 1 : (sentiment?.confidence || 1);
  
  const getColors = (lbl) => {
    switch (lbl?.toLowerCase()) {
      case 'positive': return 'text-status-success bg-status-success/10 border-status-success/20';
      case 'negative': return 'text-status-error bg-status-error/10 border-status-error/20';
      default: return 'text-status-warning bg-status-warning/10 border-status-warning/20';
    }
  };

  const getBarColor = (lbl) => {
    switch (lbl?.toLowerCase()) {
      case 'positive': return 'bg-status-success';
      case 'negative': return 'bg-status-error';
      default: return 'bg-status-warning';
    }
  };

  const colors = getColors(label);
  const barColor = getBarColor(label);
  const confidencePercent = (confidence * 100).toFixed(1);

  // Calculate distribution for mini scale
  const positivePercent = label?.toLowerCase() === 'positive' ? confidencePercent : '5';
  const neutralPercent = label?.toLowerCase() === 'neutral' ? confidencePercent : '5';
  const negativePercent = label?.toLowerCase() === 'negative' ? confidencePercent : '5';

  return (
    <div className="bg-bg-card p-6 rounded-card border border-border h-full flex flex-col">
      <div className="flex items-center mb-4 border-b border-border pb-4">
        <div className="p-2 bg-text-muted/10 rounded-lg mr-3">
          <Activity className="w-5 h-5 text-text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-text-primary">Sentiment</h2>
          <p className="text-xs text-text-muted mt-0.5">Overall Sentiment Analysis</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center">
        <div className={clsx(
          "w-32 h-32 rounded-full flex flex-col items-center justify-center border-[3px] mb-4 shadow-lg relative",
          colors,
          "animate-pulse"
        )}>
          <span className="text-2xl font-bold capitalize drop-shadow-md">{label}</span>
          {/* Glow effect */}
          <div className={clsx(
            "absolute inset-0 rounded-full opacity-20 blur-xl",
            barColor
          )}></div>
        </div>
        
        {/* Confidence Bar */}
        <div className="w-full max-w-[200px] mb-3">
          <div className="h-1.5 bg-bg-main rounded-full overflow-hidden">
            <div 
              className={clsx("h-full rounded-full transition-all duration-500", barColor)}
              style={{ width: `${confidencePercent}%` }}
            ></div>
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-1">Confidence</p>
          <p className="text-2xl font-mono text-text-primary">{confidencePercent}%</p>
        </div>

        {/* Mini Sentiment Scale */}
        <div className="w-full mt-6 space-y-3">
          {/* Positive */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-muted w-20">Positive</span>
            <div className="flex-1 bg-slate-700 h-2 rounded overflow-hidden">
              <div 
                className="bg-green-500 h-2 rounded transition-all duration-500"
                style={{ width: `${positivePercent}%` }}
              ></div>
            </div>
            <span className="text-sm text-text-primary w-10 text-right font-mono">{positivePercent}%</span>
          </div>

          {/* Neutral */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-muted w-20">Neutral</span>
            <div className="flex-1 bg-slate-700 h-2 rounded overflow-hidden">
              <div 
                className="bg-amber-500 h-2 rounded transition-all duration-500"
                style={{ width: `${neutralPercent}%` }}
              ></div>
            </div>
            <span className="text-sm text-text-primary w-10 text-right font-mono">{neutralPercent}%</span>
          </div>

          {/* Negative */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-muted w-20">Negative</span>
            <div className="flex-1 bg-slate-700 h-2 rounded overflow-hidden">
              <div 
                className="bg-red-500 h-2 rounded transition-all duration-500"
                style={{ width: `${negativePercent}%` }}
              ></div>
            </div>
            <span className="text-sm text-text-primary w-10 text-right font-mono">{negativePercent}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sentiment;
