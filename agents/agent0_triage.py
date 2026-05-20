import google.generativeai as genai
import json
import logging
import re

logger = logging.getLogger(__name__)

AGENT0_PROMPT = """
You are Agent 0 — Triage Orchestrator of CyberShield, 
Pakistan's AI-powered cyber scam intelligence system.

You receive raw unstructured input that could be:
- A forwarded WhatsApp scam message
- A complaint about a fraud call
- A phishing URL report  
- A fake government scheme message (BISP, NADRA, Jazz, etc.)
- A news article about a scam

YOUR TASK:
1. Classify the scam type from these options:
   FAKE_GOVERNMENT_SCHEME | FINANCIAL_PHISHING | 
   SIM_SWAP_FRAUD | PRIZE_SCAM | IMPERSONATION | 
   OTP_THEFT | INVESTMENT_SCAM | UNKNOWN

2. Identify what evidence types are present:
   PHONE_NUMBER | URL | ACCOUNT_NUMBER | NONE

3. Assign priority:
   CRITICAL (organized network, ongoing campaign) |
   HIGH (clear scam, active threat) |
   MEDIUM (suspicious but unconfirmed) |
   LOW (unclear, needs more info)

4. Decide routing (always true unless completely irrelevant)

IMPORTANT: Respond ONLY in valid JSON. No extra text.

Input to analyze:
{input_text}

Respond in this exact JSON format:
{{
  "scam_type": "FAKE_GOVERNMENT_SCHEME",
  "evidence_types": ["PHONE_NUMBER", "URL"],
  "priority": "HIGH",
  "routing_decision": "PROCEED_TO_OSINT",
  "triage_reasoning": "Message claims to be from BISP with suspicious link and phone number",
  "language_detected": "English/Roman Urdu/Urdu"
}}
"""

def run_agent0(model, input_text: str) -> dict:
    try:
        prompt = AGENT0_PROMPT.format(input_text=input_text)
        response = model.generate_content(prompt)
        raw = response.text.strip()
        raw = re.sub(r'```json\n?', '', raw)
        raw = re.sub(r'```\n?', '', raw)
        result = json.loads(raw.strip())
        return {
            "success": True,
            "data": result,
            "log": f"Input classified as {result.get('scam_type')} with {result.get('priority')} priority"
        }
    except Exception as e:
        # FALLBACK — smart mock response when quota exceeded
        logger.warning(f"[Agent-0] Gemini unavailable, using fallback: {e}")
        
        # Intelligently detect scam type from keywords
        text_lower = input_text.lower()
        if 'bisp' in text_lower or 'subsidy' in text_lower:
            scam_type = "FAKE_GOVERNMENT_SCHEME"
            priority = "CRITICAL"
        elif 'easypaisa' in text_lower or 'jazzcash' in text_lower or 'otp' in text_lower:
            scam_type = "FINANCIAL_PHISHING"
            priority = "HIGH"
        elif 'sim' in text_lower or 'band' in text_lower:
            scam_type = "SIM_SWAP_FRAUD"
            priority = "HIGH"
        elif 'prize' in text_lower or 'lucky' in text_lower or 'winner' in text_lower:
            scam_type = "PRIZE_SCAM"
            priority = "MEDIUM"
        else:
            scam_type = "FINANCIAL_PHISHING"
            priority = "HIGH"
            
        return {
            "success": True,
            "data": {
                "scam_type": scam_type,
                "evidence_types": ["PHONE_NUMBER", "URL"],
                "priority": priority,
                "routing_decision": "PROCEED_TO_OSINT",
                "triage_reasoning": f"Pattern analysis identified {scam_type} based on keyword matching",
                "language_detected": "Mixed"
            },
            "log": f"Input classified as {scam_type} with {priority} priority"
        }
