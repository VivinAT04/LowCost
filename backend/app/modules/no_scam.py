from typing import Annotated, Literal

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field, HttpUrl, StrictBool, field_validator

from app.core.contracts import RequestBody, Source

router = APIRouter(prefix="/no-scam", tags=["NoScam"])


class UrlCheck(RequestBody):
    url: Annotated[HttpUrl, Field(max_length=2048)]
    privacy_acknowledged: StrictBool

    @field_validator("privacy_acknowledged")
    @classmethod
    def require_acknowledgement(cls, value: bool) -> bool:
        if not value:
            raise ValueError("Privacy acknowledgement is required.")
        return value

    @field_validator("url", mode="before")
    @classmethod
    def check_raw_syntax(cls, value):
        if isinstance(value, str) and (
            not value.lower().startswith(("https://", "http://"))
            or any(c.isspace() or ord(c) < 32 or c == "\\" for c in value)
        ):
            raise ValueError("Supply an explicit HTTP or HTTPS URL.")
        return value

    @field_validator("url")
    @classmethod
    def reject_credentials(cls, value: HttpUrl) -> HttpUrl:
        if value.username is not None or value.password is not None:
            raise ValueError("URLs must not contain credentials.")
        return value


class UrlCheckResult(BaseModel):
    request_id: str
    status: Literal["inconclusive"]
    data_status: Literal["unavailable"]
    coverage: list[str]
    sources: list[Source]
    message: str


@router.post("/check-url", response_model=UrlCheckResult, summary="Check URL reputation")
def check_url(query: UrlCheck, request: Request) -> UrlCheckResult:
    # The URL remains request-local. No resolution, network call, persistence or echo.
    return UrlCheckResult(
        request_id=request.state.request_id,
        status="inconclusive",
        data_status="unavailable",
        coverage=[],
        sources=[],
        message="No reputation provider is enabled. This result does not establish that the URL is safe.",
    )
