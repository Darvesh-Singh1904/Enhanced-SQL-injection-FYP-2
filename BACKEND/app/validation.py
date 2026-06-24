import ipaddress
import re
import socket
from http.cookies import CookieError, SimpleCookie
from urllib.parse import parse_qsl, urlsplit


PARAMETER_PATTERN = re.compile(r"^[^\s&=?#]{1,128}$")
ALLOWED_METHODS = {"boolean", "error", "response"}


class ValidationError(ValueError):
    def __init__(self, code, message, details=None):
        super().__init__(message)
        self.code = code
        self.message = message
        self.details = details or {}


def _is_permitted_address(address):
    ip = ipaddress.ip_address(address)
    if ip.is_link_local or ip.is_multicast or ip.is_unspecified:
        return False
    if ip.is_loopback:
        return True
    if isinstance(ip, ipaddress.IPv4Address):
        private_ranges = (
            ipaddress.ip_network("10.0.0.0/8"),
            ipaddress.ip_network("172.16.0.0/12"),
            ipaddress.ip_network("192.168.0.0/16"),
        )
        return any(ip in network for network in private_ranges)
    return ip in ipaddress.ip_network("fc00::/7")


def resolve_host(hostname):
    try:
        return {item[4][0] for item in socket.getaddrinfo(hostname, None, type=socket.SOCK_STREAM)}
    except socket.gaierror as error:
        raise ValidationError("target_unresolvable", "The target hostname could not be resolved.") from error


def validate_target_url(url, parameter_name=None, allowed_hosts=None, resolver=resolve_host):
    if not isinstance(url, str) or not url.strip():
        raise ValidationError("invalid_target_url", "target_url is required.")
    url = url.strip()
    parsed = urlsplit(url)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValidationError("invalid_target_url", "Only absolute HTTP or HTTPS URLs are supported.")
    if parsed.username or parsed.password:
        raise ValidationError("invalid_target_url", "Credentials must not be embedded in the target URL.")
    if parsed.fragment:
        raise ValidationError("invalid_target_url", "URL fragments are not supported.")
    try:
        port = parsed.port
    except ValueError as error:
        raise ValidationError("invalid_target_url", "The target URL contains an invalid port.") from error
    if port is not None and not 1 <= port <= 65535:
        raise ValidationError("invalid_target_url", "The target URL contains an invalid port.")

    allowed = {host.strip().lower() for host in (allowed_hosts or []) if host.strip()}
    if parsed.hostname.lower() not in allowed:
        addresses = resolver(parsed.hostname)
        if not addresses or not all(_is_permitted_address(address) for address in addresses):
            raise ValidationError(
                "target_not_allowed",
                "Only authorised loopback, private-network, or explicitly allowlisted targets are permitted.",
            )

    if parameter_name is not None:
        if not isinstance(parameter_name, str) or not PARAMETER_PATTERN.fullmatch(parameter_name):
            raise ValidationError("invalid_parameter", "parameter_name is invalid.")
        matches = [value for key, value in parse_qsl(parsed.query, keep_blank_values=True) if key == parameter_name]
        if not matches:
            raise ValidationError(
                "parameter_missing",
                "The named parameter must already exist in the target URL query string.",
            )
        if len(matches) > 1:
            raise ValidationError(
                "duplicate_parameter",
                "The named parameter must appear exactly once in the target URL.",
            )
    return url


def parse_cookie_string(value):
    if value in (None, ""):
        return {}
    if not isinstance(value, str) or len(value) > 4096 or "\r" in value or "\n" in value:
        raise ValidationError("invalid_cookies", "cookies must be a valid cookie string under 4096 characters.")
    cookie = SimpleCookie()
    try:
        cookie.load(value)
    except CookieError as error:  # pragma: no cover - implementation-dependent parser failure
        raise ValidationError("invalid_cookies", "cookies contains invalid syntax.") from error
    parsed = {key: morsel.value for key, morsel in cookie.items()}
    if not parsed:
        raise ValidationError("invalid_cookies", "cookies contains invalid syntax.")
    return parsed


def _bounded_number(data, field, default, minimum, maximum, cast=int):
    value = data.get(field, default)
    if isinstance(value, bool):
        raise ValidationError(f"invalid_{field}", f"{field} must be between {minimum} and {maximum}.")
    try:
        value = cast(value)
    except (TypeError, ValueError) as error:
        raise ValidationError(f"invalid_{field}", f"{field} must be between {minimum} and {maximum}.") from error
    if not minimum <= value <= maximum:
        raise ValidationError(f"invalid_{field}", f"{field} must be between {minimum} and {maximum}.")
    return value


def validate_scan_payload(data, allowed_hosts=None, resolver=resolve_host):
    if not isinstance(data, dict):
        raise ValidationError("invalid_json", "The request body must be a JSON object.")
    parameter = data.get("parameter_name")
    target = validate_target_url(data.get("target_url"), parameter, allowed_hosts, resolver)
    methods = data.get("detection_methods", ["boolean", "error", "response"])
    if not isinstance(methods, list) or not methods or any(not isinstance(item, str) for item in methods):
        raise ValidationError("invalid_methods", "detection_methods must be a non-empty array.")
    methods = list(dict.fromkeys(methods))
    if set(methods) - ALLOWED_METHODS:
        raise ValidationError("invalid_methods", "Supported methods are boolean, error, and response.")
    if not ({"boolean", "error"} & set(methods)):
        raise ValidationError("invalid_methods", "Select Boolean-based or error-based detection.")
    if "response" not in methods:
        methods.append("response")

    return {
        "target_url": target,
        "parameter_name": parameter,
        "detection_methods": methods,
        "timeout": _bounded_number(data, "timeout", 10, 1, 30, float),
        "retry_count": _bounded_number(data, "retry_count", 1, 0, 3),
        "validation_threshold": _bounded_number(data, "validation_threshold", 70, 50, 95),
        "cookies": parse_cookie_string(data.get("cookies")),
    }
