Markdown
# 🛡️ MailSentry — AI-Powered Email Threat Intelligence Engine

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11+-blue.svg?style=for-the-badge&logo=python&logoColor=white" alt="Python Version" />
  <img src="https://img.shields.io/badge/FastAPI-0.100+-009688.svg?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Scikit--Learn-Latest-F7931E.svg?style=for-the-badge&logo=scikit-learn&logoColor=white" alt="Scikit-Learn" />
  <img src="https://img.shields.io/badge/Security-OAuth%202.0-red.svg?style=for-the-badge" alt="OAuth Security" />
</p>

---

## 📖 Overview

**MailSentry** is an asynchronous, high-concurrency Python backend application engineered to inspect, parse, and classify email text streams for severe security risks. By interfacing securely with third-party service infrastructures through the **Google Gmail API** and processing unstructured message text payloads using embedded **Machine Learning (Scikit-Learn)** pipelines, the app flags phishing strategies and linguistic malice in real time.

---

## 🧬 Architectural Topology & Network Flow

The backend handles incoming operations entirely on an asynchronous event loop, running tasks independently without blocking critical hardware processing queues.

[ Client Token Payload ] ──► [ FastAPI Gateway ] ──► [ OAuth 2.0 Identity Server ]
│
▼ (Stream Verified)
[ ML Threat Analysis ] ◄── [ Feature Extraction ] ◄── [ Ingest Gmail Messages ]


1. **Authentication Interception:** The gateway endpoint intercepts a transient, encrypted identity token sent over the network interface.
2. **Secure Stream Negotiation:** Utilizing the token, the backend opens an authenticated data extraction layer directly via the official Google APIs to download raw inbox message vectors (`/v1/users/me/messages`).
3. **Feature Engineering Matrix:** Raw, unstructured email bodies are tokenized and processed in memory, shifting text shapes directly into clean mathematical numerical matrices.
4. **Machine Learning Inference:** The structured matrices feed straight into a pre-trained **Scikit-Learn Classifier** which outputs comprehensive threat assessments, confidence weights, and pattern diagnoses.

---

## 🛠️ The Core Technology Stack

| Technology Component | Core Library / Package | Practical Application Layer |
| :--- | :--- | :--- |
| **Asynchronous Engine** | `fastapi`, `uvicorn` | Manages ASGI runtime connections, path parameters, and high-speed multi-request handling. |
| **Data Enforcement** | `pydantic` | Executes strict schema-checking to validate incoming request streams before inner loops trigger. |
| **Network Interface** | `google-auth`, `google-api-python-client`, `dnspython` | Runs secure external server handshakes, domain mapping checks, and identity parsing. |
| **Predictive Analytics** | `scikit-learn`, `numpy`, `scipy` | Handles matrix operations, feature arrays, and the core statistical threat modeling engine. |

---

## ⚙️ Local Development Machine Setup

Follow these commands to deploy the local execution environment inside your machine terminal:

### 1. Initialize the Workspace Folder
```bash
git clone [https://github.com/rakshagaykwad6352/MailSentry.git](https://github.com/rakshagaykwad6352/MailSentry.git)
cd MailSentry/Backend
```

### 2. Configure Your Isolated Python Environment
```bash
python -m venv .venv

# On Linux/macOS:
source .venv/bin/activate  

# On Windows:
.venv\Scripts\activate
```

### 3. Inject Core System Dependencies
```bash
pip install fastapi uvicorn pydantic dnspython scikit-learn google-auth google-api-python-client numpy scipy
```

### 4. Ignite the Live ASGI Production Server
```bash
uvicorn main:app --host 0.0.0.0 --port 10000 --reload
```

> 💡 **Developer Note:** Once the server finishes booting up, you can review the fully interactive, auto-generated OpenAPI backend playground documentation directly via your browser at: `http://localhost:10000/docs`

---

## 📡 Live Production API Specification

### `POST /api/analyze-live`
Processes temporary user access authorization keys to safely loop through real-time inbox text blocks for modeling evaluations.

#### 📤 Required Input Payload Format
* **Headers:** `Content-Type: application/json`

```json
{
  "access_token": "ya29.a0AfH6SM..."
}
```

#### 📥 Structural Success Response Example (`200 OK`)
```json
{
  "status": "success",
  "analyzed_count": 12,
  "threat_level": "Low",
  "flags_detected": 0,
  "metrics": {
    "accuracy_score": 0.964,
    "processing_time_ms": 142
  }
}
```

#### ❌ Error Payload Mapping Layout (`422 Unprocessable Content`)
Returned if an invalid payload structure is submitted, or if the server environment is missing foundational library connections.

```json
{
  "detail": [
    {
      "loc": ["body", "access_token"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

---

## 🛡️ Zero-Trust Security & CORS Policy

The system maintains absolute zero-trust network integrity by utilizing temporary runtime tokens rather than reading or caching direct Google user password hashes. Cross-origin network requests are locked down using hardcoded `CORSMiddleware` parameters, validating data communication channels securely while completely blocking unauthorized external network injection points.
🛡️ Zero-Trust Security & CORS Policy
The system maintains absolute zero-trust network integrity by utilizing temporary runtime tokens rather than reading or caching direct Google user password hashes. Cross-origin network requests are locked down using hardcoded CORSMiddleware parameters, validating data communication channels securely while completely blocking unauthorized external network injection points.
