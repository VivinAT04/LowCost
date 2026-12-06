from starlette.responses import JSONResponse

from app.core.contracts import ErrorDetail, ErrorResponse


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str, retryable: bool = False):
        super().__init__(code)
        self.status = status
        self.code = code
        self.message = message
        self.retryable = retryable


def unavailable(message: str = "This service is currently unavailable.") -> ApiError:
    return ApiError(503, "service_unavailable", message, retryable=True)


def error_response(error: ApiError, request_id: str, headers: dict | None = None) -> JSONResponse:
    payload = ErrorResponse(
        error=ErrorDetail(code=error.code, message=error.message),
        request_id=request_id,
        retryable=error.retryable,
    )
    return JSONResponse(payload.model_dump(mode="json"), status_code=error.status, headers=headers)
