import google.generativeai as genai
import logging
import uuid
import time
import os
from datetime import datetime
from dotenv import load_dotenv

from agents.agent0_triage import run_agent0
from agents.agent1_osint import run_agent1
from agents.agent2_analyst import run_agent2
from agents.agent3_defender import run_agent3

load_dotenv()

# ── LOGGING SETUP ─────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(message)s',
    handlers=[
        logging.FileHandler('logs/agent_trace.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# ── GEMINI SETUP ──────────────────────────────────────
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel('gemini-2.0-flash')

def run_full_pipeline(input_text: str, source: str = "manual") -> dict:
    """
    Runs the complete 4-agent CyberShield pipeline.
    Returns full analysis with agent traces and executed actions.
    """
    
    start_time = time.time()
    case_id = f"CS-{datetime.now().strftime('%Y%m%d')}-{str(uuid.uuid4())[:6].upper()}"
    
    logger.info(f"{'='*60}")
    logger.info(f"NEW CASE: {case_id}")
    logger.info(f"Source: {source}")
    logger.info(f"Input: {input_text[:150]}...")
    logger.info(f"{'='*60}")
    
    agent_trace = []
    
    # ════════════════════════════════════════════════
    # AGENT 0 — TRIAGE ORCHESTRATOR
    # ════════════════════════════════════════════════
    logger.info("[PIPELINE] Step 1/4 — Agent 0: Triage Orchestrator")
    
    a0_result = run_agent0(model, input_text)
    
    agent_trace.append({
        "agent": "A0",
        "name": "Triage Orchestrator",
        "status": "ROUTED" if a0_result["success"] else "FAILED",
        "log": a0_result["log"],
        "output": a0_result["data"]
    })
    
    if not a0_result["success"]:
        return build_error_response(case_id, agent_trace, "Triage failed")
    
    triage_data = a0_result["data"]
    
    # ════════════════════════════════════════════════
    # AGENT 1 — OSINT EXTRACTOR
    # ════════════════════════════════════════════════
    logger.info("[PIPELINE] Step 2/4 — Agent 1: OSINT Extractor")
    
    a1_result = run_agent1(model, input_text, triage_data)
    
    agent_trace.append({
        "agent": "A1",
        "name": "OSINT Extractor",
        "status": "EXTRACTED" if a1_result["success"] else "FAILED",
        "log": a1_result["log"],
        "output": a1_result["data"]
    })
    
    if not a1_result["success"]:
        return build_error_response(case_id, agent_trace, "OSINT extraction failed")
    
    evidence = a1_result["data"]
    
    # ════════════════════════════════════════════════
    # AGENT 2 — THREAT ANALYST
    # ════════════════════════════════════════════════
    logger.info("[PIPELINE] Step 3/4 — Agent 2: Threat Analyst")
    
    a2_result = run_agent2(model, evidence, triage_data)
    
    agent_trace.append({
        "agent": "A2",
        "name": "Threat Analyst",
        "status": "ANALYZED" if a2_result["success"] else "FAILED",
        "log": a2_result["log"],
        "output": a2_result["data"],
        "severity": a2_result["data"].get("severity_score", 0)
    })
    
    if not a2_result["success"]:
        return build_error_response(case_id, agent_trace, "Threat analysis failed")
    
    threat_data = a2_result["data"]
    
    # ════════════════════════════════════════════════
    # AGENT 3 — ACTIVE DEFENDER
    # ════════════════════════════════════════════════
    logger.info("[PIPELINE] Step 4/4 — Agent 3: Active Defender")
    
    a3_result = run_agent3(model, threat_data, evidence, case_id)
    
    agent_trace.append({
        "agent": "A3",
        "name": "Active Defender",
        "status": "DEFENDED" if a3_result["success"] else "FAILED",
        "log": a3_result["log"],
        "actions_count": len(a3_result.get("actions_executed", []))
    })
    
    # ── BUILD FINAL RESPONSE ──────────────────────
    processing_time = int((time.time() - start_time) * 1000)
    
    logger.info(f"[PIPELINE] Case {case_id} complete in {processing_time}ms")
    logger.info(f"[PIPELINE] Actions executed: {len(a3_result.get('actions_executed', []))}")
    logger.info(f"{'='*60}")
    
    return {
        "case_id": case_id,
        "status": "ANALYSIS_COMPLETE",
        "timestamp": datetime.now().isoformat(),
        "agent_trace": agent_trace,
        "extracted_evidence": evidence,
        "threat_narrative": {
            "severity_score": threat_data.get("severity_score", 0),
            "risk_level": threat_data.get("risk_level", "UNKNOWN"),
            "pattern_match": threat_data.get("pattern_match", ""),
            "narrative": threat_data.get("threat_narrative", ""),
            "victim_impact": threat_data.get("victim_impact", ""),
            "recommended_actions": threat_data.get("recommended_actions", [])
        },
        "actions_executed": a3_result.get("actions_executed", []),
        "citizen_summary": a3_result.get("citizen_summary", "Analysis complete."),
        "processing_time_ms": processing_time
    }

def build_error_response(case_id: str, trace: list, error: str) -> dict:
    return {
        "case_id": case_id,
        "status": "PIPELINE_ERROR",
        "agent_trace": trace,
        "extracted_evidence": {},
        "threat_narrative": None,
        "actions_executed": [],
        "citizen_summary": "Analysis encountered an error. Please try again.",
        "processing_time_ms": 0,
        "error": error
    }
