import json
import logging
import math
from time import monotonic
from uuid import uuid4

from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.config import Settings
from app.core.errors import ApiError, error_response

logger = logging.getLogger("uvicorn.error")


class WindowLimiter:
    """A bounded in-process limit. Configure shared enforcement before adding replicas."""

    def __init__(self, settings: Settings):
        self.settings = settings
        self.expires = 0.0
        self.total = 0
        self.clients: dict[str, int] = {}

    def take(self, client: str) -> int:
        now = monotonic()
        if now >= self.expires:
            self.expires = now + self.settings.rate_window_seconds
            self.total = 0
            self.clients.clear()
        count = self.clients.get(client, 0)
        if self.total >= self.settings.rate_global or count >= self.settings.rate_per_client:
            return max(1, math.ceil(self.expires - now))
        self.total += 1
        self.clients[client] = count + 1
        return 0


class RequestGuard:
    def __init__(self, app: ASGIApp, settings: Settings):
        self.app = app
        self.settings = settings
        self.limiter = WindowLimiter(settings)

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        request_id = uuid4().hex
        scope.setdefault("state", {})["request_id"] = request_id
        started = monotonic()
        status = 500
        response_started = False

        async def send_response(message: Message) -> None:
            nonlocal status, response_started
            if message["type"] == "http.response.start":
                response_started = True
                status = message["status"]
                headers = list(message.get("headers", []))
                headers.extend([
                    (b"x-request-id", request_id.encode()),
                    (b"x-content-type-options", b"nosniff"),
                    (b"cache-control", b"no-store"),
                ])
                message["headers"] = headers
            await send(message)

        async def reject(error: ApiError, headers: dict | None = None) -> None:
            await error_response(error, request_id, headers)(scope, receive, send_response)

        try:
            if scope["path"].startswith("/api/"):
                client = scope.get("client")
                retry = self.limiter.take(client[0] if client else "unknown")
                if retry:
                    await reject(ApiError(429, "rate_limited", "Too many requests. Try again shortly.", True),
                                 {"Retry-After": str(retry)})
                    return
            if scope["method"] == "POST":
                too_large = ApiError(413, "payload_too_large", "The request body exceeds the allowed size.")
                headers = dict(scope["headers"])
                length = headers.get(b"content-length")
                if length is not None:
                    if not length.isdigit() or len(length) > 8:
                        await reject(ApiError(400, "invalid_request", "The request framing is invalid."))
                        return
                    if int(length) > self.settings.body_limit_bytes:
                        await reject(too_large)
                        return
                if headers.get(b"content-type", b"").split(b";")[0].lower() != b"application/json":
                    await reject(ApiError(415, "unsupported_media_type", "Send an application/json body."))
                    return
                payload = bytearray()
                while True:
                    frame = await receive()
                    if frame["type"] == "http.disconnect":
                        status = 499
                        return
                    chunk = frame.get("body", b"")
                    if len(payload) + len(chunk) > self.settings.body_limit_bytes:
                        await reject(too_large)
                        return
                    payload.extend(chunk)
                    if not frame.get("more_body", False):
                        break
                delivered = False

                async def replay() -> Message:
                    nonlocal delivered
                    if delivered:
                        return await receive()
                    delivered = True
                    return {"type": "http.request", "body": bytes(payload), "more_body": False}

                await self.app(scope, replay, send_response)
            else:
                await self.app(scope, receive, send_response)
        except Exception:
            if response_started:
                raise
            await reject(ApiError(500, "internal_error", "The request could not be completed."))
        finally:
            logger.info("%s", json.dumps({
                "event": "request",
                "request_id": request_id,
                "status": status,
                "duration_ms": round((monotonic() - started) * 1000),
            }))
