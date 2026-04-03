import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const UploadBox = ({ onFileSelect }) => {
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const onDrop = useCallback((acceptedFiles, fileRejections) => {
    setError('');
    if (fileRejections.length > 0) {
      const rejection = fileRejections[0];
      if (rejection.errors[0]?.code === 'file-too-large') {
        setError('File is larger than 10MB limit.');
      } else {
        setError('Unsupported file format.');
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
    },
    maxFiles: 1,
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        {...getRootProps()} 
        className={clsx(
          "relative grid place-items-center p-12 border-2 border-dashed rounded-card transition-all duration-200 cursor-pointer",
          isDragActive ? "border-brand-blue bg-brand-blue/5" : "border-border hover:border-text-muted hover:bg-bg-card/50",
          selectedFile ? "bg-bg-card/30" : "bg-bg-card/10"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center text-center">
          {selectedFile ? (
            <>
               <File className="w-12 h-12 text-brand-blue mb-4" />
               <p className="text-text-primary font-medium text-base mb-1">{selectedFile.name}</p>
               <p className="text-text-muted text-xs">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
               <p className="text-brand-blue text-sm mt-4 font-medium hover:underline cursor-pointer">Click to replace file</p>
            </>
          ) : (
            <>
              <div className="p-4 bg-bg-card rounded-full shadow-lg mb-4">
                <UploadCloud className="w-8 h-8 text-brand-indigo" />
              </div>
              <p className="text-lg font-medium text-text-primary mb-2">
                {isDragActive ? "Drop the file here" : "Drag & drop your document"}
              </p>
              <p className="text-sm text-text-muted mb-6">
                or click to browse from your computer
              </p>
              <div className="flex gap-2 text-xs text-text-muted uppercase tracking-wider font-semibold">
                <span className="px-2 py-1 bg-bg-card rounded">PDF</span>
                <span className="px-2 py-1 bg-bg-card rounded">DOCX</span>
                <span className="px-2 py-1 bg-bg-card rounded">PNG/JPG</span>
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center text-status-warning text-sm bg-status-warning/10 p-3 rounded-lg">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}
    </div>
  );
};

export default UploadBox;
