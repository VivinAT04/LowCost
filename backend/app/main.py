from contextlib import asynccontextmanager
from typing import Literal

from fastapi import APIRouter, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from starlette.exceptions import HTTPException

from app.api import reports
from app.core.config import Settings
from app.core.contracts import CoverageItem, CoverageResponse, ErrorResponse, Module
from app.core.errors import ApiError, error_response, unavailable
from app.core.http import RequestGuard
from app.db.session import build_engine, database_ready
from app.modules import before_pay, free_instead, no_scam, park_free


class Health(BaseModel):
    status: Literal["ok"] = "ok"


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        engine = build_engine(settings)
        app.state.engine = engine
        try:
            yield
        finally:
            if engine is not None:
                engine.dispose()

    app = FastAPI(
        title="LowCost API", version="0.1.0", lifespan=lifespan,
        description="M2 foundation. Feature coverage is unavailable until approved sources are connected.",
        responses={code: {"model": ErrorResponse, "description": description}
                   for code, description in {
                       400: "Invalid request", 413: "Payload too large", 415: "Unsupported media type",
                       422: "Validation failed", 429: "Rate limit exceeded", 503: "Service unavailable",
                   }.items()},
    )
    app.state.settings = settings
    app.add_middleware(RequestGuard, settings=settings)
    app.add_middleware(
        CORSMiddleware, allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST"], allow_headers=["Content-Type"], expose_headers=["X-Request-ID", "Retry-After"],
    )

    @app.exception_handler(ApiError)
    async def handle_api_error(request: Request, error: ApiError):
        return error_response(error, request.state.request_id)

    @app.exception_handler(RequestValidationError)
    async def handle_validation(request: Request, error: RequestValidationError):
        return error_response(ApiError(422, "validation_error", "The request fields are invalid."), request.state.request_id)

    @app.exception_handler(HTTPException)
    async def handle_http(request: Request, error: HTTPException):
        return error_response(ApiError(error.status_code, "http_error", "The request could not be completed."),
                              request.state.request_id, error.headers)

    @app.get("/healthz", response_model=Health, tags=["Health"])
    def health():
        return Health()

    @app.get("/readyz", response_model=Health, tags=["Health"])
    def ready(request: Request):
        if not database_ready(request.app.state.engine):
            raise unavailable()
        return Health()

    api = APIRouter(prefix="/api/v1")

    @api.get("/coverage", response_model=CoverageResponse, tags=["Coverage"])
    def coverage(request: Request, module: Module | None = None):
        return CoverageResponse(request_id=request.state.request_id, modules=[
            CoverageItem(module=item, enabled=False, coverage=[], data_status="unavailable", sources=[])
            for item in ([module] if module is not None else Module)
        ])

    for feature in (before_pay, park_free, no_scam, free_instead, reports):
        api.include_router(feature.router)
    app.include_router(api)
    return app
