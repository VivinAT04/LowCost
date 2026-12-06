import logging
import socket

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def client():
    with TestClient(create_app(Settings(_env_file=None, database_url=None))) as test_client:
        yield test_client


def assert_error(response, status, code):
    assert response.status_code == status, response.text
    payload = response.json()
    assert payload["error"]["code"] == code
    assert payload["request_id"] == response.headers["x-request-id"]
    assert isinstance(payload["retryable"], bool)
    assert response.headers["cache-control"] == "no-store"
    return payload


def test_health_coverage_and_contract(client):
    assert client.get("/healthz").json() == {"status": "ok"}
    assert_error(client.get("/readyz"), 503, "service_unavailable")
    response = client.get("/api/v1/coverage")
    assert response.json()["request_id"] == response.headers["x-request-id"]
    modules = response.json()["modules"]
    assert {module["module"] for module in modules} == {"before-pay", "park-free", "no-scam", "free-instead"}
    assert all(not module["enabled"] and module["data_status"] == "unavailable"
               and not module["sources"] and not module["coverage"] for module in modules)
    assert client.get("/api/v1/coverage?module=park-free").json()["modules"] == [modules[1]]
    paths = client.get("/openapi.json").json()["paths"]
    assert {"/healthz", "/readyz", "/api/v1/coverage", "/api/v1/before-pay/search", "/api/v1/park-free/search",
            "/api/v1/no-scam/check-url", "/api/v1/free-instead/search", "/api/v1/reports"} <= paths.keys()
    assert paths["/api/v1/no-scam/check-url"]["post"]["responses"]["422"]["content"]["application/json"]["schema"][
        "$ref"
    ] == "#/components/schemas/ErrorResponse"


@pytest.mark.parametrize(("path", "params"), [
    ("before-pay/search", {"q": "shoes"}),
    ("free-instead/search", {"q": "photo editor", "limit": 50}),
])
def test_searches_explicitly_unavailable(client, path, params):
    assert_error(client.get(f"/api/v1/{path}", params=params), 503, "service_unavailable")
    assert_error(client.get(f"/api/v1/{path}", params={"q": "  "}), 422, "validation_error")


@pytest.mark.parametrize("extra", [
    {"lat": 51}, {"lat": 91, "lon": 0}, {"radius_m": 20001}, {"duration_minutes": 0},
    {"arrival": "2026-12-06T16:00:00"}, {"destination": "Aberdeen", "lon": 0, "lat": 0},
])
def test_parking_validates_location_radius_and_arrival(client, extra):
    query = {"destination": "Aberdeen", "arrival": "2026-12-06T16:00:00Z", "duration_minutes": 90}
    assert_error(client.post("/api/v1/park-free/search", json={**query, **extra}), 422, "validation_error")


def test_parking_valid_request_is_unavailable(client):
    assert_error(client.post("/api/v1/park-free/search", json={
        "lat": 0, "lon": 0, "arrival": "2026-12-06T16:00:00+00:00", "duration_minutes": 45,
    }), 503, "service_unavailable")


def test_url_check_never_resolves_connects_or_echoes(client, monkeypatch, caplog):
    def unexpected(*args, **kwargs):
        pytest.fail("URL check attempted network access")
    monkeypatch.setattr(socket, "getaddrinfo", unexpected)
    monkeypatch.setattr(socket.socket, "connect", unexpected)
    with caplog.at_level(logging.INFO, logger="uvicorn.error"):
        response = client.post("/api/v1/no-scam/check-url", json={
            "url": "https://example.test/private?label=never_echo_this", "privacy_acknowledged": True,
        })
        assert response.status_code == 200
        assert response.json()["status"] == "inconclusive"
        assert response.json()["sources"] == []
        assert "never_echo_this" not in response.text
        assert "never_echo_this" not in caplog.text


@pytest.mark.parametrize(("url", "ack"), [
    ("https://user:never_echo_this@example.test/", True),
    ("example.test", True),
    ("file:///tmp/example", True),
    ("https://example.test/", False),
    ("https://example.test/", 1),
])
def test_url_validation(client, url, ack):
    response = client.post("/api/v1/no-scam/check-url", json={"url": url, "privacy_acknowledged": ack})
    assert_error(response, 422, "validation_error")
    assert "never_echo_this" not in response.text


def test_reports_are_disabled_and_never_accept_no_scam(client):
    submission = {"module": "park-free", "reason": "incorrect_information"}
    assert_error(client.post("/api/v1/reports", json=submission), 503, "service_unavailable")
    assert_error(client.post("/api/v1/reports", json={**submission, "module": "no-scam"}), 422, "validation_error")


def test_cors_and_payload_guards(client):
    def preflight(origin):
        return client.options("/api/v1/reports", headers={
            "Origin": origin, "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        })

    allowed = "http://localhost:8081"
    assert preflight(allowed).headers["access-control-allow-origin"] == allowed
    assert "access-control-allow-origin" not in preflight("https://example.test").headers
    endpoint = "/api/v1/reports"
    assert_error(client.post(endpoint, content="x"), 415, "unsupported_media_type")
    assert_error(client.post(endpoint, content=b"x" * 9000,
                             headers={"Content-Type": "application/json"}), 413, "payload_too_large")
    assert_error(client.post(endpoint, content=iter([b"x" * 5000, b"x" * 4000]),
                             headers={"Content-Type": "application/json"}), 413, "payload_too_large")
    assert_error(client.post(endpoint, content="{", headers={"Content-Type": "application/json"}),
                 422, "validation_error")


def test_rate_limiting_does_not_trust_forwarded_headers():
    with TestClient(create_app(Settings(_env_file=None, rate_per_client=1, rate_global=2))) as client:
        endpoint = "/api/v1/coverage"
        assert client.get(endpoint).status_code == 200
        limited = client.get(endpoint, headers={"X-Forwarded-For": "192.0.2.1"})
        assert_error(limited, 429, "rate_limited")
        assert int(limited.headers["retry-after"]) > 0
        assert client.get("/healthz").status_code == 200
