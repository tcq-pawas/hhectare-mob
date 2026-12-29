"""Map the external provider's send and verify contracts here."""
import json
from http.client import HTTPSConnection, HTTPException
from urllib.parse import urlsplit

from django.conf import settings


class ProviderUnavailable(Exception):
    pass


def _post(url, payload):
    try:
        endpoint = urlsplit(url)
        if (endpoint.scheme != "https" or not endpoint.hostname or endpoint.username
                or endpoint.fragment or not settings.OTP_API_TOKEN):
            raise ProviderUnavailable
        connection = HTTPSConnection(endpoint.hostname, endpoint.port, timeout=6)
        try:
            path = endpoint.path or "/"
            if endpoint.query:
                path += "?" + endpoint.query
            connection.request("POST", path, json.dumps(payload), {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {settings.OTP_API_TOKEN}",
            })
            response = connection.getresponse()
            if not 200 <= response.status < 300:
                raise ProviderUnavailable
            result = json.loads(response.read(65536))
            if not isinstance(result, dict):
                raise ProviderUnavailable
            return result
        finally:
            connection.close()
    except (ValueError, OSError, HTTPException) as exc:
        raise ProviderUnavailable from exc


def _payload(otp):
    return {
        "identifier": otp.identifier,
        "channel": otp.channel,
        "purpose": otp.purpose,
        "request_id": str(otp.pk),
    }


def send(otp):
    if not settings.OTP_API_VERIFY_URL or _post(settings.OTP_API_SEND_URL, _payload(otp)).get("sent") is not True:
        raise ProviderUnavailable


def verify(otp, code):
    result = _post(settings.OTP_API_VERIFY_URL, {**_payload(otp), "code": code})
    if not isinstance(result.get("verified"), bool):
        raise ProviderUnavailable
    return result["verified"]
