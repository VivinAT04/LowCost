from enum import StrEnum
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, StringConstraints

ShortQuery = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]


class Module(StrEnum):
    BEFORE_PAY = "before-pay"
    PARK_FREE = "park-free"
    NO_SCAM = "no-scam"
    FREE_INSTEAD = "free-instead"


class RequestBody(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Source(BaseModel):
    id: str
    observed_at: AwareDatetime | None = None
    verified_at: AwareDatetime | None = None


class CoverageItem(BaseModel):
    module: Module
    enabled: bool
    coverage: list[str]
    data_status: Literal["fresh", "stale", "partial", "unavailable"]
    sources: list[Source]


class CoverageResponse(BaseModel):
    request_id: str
    modules: list[CoverageItem]


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail
    request_id: str
    retryable: bool
