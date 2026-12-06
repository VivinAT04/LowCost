from typing import Annotated, NoReturn

from fastapi import APIRouter, Query
from pydantic import Field

from app.core.contracts import RequestBody, ShortQuery
from app.core.errors import unavailable

router = APIRouter(prefix="/before-pay", tags=["BeforePay"])


class ProductSearch(RequestBody):
    q: ShortQuery
    cursor: str | None = Field(default=None, max_length=256)
    limit: int = Field(default=20, ge=1, le=50)


@router.get("/search", status_code=503, response_model=None, summary="Search retailer offers")
def search(query: Annotated[ProductSearch, Query()]) -> NoReturn:
    raise unavailable("Retailer offer search is unavailable until verified sources are connected.")
