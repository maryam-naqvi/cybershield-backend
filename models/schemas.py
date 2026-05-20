from pydantic import BaseModel
from typing import Optional, List, Any

# ── INPUT MODELS ─────────────────────────────────────

class AnalyzeRequest(BaseModel):
    text: str
    source: Optional[str] = "manual_input"
    
    class Config:
        json_schema_extra = {
            "example": {
                "text": "BISP Alert: Your PKR 25,000 subsidy approved. Claim: bisp-help-pk.xyz Contact: 0312-1234567",
                "source": "whatsapp_forward"
            }
        }

# ── AGENT OUTPUT MODELS ───────────────────────────────

class AgentTrace(BaseModel):
    agent: str
    status: str
    log: str
    output: Optional[dict] = None
    model_config = {"extra": "allow"}

class ExtractedEvidence(BaseModel):
    phone_numbers: List[str] = []
    urls: List[str] = []
    account_numbers: List[str] = []
    claimed_identity: Optional[str] = None
    financial_amount: Optional[str] = None
    confidence: float = 0.0
    model_config = {"extra": "allow"}

class ThreatNarrative(BaseModel):
    severity_score: int
    risk_level: str
    pattern_match: str
    victim_impact: str
    narrative: str
    recommended_actions: List[str]
    model_config = {"extra": "allow"}

class ActionResult(BaseModel):
    action_type: str
    target: str
    before_state: str
    after_state: str
    api_response: dict
    confirmation_id: str
    model_config = {"extra": "allow"}

# ── FINAL RESPONSE MODEL ──────────────────────────────

class AnalyzeResponse(BaseModel):
    case_id: str
    status: str
    agent_trace: List[AgentTrace]
    extracted_evidence: Optional[ExtractedEvidence] = None
    threat_narrative: Optional[ThreatNarrative] = None
    actions_executed: List[ActionResult] = []
    citizen_summary: str
    processing_time_ms: int
    model_config = {"extra": "allow"}