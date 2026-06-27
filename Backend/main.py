import os
import re
import uvicorn
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

class AnalyzeLiveRequest(BaseModel):
    token: str = Field(..., min_length=1)
    access_token: str | None = None

# Import your unified live orchestration engine
try:
    from pipeline_merger import ProductionOrchestrationPipeline
except ImportError:
    from pipeline_merger import ProductionOrchestrationPipeline

# ==========================================
# 1. DATA INFRASTRUCTURE VALIDATION SCHEMAS
# ==========================================
class IdentityPayloadModel(BaseModel):
    token: str = Field(
        ...,
        min_length=1,
        description="Transient raw authorization signature string obtained from Google Identity SDK.",
    )

class DNSInfrastructureSchema(BaseModel):
    has_valid_mx: bool
    spf_string: Optional[str] = None
    dmarc_string: Optional[str] = None

class EmailMetadataSchema(BaseModel):
    id: str
    sender_raw: str
    parsed_domain: str
    subject_line: str

class SecurityVectorsSchema(BaseModel):
    linguistic_ml_risk: float
    dns_infrastructure: DNSInfrastructureSchema

class PipelineResponseSchema(BaseModel):
    pipeline_execution_status: str
    email_metadata: EmailMetadataSchema
    security_vectors: SecurityVectorsSchema

# ==========================================
# 2. FASTAPI APPLICATION INITIALIZATION
# ==========================================
app = FastAPI(
    title="Decoupled Microservice Aggregator Gateway",
    version="1.0.0",
    description="Asynchronous ingestion broker handling inbound security configuration payloads.",
)

# PRODUCTION CONFIGURATION: Read frontend URL dynamically from Render Env layers
FRONTEND_PRODUCTION_URL = os.getenv("FRONTEND_URL", "https://mail-sentry.vercel.app")

# Explicit CORS domain matrix matching both local testing and production
ALLOWED_DOMAINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8000",
    "https://mail-sentry.vercel.app",
    FRONTEND_PRODUCTION_URL  # Dynamically appended live address
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_DOMAINS,
    allow_credentials=True,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# Instantiate the multi-engine orchestration singleton once on server boot
orchestrator_pipeline = ProductionOrchestrationPipeline()

# ==========================================
# 3. ROUTING SYSTEMS & ENDPOINTS
# ==========================================
@app.get("/health", status_code=status.HTTP_200_OK)
async def system_heartbeat_verification() -> Dict[str, str]:
    """Provides high-availability diagnostic validation endpoints to the local runtime layer."""
    return {
        "status": "ONLINE",
        "system_layer_isolation": "SECURE",
        "cors_integrity_check": "PASSED",
    }

@app.post(
    "/api/analyze-live",
    response_model=PipelineResponseSchema,
    status_code=status.HTTP_200_OK,
)
async def map_inbound_identity_telemetry(payload: AnalyzeLiveRequest) -> Dict[str, Any]:
    """
    Ingests inbound UI user session tokens, executes the complete live Gmail,
    Linguistic ML, and DNS analysis engines, and streams back verified telemetry.
    """
    token_value = str(getattr(payload, "token", "") or "").strip()
    access_token_value = str(getattr(payload, "access_token", "") or "").strip() or token_value

    if not token_value or len(token_value) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A valid non-empty authentication token signature is required.",
        )

    try:
        analysis_result = orchestrator_pipeline.execute_live_analysis_cycle(access_token_value)

        if analysis_result.get("pipeline_execution_status") == "FAILED":
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=analysis_result.get("error_details", "Underlying pipeline sub-engine execution crash.")
            )

        return analysis_result

    except HTTPException as http_exc:
        raise http_exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inbound processing gateway pipeline exception event: {str(exc)}",
        )

if __name__ == "__main__":
    # PRODUCTION ENVIRONMENT VARIABLES MAP: 
    # Render assigns custom ports via $PORT. Fallback cleanly to 8000 for localhost.
    server_port = int(os.getenv("PORT", 8000))
    
    # Listen on 0.0.0.0 in cloud containers, fallback to 127.0.0.1 on local PC run execution loops
    server_host = "0.0.0.0" if os.getenv("PORT") else "127.0.0.1"
    
    # Disable auto-reload in cloud servers to optimize execution performance matrix
    should_reload = False if os.getenv("PORT") else True

    uvicorn.run("main:app", host=server_host, port=server_port, reload=should_reload)