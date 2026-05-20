import requests

response = requests.post(
    "http://localhost:8001/analyze",
    json={
        "text": "BISP Alert: PKR 25000 approved. Visit bisp-help-pk.xyz Call 0312-1234567",
        "source": "whatsapp"
    }
)

import json
print(json.dumps(response.json(), indent=2))