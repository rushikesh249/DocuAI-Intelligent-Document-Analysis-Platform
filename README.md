<!-- Header Badges -->
<div align="center">

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Groq](https://img.shields.io/badge/Groq-FF6B35?style=for-the-badge&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square)
![Hackathon](https://img.shields.io/badge/HCL%20Hackathon-2026-blueviolet?style=flat-square)

# 🧠 Data Extraction API

### _Intelligent Document Analysis Platform_

**Transform any document into structured intelligence — in under 8 seconds.**

[🚀 Live Demo](https://docu-ai-intelligent-document-analys.vercel.app/) · [📖 API Docs](https://docuai-intelligent-document-analysis-platform-production.up.railway.app/docs) · [🐛 Report Bug](https://github.com/rushikesh249/DocuAI-Intelligent-Document-Analysis-Platform/issues)

</div>

---

## Description

DocuAI is an AI-powered document intelligence platform that extracts, analyses, and summarises content from various document formats (PDF, DOCX, image with text). The system leverages Groq LLM (LLaMA 3) to understand document structure and automatically extract key information including named entities, monetary amounts, dates, and sentiment.

**Strategy:** Documents are received as Base64-encoded strings via a REST API, decoded and parsed using format-specific extractors (PyMuPDF for PDF, python-docx for DOCX, and Tesseract for images), then processed through the LLaMA 3.1-8B model on Groq for intelligent analysis — all in a single synchronous document pipeline.

---

## 🚀 Live Deployment

The platform is deployed and fully operational at the following locations:

*   **Frontend (Static Dashboard):** [https://docu-ai-intelligent-document-analys.vercel.app/](https://docu-ai-intelligent-document-analys.vercel.app/)
*   **Backend (Inference API):** [https://docuai-intelligent-document-analysis-platform-production.up.railway.app](https://docuai-intelligent-document-analysis-platform-production.up.railway.app)
*   **API Documentation (Swagger):** [https://docuai-intelligent-document-analysis-platform-production.up.railway.app/docs](https://docuai-intelligent-document-analysis-platform-production.up.railway.app/docs)

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Language/Framework** | Python 3.10+, FastAPI |
| **Frontend** | React 18, Tailwind CSS, Vite |
| **AI / LLM** | Groq Cloud API (LLaMA 3 — `llama-3.1-8b-instant`) |
| **PDF Extraction** | PyMuPDF (fitz) |
| **DOCX Extraction** | python-docx |
| **OCR** | Tesseract (pytesseract) + Google Cloud Vision API fallback |
| **HTTP Client** | httpx (async) |
| **Validation** | Pydantic |
| **Server** | Uvicorn (ASGI) |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         DocuAI Pipeline                      │
│                                                              │
│  ┌──────────┐    ┌────────────┐    ┌──────────────────────┐ │
│  │  Upload   │───▶│ Extraction │───▶│     AI Processing    │ │
│  │ JSON body │    │            │    │                      │ │
│  │ (Base64)  │    │ PyMuPDF    │    │  Groq LLM (LLaMA 3) │ │
│  └──────────┘    │ python-docx│    │  ├─ Summarization    │ │
│                  │ Tesseract  │    │  ├─ Entity Extraction │ │
│                  │ OCR Fallbk │    │  └─ Sentiment Analys │ │
│                  └────────────┘    └──────────┬───────────┘ │
│                                               │              │
│  ┌──────────┐    ┌────────────┐    ┌──────────▼───────────┐ │
│  │  Output  │◀───│ Validation │◀───│     JSON Response    │ │
│  │ JSON API │    │ (Pydantic) │    │  {status, summary,   │ │
│  └──────────┘    └────────────┘    │  entities, sentiment}│ │
│                                    └──────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

The system is built as a synchronous FastAPI backend that natively handles Base64 data. Depending on the `fileType`, it routes the decoded bytes to the appropriate parser, falls back to OCR if text is sparse, and injects the raw text into a strict LLaMA 3 prompt template to guarantee a deterministic JSON layout.

---

## Setup Instructions

### Prerequisites

- Python `3.10+`
- Node.js `18+` and npm
- Tesseract OCR ([Install guide](https://github.com/tesseract-ocr/tesseract))
- A valid **Groq API Key** from [console.groq.com](https://console.groq.com)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/docuai.git
cd docuai
```

### 2. Install dependencies

```bash
# Create and activate virtual environment
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Set environment variables

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
API_KEY=your_secret_x_api_key_here
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_VISION_KEY=your-vision-api-key    # optional OCR fallback
```

### 4. Run the application

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

✅ API is now running at: `http://localhost:8000`
📄 Swagger Docs: `http://localhost:8000/docs`

### 5. Frontend (Optional)

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend is now running at: `http://localhost:5173`

---

## Approach

### How we extract summary, entities, and analyze sentiment

1. **Text Extraction:**
   - **PDF:** PyMuPDF (`fitz`) extracts text page-by-page preserving layout structure
   - **DOCX:** `python-docx` parses paragraphs directly from the document XML
   - **Images:** Tesseract OCR converts image text to string; if extraction yields < 50 characters, we fallback to Google Cloud Vision API for better accuracy

2. **AI Analysis (Summarization + NER + Sentiment):**
   - Extracted text is sent to **Groq LLM (LLaMA 3 `llama-3.1-8b-instant`)** via a structured prompt
   - The prompt instructs the model to return **strict JSON** with:
     - `summary` — 2-3 sentence document summary
     - `entities` — names, organizations, dates, monetary amounts
     - `sentiment` — Positive / Neutral / Negative classification
   - Temperature is set to `0` for deterministic, reproducible output

3. **Post-Processing & Validation:**
   - Entity deduplication and whitespace normalization
   - Cross-referencing extracted entities against the original text to remove hallucinations
   - Monetary amount normalization (comma removal)
   - Schema validation ensures every response conforms to the required JSON structure
   - Invalid responses gracefully fall back to a safe empty response

---

## 📡 API Usage

### Authentication

All endpoints require the `x-api-key` header for security.

> [!TIP]
> **For Hackathon Judges:** Use the following test API key to try the endpoints via cURL or Postman:
> `Rushikesh123`

```
x-api-key: Rushikesh123
```

Requests without a valid API key are rejected with `401 Unauthorized`.

---

### `POST /api/document-analyze` — Analyze a Document

**cURL Example:**

```bash
curl -X POST https://docuai-intelligent-document-analysis-platform-production.up.railway.app/api/document-analyze \
  -H "Content-Type: application/json" \
  -H "x-api-key: Rushikesh123" \
  -d '{
    "fileName": "sample1.pdf",
    "fileType": "pdf",
    "fileBase64": "JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PC9UeXBlIC9QYWdl..."
  }'
```

### Request Body Fields

| Field | Description |
|---|---|
| `fileName` | Uploaded file name |
| `fileType` | `pdf` / `docx` / `image` |
| `fileBase64` | Base64-encoded file content |

---

### ✅ Success Response (`200 OK`)

```json
{
  "status": "success",
  "fileName": "sample1.pdf",
  "summary": "This document is an invoice issued by ABC Pvt Ltd to Ravi Kumar on 10 March 2026 for an amount of ₹10,000.",
  "entities": {
    "names": ["Ravi Kumar"],
    "dates": ["10 March 2026"],
    "organizations": ["ABC Pvt Ltd"],
    "amounts": ["₹10,000"]
  },
  "sentiment": "Neutral"
}
```

### Response Field Explanation

| Field | Meaning |
|---|---|
| `status` | `success` or `error` |
| `fileName` | Uploaded file name |
| `summary` | AI-generated summary of the document content |
| `entities` | Key information extracted from the document |
| `sentiment` | `Positive` / `Neutral` / `Negative` |

---

### ❌ Error Responses

| Status Code | Reason |
|---|---|
| `401 Unauthorized` | Missing or invalid `x-api-key` |
| `400 Bad Request` | Unsupported file type or invalid Base64 |
| `500 Internal Server Error` | AI inference or extraction failure |

---

### `GET /health` — Health Check

```bash
curl -X GET http://localhost:8000/health
```

```json
{ "status": "ok" }
```

---

## 🤖 AI Tools Used

> ⚠️ **Mandatory Disclosure** — The following AI tools were used during development and runtime:

| Tool | Role | Usage |
|---|---|---|
| **Groq (LLaMA 3)** | Core AI Inference Engine | Powers real-time summarization, named entity recognition, and sentiment analysis at runtime |
| **ChatGPT (OpenAI)** | Development Assistance | Assisted in prompt engineering, debugging, architecture decisions, and code review during development |

### How Groq Powers DocuAI

- **Model**: `llama-3.1-8b-instant` via Groq Cloud API
- **Why Groq**: Chosen for its industry-leading inference speed (tokens/second), enabling sub-8s total processing time
- **Prompt Design**: Structured system prompts enforce strict JSON output for deterministic, parseable responses

---

## 📁 Project Structure

```
your-repo/
├── README.md                   # This file
├── src/
│   └── main.py                 # Entry point (wrapper)
├── app/
│   ├── main.py                 # FastAPI app configuration
│   ├── config/
│   │   └── settings.py         # Environment config & constants
│   ├── routes/
│   │   └── analyze.py          # POST /api/document-analyze endpoint
│   ├── services/
│   │   ├── parser.py           # Text extraction (PDF/DOCX/Image)
│   │   ├── ocr.py              # Google Vision OCR fallback
│   │   ├── ai.py               # Groq LLM integration
│   │   ├── postprocess.py      # Entity cleaning & normalization
│   │   └── validator.py        # Response schema validation
│   └── utils/
│       └── helpers.py          # Shared utilities & fallback response
├── frontend/                   # React + Tailwind CSS dashboard
├── requirements.txt            # Python dependencies
└── .env.example                # Environment variables template
```

---

## ⚠️ Known Limitations

- 📄 **Max File Size**: Base64 payload limit depends on server config
- 🌐 **Language Support**: Optimized for English; multilingual support is limited
- 🖼️ **OCR Accuracy**: Heavily degraded or handwritten documents may reduce extraction quality

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">

**Built with ❤️ for HCL Hackathon 2026**

_DocuAI — Because reading documents is a machine's job._

</div>
