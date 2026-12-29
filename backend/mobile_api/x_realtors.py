import json
import socket
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urljoin, urlparse, urlunparse
from urllib.request import Request, urlopen

from django.conf import settings


class XRealtorsAPIError(Exception):
    def __init__(self, message, status_code=502, *, transient=False):
        self.transient = transient
        self.status_code = status_code
        super().__init__(message)


def _connection_error(error):
    reason = error.reason if isinstance(error, URLError) else error
    if isinstance(reason, socket.gaierror):
        detail = (
            "DNS lookup for x-realtors.in failed. Check the computer's "
            "DNS/network connection."
        )
    elif isinstance(reason, (TimeoutError, socket.timeout)):
        detail = (
            "Connection to x-realtors.in timed out. The API host is not "
            "responding; changing the token will not fix this."
        )
    else:
        detail = (
            "Could not connect to x-realtors.in. Check that the API host "
            "is reachable from the computer running Django."
        )
    return XRealtorsAPIError(detail, 502, transient=True)


def _external_url(path, params=None):
    base_url = settings.X_REALTORS_API_BASE_URL
    parsed = urlparse(base_url)
    if parsed.scheme not in {"https", "http"} or not parsed.netloc:
        raise XRealtorsAPIError("X-Realtors API URL is not a valid HTTP(S) URL.", 503)
    url = f"{base_url}/{path.lstrip('/')}"
    if params:
        url = f"{url}?{urlencode(params)}"
    return url


def _get_json(path, params=None, timeout=15):
    configured_token = settings.X_REALTORS_API_TOKEN
    public_headers = {
        "Accept": "application/json",
        "User-Agent": "Hhectare-Mobile-API/1.0",
    }
    request_headers = dict(public_headers)
    if configured_token:
        if configured_token.lower().startswith(("bearer ", "token ")):
            authorization = configured_token
        else:
            scheme = settings.X_REALTORS_API_AUTH_SCHEME or ("Bearer" if configured_token.count(".") == 2 else "Token")
            authorization = f"{scheme} {configured_token}"
        request_headers["Authorization"] = authorization
    url = _external_url(path, params)

    def read_json(headers):
        request = Request(url, headers=headers, method="GET")
        with urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))

    try:
        return read_json(request_headers)
    except HTTPError as error:
        # The property feed is public. A stale or wrong optional credential
        # must not hide public listings, so retry a rejected credential once
        # without Authorization.
        if configured_token and error.code in {401, 403}:
            try:
                return read_json(public_headers)
            except HTTPError as public_error:
                error = public_error
            except (URLError, TimeoutError, OSError) as network_error:
                raise _connection_error(network_error) from None
            except (UnicodeDecodeError, json.JSONDecodeError):
                raise XRealtorsAPIError("X-Realtors API returned invalid JSON.", 502) from None
        upstream_detail = ""
        try:
            error_payload = json.loads(error.read().decode("utf-8"))
            upstream_detail = error_payload.get("detail", "")
            if not isinstance(upstream_detail, str):
                upstream_detail = ""
            upstream_detail = upstream_detail.replace(configured_token, "[redacted]")[:200]
        except (UnicodeDecodeError, json.JSONDecodeError, AttributeError):
            pass
        if error.code in {401, 403}:
            raise XRealtorsAPIError(
                f"X-Realtors rejected the configured credential (HTTP {error.code})"
                + (f": {upstream_detail}" if upstream_detail else "."),
                502,
            ) from error
        raise XRealtorsAPIError(
            f"X-Realtors API returned HTTP {error.code}.", 502, transient=error.code >= 500
        ) from error
    except (URLError, TimeoutError, OSError) as network_error:
        raise _connection_error(network_error) from None
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise XRealtorsAPIError("X-Realtors API returned invalid JSON.", 502) from None


def list_properties(search=""):
    params = {"ordering": "-created_at", "page": 1}
    if search.strip():
        params["search"] = search.strip()
    properties = []
    for page in range(1, 101):
        params["page"] = page
        # urllib applies this per address. Leave room for IPv6 and IPv4
        # connection attempts before the mobile client's 30-second deadline.
        payload = _get_json("api/v1/properties/", params, timeout=10)
        if isinstance(payload, dict):
            rows = payload.get("results", payload.get("data", payload.get("properties")))
            has_next = bool(payload.get("next") or payload.get("has_next"))
        else:
            rows = payload
            has_next = False
        if not isinstance(rows, list):
            raise XRealtorsAPIError("X-Realtors property response had an unexpected format.")
        properties.extend(_to_mobile_property(row) for row in rows if isinstance(row, dict))
        if not has_next or not rows:
            return properties
    raise XRealtorsAPIError("X-Realtors returned more than 100 pages of properties; refusing an incomplete feed.")


def _to_mobile_property(row):
    category_name = str(row.get("category") or "").lower()
    display_category = str(row.get("category_display") or row.get("category") or "").lower()
    if "residential" in category_name or "residential" in display_category:
        category = "Residential"
    elif "commercial" in category_name or "commercial" in display_category:
        category = "Commercial"
    elif any(value in display_category for value in ("weekend farm", "farm plot", "farmhouse")):
        category = "Farmhouse"
    else:
        category = "Agricultural"

    location = str(row.get("location") or "")
    area_units = {
        "sqft": "Sq.Ft",
        "sqyard": "Sq.Yd",
        "acre": "Acres",
        "bigha": "Bigha",
        "hectare": "Hectares",
    }
    project_size = row.get("project_size_acre")
    total_area = row.get("total_area")
    area_value = row.get("area_sqft")
    if project_size not in (None, ""):
        project_size = str(project_size).strip()
        area = (
            project_size
            if any(unit in project_size.lower() for unit in ("acre", "sq", "hectare", "bigha"))
            else f"{project_size} Acres"
        )
    elif total_area not in (None, ""):
        unit = str(row.get("area_unit") or "").lower()
        area = f"{total_area} {area_units.get(unit, unit)}".strip()
    elif area_value not in (None, ""):
        area = f"{area_value} Sq.Ft"
    else:
        # plot_sizes and area may already contain formatted values such as
        # "5000 Sq Ft - 1 Acre"; preserve those labels instead of guessing.
        area = str(row.get("plot_sizes") or row.get("area") or "").strip()
    media = []
    seen_media = set()

    def add_media(values, media_type):
        if isinstance(values, dict):
            values = (
                values.get("results")
                or values.get("images")
                or values.get("items")
                or [values]
            )
        if not isinstance(values, list):
            values = [values]
        for value in values:
            uri = _media_url(value)
            if uri and uri not in seen_media:
                media.append({"uri": uri, "type": media_type})
                seen_media.add(uri)

    # Keep alternate URLs if the featured object is missing from storage.
    for field in ("featured_image", "featured_image_url", "image", "image_url",
                  "images", "property_images", "gallery_images", "photos"):
        add_media(row.get(field), "image")
    for field in ("videos", "property_video", "property_video_url", "drone_video",
                  "drone_video_url", "video", "video_url"):
        add_media(row.get(field), "video")
    mixed = row.get("media") or []
    if isinstance(mixed, dict):
        mixed = mixed.get("results") or mixed.get("items") or [mixed]
    if isinstance(mixed, list):
        for entry in mixed:
            kind = entry.get("type", entry.get("media_type", "")) if isinstance(entry, dict) else ""
            video = str(kind).lower().startswith("video") or urlparse(_media_url(entry)).path.lower().endswith(
                (".mp4", ".mov", ".webm", ".m4v")
            )
            add_media(entry, "video" if video else "image")
    image = next((item["uri"] for item in media if item["type"] == "image"), "")

    return {
        "id": f"xr-{row.get('id', row.get('slug', 'unknown'))}",
        "title": str(row.get("title") or "Land listing"),
        "location": location,
        "district": location.rsplit(",", 1)[-1].strip() if location else "",
        "category": category,
        "area": area,
        "price": row.get("price") or 0,
        "image": image,
        "media": media,
        "verified": False,
        "description": str(row.get("public_description") or row.get("description") or ""),
        "seller": str(row.get("seller_name") or "X-Realtors seller"),
        "views": int(row.get("property_views_count") or 0),
        "enquiries": int(row.get("inquiry_count") or row.get("lead_count") or 0),
        "status": "Active",
        "source": "x-realtors",
        "propertyType": row.get("property_type", "sale"),
    }


def _media_url(value):
    if isinstance(value, dict):
        value = next(
            (
                value.get(key)
                for key in ("url", "uri", "image", "video", "file", "src", "image_url", "video_url", "file_url")
                if value.get(key)
            ),
            "",
        )
    if not isinstance(value, str):
        return ""
    value = value.strip()
    if not value:
        return ""
    if value.startswith("//"):
        return f"https:{value}"
    parsed_value = urlparse(value)
    if parsed_value.scheme == "http":
        base_host = (urlparse(settings.X_REALTORS_API_BASE_URL).hostname or "").lower()
        media_host = (parsed_value.hostname or "").lower()
        if base_host and (media_host == base_host or media_host.endswith(f".{base_host}")):
            return urlunparse(
                (
                    "https",
                    parsed_value.netloc,
                    parsed_value.path,
                    parsed_value.params,
                    parsed_value.query,
                    parsed_value.fragment,
                )
            )
        return value
    if parsed_value.scheme == "https":
        return value
    base_url = settings.X_REALTORS_API_BASE_URL.rstrip("/") + "/"
    if value.startswith("/"):
        base = urlparse(base_url)
        relative = urlparse(value)
        return urlunparse(
            (base.scheme, base.netloc, relative.path, relative.params, relative.query, relative.fragment)
        )
    return urljoin(base_url, value)
