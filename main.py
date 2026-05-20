from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
import os
from dotenv import load_dotenv

from models.schemas import AnalyzeRequest
from agents.pipeline import run_full_pipeline
from mock_apis import telecom, banking, dns

load_dotenv()
logger = logging.getLogger(__name__)

# ── APP SETUP ─────────────────────────────────────────
app = FastAPI(
    title="CyberShield API",
    description="Pakistan AI-powered Cyber Scam Intelligence System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── REGISTER MOCK API ROUTERS ─────────────────────────
app.include_router(
    telecom.router,
    prefix="/api/v1/telecom",
    tags=["Telecom Mock API"]
)
app.include_router(
    banking.router,
    prefix="/api/v1/banking",
    tags=["Banking Mock API"]
)
app.include_router(
    dns.router,
    prefix="/api/v1/dns",
    tags=["DNS Mock API"]
)

# ── HEALTH CHECK ──────────────────────────────────────
@app.get("/", tags=["System"])
async def root():
    return {
        "system": "CyberShield",
        "status": "ONLINE",
        "version": "1.0.0",
        "description": "Pakistan Autonomous Cyber Scam Intelligence Agent"
    }

@app.get("/health", tags=["System"])
async def health():
    gemini_key = os.getenv("GEMINI_API_KEY")
    return {
        "status": "healthy",
        "gemini_configured": bool(gemini_key),
        "agents": ["A0-Triage", "A1-OSINT", "A2-Analyst", "A3-Defender"],
        "mock_apis": ["telecom", "banking", "dns"]
    }

# ── MOCK DATA ENDPOINT ────────────────────────────────
@app.get("/api/mock-reports", tags=["Demo Data"])
async def get_mock_reports():
    """
    Serves mock scam reports dynamically.
    Per hackathon rules: mock data served via API, not static file.
    """
    return {
        "total": 3,
        "reports": [
            {
                "id": "RPT-001",
                "source": "WhatsApp Forward",
                "type": "FAKE_GOVERNMENT_SCHEME",
                "text": "BISP Alert: Your PKR 25,000 subsidy has been approved. Claim now: bisp-help-pk.xyz Contact: 0312-1234567"
            },
            {
                "id": "RPT-002",
                "source": "Twitter/X",
                "type": "FINANCIAL_PHISHING",
                "text": "SCAM ALERT!! Fake Easypaisa agent called from 0345-9876543 saying my account is blocked. Sent link: easypaisa-verify-pk.com DO NOT CLICK. Lost PKR 15,000"
            },
            {
                "id": "RPT-003",
                "source": "FIA Complaint",
                "type": "SIM_SWAP_FRAUD",
                "text": "Jazz customer service call from 0311-1234567. Said my SIM will be blocked unless I do recharge of 1500rs. Said my account: EP03XX-XXXXXX needs verification."
            }
        ]
    }

# ── MAIN ANALYZE ENDPOINT ─────────────────────────────
@app.post("/analyze", tags=["Core Pipeline"])
async def analyze_report(request: AnalyzeRequest):
    """
    MAIN ENDPOINT: Runs the full 4-agent pipeline.
    
    Flow: Input → Agent0(Triage) → Agent1(OSINT) → 
          Agent2(Analyst) → Agent3(Defender) → Actions
    """
    
    if not request.text or len(request.text.strip()) < 10:
        raise HTTPException(
            status_code=400,
            detail="Input text too short. Minimum 10 characters required."
        )
    
    if len(request.text) > 5000:
        raise HTTPException(
            status_code=400,
            detail="Input text too long. Maximum 5000 characters."
        )
    
    try:
        logger.info(f"New analysis request from source: {request.source}")
        
        # NOTE: run_full_pipeline is synchronous right now, wrapping in a try-catch is fine
        result = run_full_pipeline(
            input_text=request.text,
            source=request.source or "api"
        )
        
        return result
        
    except Exception as e:
        logger.error(f"Pipeline error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Analysis pipeline error: {str(e)}"
        )

# ── RUN SERVER ────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=True
    )
