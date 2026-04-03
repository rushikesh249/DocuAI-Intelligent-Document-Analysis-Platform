import React from 'react';
import { FileUp, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';

const Home = () => {
  return (
    <div className="text-center mb-12">
      <div className="inline-flex items-center justify-center p-3 bg-brand-blue/10 rounded-full mb-4">
        <FileText className="w-8 h-8 text-brand-blue" />
      </div>
      <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-brand-blue to-brand-indigo bg-clip-text text-transparent">
        AI Document Analyzer
      </h1>
      <p className="text-lg text-text-muted max-w-2xl mx-auto">
        Extract insights, recognize financial entities, and understand document sentiment instantly with our enterprise-grade AI extraction engine.
      </p>

      <div className="flex flex-wrap justify-center gap-6 mt-8">
        <div className="flex items-center text-sm text-text-muted">
          <CheckCircle2 className="w-4 h-4 text-status-success mr-2" />
          Supports PDF, DOCX, Images
        </div>
        <div className="flex items-center text-sm text-text-muted">
          <CheckCircle2 className="w-4 h-4 text-status-success mr-2" />
          OCR Fallback Included
        </div>
        <div className="flex items-center text-sm text-text-muted">
          <ShieldAlert className="w-4 h-4 text-brand-indigo mr-2" />
          Secure API
        </div>
      </div>
    </div>
  );
};

export default Home;
