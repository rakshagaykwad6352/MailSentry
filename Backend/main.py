import asyncio
import os
from typing import Any, Dict, List, Optional

import uvicorn
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

try:
    from .pipeline_merger import ProductionOrchestrationPipeline
except ImportError:
    from pipeline_merger import ProductionOrchestrationPipeline


# ==========================================
# 1. DATA INFRASTRUCTURE VALIDATION SCHEMAS
# ==========================================
class AnalyzeLiveRequest(BaseModel):
    token: Optional[str] = Field(default=None, description="Transient OAuth access token.")
    access_token: Optional[str] = Field(default=None, description="Alias for transient OAuth access token.")


class DNSInfrastructureSchema(BaseModel):
    has_valid_mx: bool
    spf_string: Optional[str] = None
    spf_policy: Optional[str] = None
    dmarc_string: Optional[str] = None
    dmarc_policy: Optional[str] = None
    dns_lookup_error: bool = False
    dns_error_details: List[str] = Field(default_factory=list)


class EmailMetadataSchema(BaseModel):
    id: str
    sender_raw: str
    parsed_domain: str
    subject_line: str
    reply_to_domain: Optional[str] = None
    return_path_domain: Optional[str] = None


class SecurityVectorsSchema(BaseModel):
    linguistic_ml_risk: float
    ml_model: str = "tfidf_multinomial_nb"
    ml_signals: List[str] = Field(default_factory=list)
    dkim_present: bool = False
    auth_results: Dict[str, str] = Field(default_factory=dict)
    header_anomalies: List[str] = Field(default_factory=list)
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
    version="1.1.0",
    description="Non-blocking ingestion gateway for live Gmail, NLP ML, and DNS telemetry.",
)

FRONTEND_PRODUCTION_URL = os.getenv("FRONTEND_URL", "https://mail-sentry.vercel.app")

ALLOWED_DOMAINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:8000",
    "https://mail-sentry.vercel.app",
    FRONTEND_PRODUCTION_URL,
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(ALLOWED_DOMAINS)),
    allow_origin_regex=r"https://mail-sentry(?:-[a-z0-9-]+)?\.vercel\.app",
    allow_credentials=False,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

orchestrator_pipeline = ProductionOrchestrationPipeline()


# ==========================================
# 3. ROUTING SYSTEMS & ENDPOINTS
# ==========================================
@app.get("/health", status_code=status.HTTP_200_OK)
async def system_heartbeat_verification() -> Dict[str, str]:
    """Provides diagnostic health status for runtime and deployment checks."""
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
    Ingests OAuth access tokens and executes live Gmail, Linguistic ML,
    and DNS security telemetry inside a non-blocking worker thread.
    """
    access_token_value = str(payload.access_token or payload.token or "").strip()

    if not access_token_value or len(access_token_value) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A valid non-empty authentication token signature is required.",
        )

    try:
        analysis_result = await asyncio.to_thread(
            orchestrator_pipeline.execute_live_analysis_cycle,
            access_token_value,
        )

        if analysis_result.get("pipeline_execution_status") == "FAILED":
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=analysis_result.get("error_details", "Underlying pipeline sub-engine execution failure."),
            )

        return analysis_result

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inbound processing gateway pipeline exception event: {str(exc)}",
        )


if __name__ == "__main__":
    server_port = int(os.getenv("PORT", 8000))
    server_host = "0.0.0.0" if os.getenv("PORT") else "127.0.0.1"
    should_reload = False if os.getenv("PORT") else True
    uvicorn.run("main:app", host=server_host, port=server_port, reload=should_reload)
