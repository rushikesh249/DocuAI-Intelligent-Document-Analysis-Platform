"""
Entry point wrapper — satisfies the HCL hackathon requirement of src/main.py.

This re-exports the FastAPI app from the main application package.
Run with: uvicorn src.main:app --reload
"""

import sys
from pathlib import Path

# Add project root to sys.path so that `app.*` imports work
project_root = str(Path(__file__).resolve().parent.parent)
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from app.main import app  # noqa: E402, F401

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("src.main:app", host="0.0.0.0", port=8000, reload=True)
