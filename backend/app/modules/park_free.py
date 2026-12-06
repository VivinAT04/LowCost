from typing import NoReturn

from fastapi import APIRouter
from pydantic import AwareDatetime, Field, model_validator

from app.core.contracts import RequestBody, ShortQuery
from app.core.errors import unavailable

router = APIRouter(prefix="/park-free", tags=["ParkFree"])


class ParkingSearch(RequestBody):
    destination: ShortQuery | None = None
    lat: float | None = Field(default=None, ge=-90, le=90)
    lon: float | None = Field(default=None, ge=-180, le=180)
    arrival: AwareDatetime
    duration_minutes: int = Field(ge=1, le=1440)
    radius_m: int = Field(default=2500, ge=1, le=20000)
    free_only: bool = False

    @model_validator(mode="after")
    def validate_location(self):
        has_coordinates = self.lat is not None and self.lon is not None
        if (self.lat is None) != (self.lon is None) or (self.destination is not None) == has_coordinates:
            raise ValueError("Supply a destination or a complete coordinate pair.")
        return self


@router.post("/search", status_code=503, response_model=None, summary="Search parking locations")
def search(query: ParkingSearch) -> NoReturn:
    raise unavailable("Parking search is unavailable until verified coverage is published.")
