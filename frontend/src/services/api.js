import axios from 'axios';

const API_KEY = import.meta.env.VITE_API_KEY || 'Rushikesh123';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'x-api-key': API_KEY,
    'Content-Type': 'application/json',
  },
});

/**
 * Convert a File object to a Base64 string.
 */
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove the data URL prefix (e.g., "data:application/pdf;base64,")
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Determine fileType from the file's MIME type.
 */
const getFileType = (file) => {
  const mime = file.type || '';
  if (mime === 'application/pdf') return 'pdf';
  if (mime.includes('wordprocessingml') || mime.includes('docx')) return 'docx';
  if (mime.startsWith('image/')) return 'image';
  // Fallback: check extension
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  return 'image';
};

/**
 * Analyze a document via the /api/document-analyze endpoint.
 * Sends file as Base64-encoded JSON body per HCL spec.
 */
export const analyzeDocument = async (file) => {
  const fileBase64 = await fileToBase64(file);
  const fileType = getFileType(file);

  const response = await api.post('/api/document-analyze', {
    fileName: file.name,
    fileType: fileType,
    fileBase64: fileBase64,
  });

  return response.data;
};
