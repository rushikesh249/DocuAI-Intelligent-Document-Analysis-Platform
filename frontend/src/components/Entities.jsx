import React from 'react';
import { LayoutGrid } from 'lucide-react';
import clsx from 'clsx';

const EntityGroup = ({ title, items, colorClass, mono = false }) => {
  if (!items || items.length === 0) {
    return (
      <div className="mb-6 last:mb-0">
        <h3 className="text-xs uppercase tracking-wider font-semibold text-text-muted mb-3">
          {title} (0)
        </h3>
        <p className="text-text-muted text-sm italic">None detected</p>
      </div>
    );
  }

  // Format amounts with currency symbol
  const formatAmount = (item, isAmount) => {
    if (isAmount && title === 'Amounts') {
      // Check if already has a currency symbol
      if (/^[₹$€£¥]/.test(item)) return item;
      return `$ ${item}`;
    }
    return item;
  };

  // Check if this is an outlined style (for Organizations)
  const isOutlined = colorClass.includes('outlined');

  return (
    <div className="mb-6 last:mb-0">
      <h3 className="text-xs uppercase tracking-wider font-semibold text-text-muted mb-3">
        {title} ({items.length})
      </h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <span 
            key={idx} 
            className={clsx(
              "px-3 py-1.5 rounded-lg text-sm border shadow-sm transition-all duration-200 hover:scale-105 hover:shadow-md", 
              colorClass,
              mono && "font-mono text-[13px]",
              isOutlined && "bg-transparent"
            )}
          >
            {formatAmount(item, title === 'Amounts')}
          </span>
        ))}
      </div>
    </div>
  );
};

const Entities = ({ entities }) => {
  const { names, organizations, dates, amounts } = entities || {};

  return (
    <div className="bg-bg-card p-6 rounded-card border border-border h-full flex flex-col">
      <div className="flex items-center mb-6 border-b border-border pb-4">
        <div className="p-2 bg-text-muted/10 rounded-lg mr-3">
          <LayoutGrid className="w-5 h-5 text-text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">Detected Entities</h2>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <EntityGroup 
          title="Names" 
          items={names} 
          colorClass="bg-brand-blue/10 text-brand-blue border-brand-blue/20 filled" 
        />
        <div className="mt-6"></div>
        <EntityGroup 
          title="Organizations" 
          items={organizations} 
          colorClass="border-brand-indigo text-brand-indigo hover:bg-brand-indigo/10 outlined" 
        />
        <div className="mt-6"></div>
        <EntityGroup 
          title="Dates" 
          items={dates} 
          colorClass="bg-status-warning/10 text-status-warning border-status-warning/20" 
          mono={true}
        />
        <div className="mt-6"></div>
        <EntityGroup 
          title="Amounts" 
          items={amounts} 
          colorClass="bg-status-success/10 text-status-success border-status-success/20" 
          mono={true}
        />
      </div>
    </div>
  );
};

export default Entities;
