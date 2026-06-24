import pytest

from app.validation import ValidationError, parse_cookie_string, validate_scan_payload, validate_target_url


def local_resolver(_hostname):
    return {"127.0.0.1"}


def public_resolver(_hostname):
    return {"8.8.8.8"}


def test_accepts_local_target_and_forces_response_method():
    payload = validate_scan_payload(
        {
            "target_url": "http://localhost/test?id=1",
            "parameter_name": "id",
            "detection_methods": ["boolean"],
        },
        resolver=local_resolver,
    )
    assert payload["detection_methods"] == ["boolean", "response"]


@pytest.mark.parametrize(
    "url,parameter,code",
    [
        ("ftp://localhost/test?id=1", "id", "invalid_target_url"),
        ("http://user:pass@localhost/test?id=1", "id", "invalid_target_url"),
        ("http://localhost/test?id=1#fragment", "id", "invalid_target_url"),
        ("http://localhost/test?q=1", "id", "parameter_missing"),
        ("http://localhost/test?id=1&id=2", "id", "duplicate_parameter"),
    ],
)
def test_rejects_invalid_target_shapes(url, parameter, code):
    with pytest.raises(ValidationError) as caught:
        validate_target_url(url, parameter, resolver=local_resolver)
    assert caught.value.code == code


def test_rejects_public_and_link_local_destinations():
    with pytest.raises(ValidationError) as caught:
        validate_target_url("https://example.test/?id=1", "id", resolver=public_resolver)
    assert caught.value.code == "target_not_allowed"

    with pytest.raises(ValidationError):
        validate_target_url("http://metadata.test/?id=1", "id", resolver=lambda _: {"169.254.169.254"})


def test_explicit_allowlist_can_authorise_hostname():
    assert validate_target_url(
        "https://controlled.example/?id=1",
        "id",
        allowed_hosts=["controlled.example"],
        resolver=public_resolver,
    )


def test_cookie_parsing_and_rejection():
    assert parse_cookie_string("security=low; PHPSESSID=abc123") == {
        "security": "low",
        "PHPSESSID": "abc123",
    }
    with pytest.raises(ValidationError):
        parse_cookie_string("not a cookie")
    with pytest.raises(ValidationError):
        parse_cookie_string("session=ok\r\nInjected: yes")


def test_rejects_unbounded_settings_and_response_only():
    base = {"target_url": "http://localhost/?id=1", "parameter_name": "id"}
    with pytest.raises(ValidationError):
        validate_scan_payload({**base, "timeout": 31}, resolver=local_resolver)
    with pytest.raises(ValidationError):
        validate_scan_payload({**base, "detection_methods": ["response"]}, resolver=local_resolver)

