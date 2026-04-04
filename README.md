<div align="center">

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Groq](https://img.shields.io/badge/Groq-FF6B35?style=for-the-badge&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
![Status](https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square)
![Hackathon](https://img.shields.io/badge/HCL%20Hackathon-2026-blueviolet?style=flat-square)

# Data Extraction API

### _Intelligent Document Analysis Platform_

**Transform any document into structured intelligence — in under 8 seconds.**

</div>

---

# Setup and usage instructions

For detailed documentation on how to use the API, including cURL examples and authentication details, please refer to the [API Usage](#-api-usage-example-curl) section below.

# Source code

The complete source code for the platform, including the FastAPI backend and React frontend, is available in this repository.

# Python dependencies

- **FastAPI**: Web framework
- **PyMuPDF (fitz)**: PDF processing
- **python-docx**: DOCX processing
- **pytesseract**: OCR processing
- **httpx**: Async HTTP client
- **Pydantic**: Data validation
- **Uvicorn**: ASGI server

# Environment variables template

```env
API_KEY=your_secret_x_api_key_here
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_VISION_KEY=your-vision-api-key
```

---

## Description
DocuAI is an AI-powered document intelligence platform that extracts, analyses, and summarises content from various document formats (PDF, DOCX, image with text). The system leverages Groq LLM (LLaMA 3) to understand document structure and automatically extract key information including named entities, monetary amounts, dates, and sentiment.

---

## 🏗️ System Architecture

### Pipeline Diagram

```text
+----------------+      +-------------------+      +------------------+
| Document Input |      | Extraction Layer  |      |  Groq AI Engine  |
| (PDF/DOCX/IMG) | ===> | (PyMuPDF/Tesseract| ===> | (LLaMA 3.1-8B)   |
+----------------+      +---------+---------+      +--------+---------+
                                  |                         |
                                  v                         v
                        +-------------------+      +------------------+
                        | Validation Layer  |      |   Final Output   |
                        | (Pydantic/Ground) | <=== | (Structured JSON)|
                        +---------+---------+      +--------+---------+
                                  |                         |
                                  +-------------------------+
                                            |
                                            v
                              { "summary": "...", 
                                "entities": [...], 
                                "sentiment": "..." }
```
- **Extraction:** Natively parses PDF via PyMuPDF, DOCX via python-docx, and Images via Tesseract OCR to ensure raw text fidelity regardless of input format.
- **AI Engine:** Leverages the **Groq LPU Inference Engine** running **LLaMA 3.1-8B** to perform semantic understanding, summarization, and named entity recognition at sub-second speeds.
- **Validation:** Implements strict **Pydantic schema validation** coupled with a custom **Text-Grounding** algorithm to verify that extracted entities exist in the source document, eliminating AI hallucinations.
- **Output:** Delivers deterministic, high-quality **Structured JSON** built for enterprise integration.

### Request Flow
**User** → **React Frontend** → **POST /api/document-analyze** → **FastAPI** → **Extraction** → **Groq AI** → **Validation** → **JSON Response** → **UI Display**

---

## Tech Stack
- **Language/Framework:** Python 3.10+, FastAPI
- **Frontend:** React 18, Tailwind CSS, Vite
- **LLM/AI Models:** Groq Cloud API (LLaMA 3 — `llama-3.1-8b-instant`)
- **Key Libraries:** PyMuPDF (fitz), python-docx, Tesseract (pytesseract), Pydantic

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/rushikesh249/DocuAI-Intelligent-Document-Analysis-Platform.git
cd DocuAI-Intelligent-Document-Analysis-Platform
```

### 2. Install dependencies
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Set environment variables
Copy the `.env.example` file to `.env` and fill in your credentials.
```bash
cp .env.example .env
```

### 4. Run the application
```bash
uvicorn src.main:app --host 0.0.0.0 --port 8000
```

---

## Approach

### Data Extraction Strategy
- **Summary Extraction:**
  - We utilize format-specific libraries (PyMuPDF for PDF, python-docx for DOCX) to extract raw text content.
  - For images, we use a localized Tesseract OCR engine.
  - The raw text is passed to **LLaMA 3.1-8B** via the Groq LPU engine. We use a deterministic system prompt to generate a 2-3 sentence summary that focuses on the primary purpose and outcomes mentioned in the document.

- **Entity Extraction:**
  - We implement **Named Entity Recognition (NER)** using few-shot prompting techniques with LLaMA 3.
  - The model is instructed to output a strict JSON array for `names`, `organizations`, `dates`, and `amounts`.
  - **Validation:** We perform a post-processing "Text-Grounding" check where every extracted entity is cross-referenced against the original document text to eliminate hallucinations.

- **Sentiment Analysis:**
  - Sentiment is analyzed by evaluating the tone, language intensity, and subjective markers in the extracted text.
  - The model classifies the overall document as either **Positive**, **Neutral**, or **Negative**.
  - We use a flattened normalization layer in our post-processing service to ensure the response matches the case-sensitive HCL specification.

---

## 🚀 Live Deployment

The platform is deployed and fully operational at:
- **Vercel Frontend:** [https://docu-ai-intelligent-document-analys.vercel.app/](https://docu-ai-intelligent-document-analys.vercel.app/)

---

## 🔑 Test API Key for Judges

To test the API directly via cURL or Postman, use the following key in the `x-api-key` header:
- **Key:** `Rushikesh123`

---

## 📡 API Usage Example (cURL)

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

### ✅ Success Response (200 OK)
```json
{
  "status": "success",
  "fileName": "sample1.pdf",
  "summary": "This document is an invoice issued by ABC Pvt Ltd to Ravi Kumar on 10 March 2026 for an amount of ₹10,000.",
  "entities": {
    "names": ["Ravi Kumar"],
    "organizations": ["ABC Pvt Ltd"],
    "dates": ["10 March 2026"],
    "amounts": ["₹10,000"]
  },
  "sentiment": "Neutral"
}
```

### ❌ Error Responses
| Status Code | Reason |
|---|---|
| 401 Unauthorized | Missing or invalid x-api-key |
| 415 Unsupported Media Type | File format not supported |
| 422 Unprocessable Entity | Empty or corrupted file |
| 500 Internal Server Error | AI inference or extraction failure |

---

## 🤖 AI Tools Used
- **Groq (LLaMA 3)**: Primary inference engine for summarization, entity extraction, and sentiment analysis.
- **ChatGPT (OpenAI)**: Used for prompt engineering, debugging, and drafting technical documentation.

---

## 📁 Project Folder Structure
```
DocuAI/
├── README.md                   # Project documentation and HCL spec
├── requirements.txt            # Project dependencies
├── .env.example                # Environment variable template
├── src/
│   └── main.py                 # Mandatory HCL entry point wrapper
├── app/
│   ├── routes/
│   │   └── analyze.py          # FastAPI analysis endpoint logic
│   ├── services/
│   │   ├── parser.py           # Multi-format text extraction (PDF/DOCX/OCR)
│   │   ├── ai_service.py       # Groq AI implementation (Llama 3)
│   │   └── postprocess.py      # Entity grounding and schema normalization
│   └── config/
│       └── settings.py         # Global app configuration and env loading
└── frontend/
    ├── src/
    │   ├── components/         # Reusable UI dashboard components
    │   ├── pages/              # Main view containers
    │   └── App.jsx             # React entry point and state management
    ├── package.json            # Vite/Frontend dependencies
    └── vite.config.js          # Vite build configuration
```

---

## 📄 License
This project is licensed under the MIT License.

---

<div align="center">

**Built with ❤️ for HCL Hackathon 2026**

_DocuAI — Because reading documents is a machine's job._

</div>
