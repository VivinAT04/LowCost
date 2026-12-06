from typing import Annotated, NoReturn

from fastapi import APIRouter, Query
from pydantic import Field

from app.core.contracts import RequestBody, ShortQuery
from app.core.errors import unavailable

router = APIRouter(prefix="/free-instead", tags=["FreeInstead"])


class AlternativeSearch(RequestBody):
    q: ShortQuery
    category: str | None = Field(default=None, min_length=1, max_length=100)
    cursor: str | None = Field(default=None, max_length=256)
    limit: int = Field(default=20, ge=1, le=50)


@router.get("/search", status_code=503, response_model=None, summary="Search free alternatives")
def search(query: Annotated[AlternativeSearch, Query()]) -> NoReturn:
    raise unavailable("Alternative search is unavailable until a verified catalogue is published.")
