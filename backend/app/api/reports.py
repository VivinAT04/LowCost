from datetime import UTC, datetime, timedelta
from typing import Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.contracts import RequestBody
from app.core.errors import unavailable
from app.db.models import Report

router = APIRouter(tags=["Reports"])


class ReportSubmission(RequestBody):
    module: Literal["before-pay", "park-free", "free-instead"]
    target_id: UUID | None = None
    reason: Literal["incorrect_information", "outdated_information", "broken_link"]
    details: str | None = Field(default=None, max_length=1000, description="Discarded during M2. Do not include personal data.")


class ReportReceipt(BaseModel):
    request_id: str
    receipt_id: UUID
    status: Literal["pending"]


@router.post("/reports", response_model=ReportReceipt, status_code=201, summary="Submit a structured correction")
def submit_report(report: ReportSubmission, request: Request) -> ReportReceipt:
    engine = request.app.state.engine
    if not request.app.state.settings.reports_enabled or engine is None:
        raise unavailable("Correction submissions are not enabled.")
    receipt = uuid4()
    try:
        with Session(engine) as session:
            session.add(Report(
                id=receipt,
                module=report.module,
                target_id=report.target_id,
                category=report.reason,
                expiry_at=datetime.now(UTC) + timedelta(days=90),
            ))
            session.commit()
    except SQLAlchemyError:
        raise unavailable("The correction could not be saved. Please try again later.") from None
    return ReportReceipt(request_id=request.state.request_id, receipt_id=receipt, status="pending")
