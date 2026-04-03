import React, { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import Home from './components/Home';
import UploadBox from './components/UploadBox';
import Loader from './components/Loader';
import SkeletonLoader from './components/SkeletonLoader';
import SummaryCard from './components/SummaryCard';
import Entities from './components/Entities';
import Sentiment from './components/Sentiment';
import ErrorState from './components/ErrorState';
import { analyzeDocument } from './services/api';

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentFile, setCurrentFile] = useState(null);
  const [rawData, setRawData] = useState(null);

  const handleFileSelect = async (file) => {
    setCurrentFile(file);
    await processFile(file);
  };

  const processFile = async (file) => {
    setLoading(true);
    setErrorMsg('');
    setResult(null);

    try {
      const data = await analyzeDocument(file);
      setResult(data);
      setRawData(data);
    } catch (error) {
      if (error.response?.status === 401) {
        setErrorMsg('Invalid or missing API key. Please check your credentials.');
      } else if (error.response?.status === 400) {
        setErrorMsg(error.response?.data?.detail || 'Unsupported file type.');
      } else {
        setErrorMsg('Analysis failed due to a server error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (currentFile) processFile(currentFile);
  };

  const handleDownloadJSON = () => {
    if (!rawData) return;
    
    const jsonString = JSON.stringify(rawData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analysis-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    if (!rawData) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Document Analysis Report', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Divider line
    doc.setLineWidth(0.5);
    doc.line(20, yPosition, pageWidth - 20, yPosition);
    yPosition += 15;

    // Summary Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SUMMARY', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const summaryLines = doc.splitTextToSize(rawData.summary || 'No summary available', pageWidth - 40);
    doc.text(summaryLines, 20, yPosition);
    yPosition += (summaryLines.length * 6) + 10;

    // Entities Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('ENTITIES', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');

    // Names
    const names = rawData.entities?.names || [];
    if (names.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Names:', 20, yPosition);
      yPosition += 7;
      doc.setFont('helvetica', 'normal');
      doc.text(names.join(', '), 25, yPosition);
      yPosition += 10;
    }

    // Organizations
    const organizations = rawData.entities?.organizations || [];
    if (organizations.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Organizations:', 20, yPosition);
      yPosition += 7;
      doc.setFont('helvetica', 'normal');
      doc.text(organizations.join(', '), 25, yPosition);
      yPosition += 10;
    }

    // Dates
    const dates = rawData.entities?.dates || [];
    if (dates.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Dates:', 20, yPosition);
      yPosition += 7;
      doc.setFont('helvetica', 'normal');
      doc.text(dates.join(', '), 25, yPosition);
      yPosition += 10;
    }

    // Amounts
    const amounts = rawData.entities?.amounts || [];
    if (amounts.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text('Amounts:', 20, yPosition);
      yPosition += 7;
      doc.setFont('helvetica', 'normal');
      doc.text(amounts.join(', '), 25, yPosition);
      yPosition += 10;
    }

    // Check if we need a new page for sentiment
    if (yPosition > 200) {
      doc.addPage();
      yPosition = 20;
    }

    // Sentiment Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SENTIMENT', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const sentimentLabel = rawData.sentiment?.label || 'Neutral';
    const sentimentConfidence = ((rawData.sentiment?.confidence || 0) * 100).toFixed(1) + '%';
    
    doc.text(`Label: ${sentimentLabel}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Confidence: ${sentimentConfidence}`, 20, yPosition);

    // Save the PDF
    doc.save(`analysis-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-primary p-6 md:p-12 font-sans selection:bg-brand-blue/30 overflow-x-hidden">
      
      <main className="max-w-5xl mx-auto">
        {!result && !loading && !errorMsg && <Home />}
        
        <UploadBox onFileSelect={handleFileSelect} />

        {loading && <SkeletonLoader />}

        {errorMsg && <ErrorState message={errorMsg} onRetry={handleRetry} />}

        {result && !loading && (
          <div className="mt-12 animate-in fade-in slide-in-from-bottom-6 duration-500">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-text-primary to-text-muted bg-clip-text text-transparent">Analysis Results</h2>
              <div className="flex gap-3">
                <button 
                  onClick={handleDownloadJSON}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-blue bg-brand-blue/10 hover:bg-brand-blue/20 border border-brand-blue/20 rounded-lg transition-all duration-200"
                  title="Export analysis data as JSON"
                >
                  <Download className="w-4 h-4" />
                  Export JSON
                </button>
                <button 
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-brand-blue bg-brand-blue/10 hover:bg-brand-blue/20 border border-brand-blue/20 rounded-lg transition-all duration-200"
                  title="Export analysis report as PDF"
                >
                  <FileText className="w-4 h-4" />
                  Export PDF
                </button>
                <button 
                  onClick={() => {
                    setResult(null);
                    setCurrentFile(null);
                    setRawData(null);
                  }}
                  className="text-sm text-brand-blue hover:text-brand-indigo font-medium transition-colors"
                >
                  Upload another document
                </button>
              </div>
            </div>
            
            <SummaryCard summary={result.summary} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="md:col-span-2">
                <Entities entities={result.entities} />
              </div>
              <div className="md:col-span-1">
                <Sentiment sentiment={result.sentiment} />
              </div>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}

export default App;
