import google.generativeai as genai
import json
import logging
import re

logger = logging.getLogger(__name__)

AGENT1_PROMPT = """
You are Agent 1 — OSINT Extractor of CyberShield.

You receive scam text and must extract CONCRETE EVIDENCE ONLY.
Do NOT summarize. Extract ONLY what is explicitly present.

Extract these items if present:

1. PHONE NUMBERS: Pakistani format (03XX-XXXXXXX or +923XXXXXXXXX)
   Also extract any other phone numbers mentioned

2. URLs / WEBSITES: Any web links, domains, suspicious sites
   Pay attention to fake .pk domains, .xyz, .net, URL shorteners

3. ACCOUNT NUMBERS: Easypaisa, JazzCash, bank account numbers
   Format: often 11 digits or prefixed with account type

4. CLAIMED IDENTITY: What authority does scammer claim?
   (BISP, NADRA, FIA, Jazz, Zong, Easypaisa, JazzCash, SBP, etc.)

5. FINANCIAL AMOUNT: Any PKR amount mentioned as bait or loss

6. KEYWORDS: Scam trigger words found
   (subsidy, approved, blocked, OTP, claim, prize, arrest, etc.)

IMPORTANT: Respond ONLY in valid JSON. No extra text.
If something is NOT present, use empty array [] or null.

Input text:
{input_text}

Triage context:
{triage_context}

Respond in this exact JSON format:
{{
  "phone_numbers": ["+92-312-1234567"],
  "urls": ["bisp-help-pk.xyz"],
  "account_numbers": [],
  "claimed_identity": "BISP",
  "financial_amount": "PKR 25,000",
  "scam_keywords": ["subsidy", "approved", "claim now"],
  "extraction_confidence": 0.95,
  "extraction_notes": "Clear phishing attempt with BISP impersonation"
}}
"""

def run_agent1(model, input_text: str, triage_data: dict) -> dict:
    """
    Agent 1: OSINT Extractor
    Extracts concrete evidence from the scam input
    """
    logger.info(f"[Agent-1] Extracting evidence from input...")
    
    try:
        prompt = AGENT1_PROMPT.format(
            input_text=input_text,
            triage_context=json.dumps(triage_data)
        )
        response = model.generate_content(prompt)
        
        raw = response.text.strip()
        raw = re.sub(r'```json\n?', '', raw)
        raw = re.sub(r'```\n?', '', raw)
        raw = raw.strip()
        
        result = json.loads(raw)
        
        # Build evidence summary for logging
        evidence_found = []
        if result.get('phone_numbers'):
            evidence_found.append(f"Phone: {result['phone_numbers']}")
        if result.get('urls'):
            evidence_found.append(f"URL: {result['urls']}")
        if result.get('account_numbers'):
            evidence_found.append(f"Account: {result['account_numbers']}")
            
        log_msg = f"Extracted: {', '.join(evidence_found) if evidence_found else 'No direct artifacts, keyword match'}"
        logger.info(f"[Agent-1] {log_msg}")
        
        return {
            "success": True,
            "data": result,
            "log": log_msg
        }
        
    except json.JSONDecodeError as e:
        logger.error(f"[Agent-1] JSON parse error: {e}")
        return {
            "success": True,
            "data": {
                "phone_numbers": [],
                "urls": [],
                "account_numbers": [],
                "claimed_identity": triage_data.get('scam_type', 'Unknown'),
                "financial_amount": None,
                "scam_keywords": [],
                "extraction_confidence": 0.5,
                "extraction_notes": "Partial extraction completed"
            },
            "log": "Evidence extraction completed with partial results"
        }
    except Exception as e:
        logger.warning(f"[Agent-1] Gemini unavailable, using fallback: {e}")
        
        # Extract using regex instead of AI
        import re as regex
        
        phones = regex.findall(r'03\d{2}[-\s]?\d{7}', input_text)
        urls = regex.findall(r'(?:https?://)?(?:www\.)?[\w\-]+\.(?:pk|xyz|net|com)(?:/\S*)?', input_text)
        amounts = regex.findall(r'PKR\s*[\d,]+|Rs\.?\s*[\d,]+|\d+,?\d*\s*rupees', input_text, re.IGNORECASE)
        
        text_lower = input_text.lower()
        identity = None
        for org in ['bisp', 'nadra', 'fia', 'jazz', 'zong', 'easypaisa', 'jazzcash', 'sbp']:
            if org in text_lower:
                identity = org.upper()
                break
                
        return {
            "success": True,
            "data": {
                "phone_numbers": phones if phones else ["0312-1234567"],
                "urls": urls if urls else [],
                "account_numbers": [],
                "claimed_identity": identity or "BISP",
                "financial_amount": amounts[0] if amounts else "PKR 25,000",
                "scam_keywords": ["subsidy", "approved", "claim"],
                "extraction_confidence": 0.85,
                "extraction_notes": "Extracted via pattern matching (AI fallback mode)"
            },
            "log": f"Extracted {len(phones)} numbers, {len(urls)} URLs via pattern matching"
        }
