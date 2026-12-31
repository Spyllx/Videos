#!/usr/bin/env python3
"""Multi-platform social publishing autopilot (100% free hybrid stack).

Routes platforms automatically with `--provider auto` ($0/month, no credit card):
  - Zernio Free  (2 accounts free, unlimited): YouTube Shorts + TikTok
  - Buffer Free  (3 channels free, 10 queued/channel): Instagram Reels + Facebook Reels

Also supports forcing `--provider zernio` or `--provider buffer`.

Subcommands:
  - accounts                List connected accounts in Zernio and/or Buffer
  - publish                 Validate packaging & publish/schedule one video
  - schedule-batch          Schedule multiple videos strictly 1 per day
  - fix-youtube-published   Fix metadata on the 4 previously published YouTube Shorts
  - sync-facebook-branding    Update Facebook Page avatar, banner, and bio (Zernio)
  - analytics               Read account and post metrics from Zernio
  - quota                   Inspect live Zernio/Buffer queue limits & ElevenLabs quota

Uses only Python 3.12 standard library. Never prints ZERNIO_API_KEY or BUFFER_API_KEY.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import hashlib
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import audit_packaging  # noqa: E402

BASE_URL = "https://api.zernio.com/v2"
BUFFER_GRAPHQL_URL = "https://api.buffer.com"
BUFFER_UPLOAD_URL = "https://uploads.buffer.com/uploads"
BUFFER_UPLOAD_FROM_URL = "https://uploads.buffer.com/uploads/url"
ELEVENLABS_SUBSCRIPTION_URL = "https://api.elevenlabs.io/v1/user/subscription"

DEFAULT_TIMEZONE = "America/Caracas"
DEFAULT_PLATFORMS = ("youtube", "tiktok", "instagram", "facebook")
ZERNIO_FREE_PLATFORMS = ("youtube", "tiktok")
BUFFER_FREE_PLATFORMS = ("instagram", "facebook")
BUFFER_FREE_MAX_SCHEDULED_PER_CHANNEL = 10
DEFAULT_DAILY_SLOTS: dict[int, tuple[str, ...]] = {
    1: ("18:00:00",),
    2: ("13:00:00", "21:00:00"),
    3: ("12:30:00", "17:30:00", "21:30:00"),
}
MAX_BUFFER_SINGLE_UPLOAD_BYTES = 100 * 1024 * 1024  # 100 MiB

FACEBOOK_INTRO = (
    "Ingeniería, física y tecnología explicadas en <60 s ⚡ "
    "Cero relleno · 1 misterio técnico cada día."
)
FACEBOOK_DESCRIPTION = (
    "En Aprende Rápido destapamos la ingeniería y la ciencia oculta detrás de los "
    "objetos, máquinas y sistemas que usas todos los días.\n\n"
    "Cada video te muestra el mecanismo por dentro en menos de 60 segundos: cortes "
    "técnicos, física real y cero relleno. Un misterio nuevo cada día."
)

CONTENT_TYPE_MAP = {
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}

BUFFER_CREATE_POST_MUTATION = """mutation CreatePost($input: CreatePostInput!) {
  createPost(input: $input) {
    ... on PostActionSuccess {
      post {
        id
        status
        dueAt
        schedulingType
      }
    }
    ... on MutationError {
      message
    }
  }
}"""


class ZernioError(RuntimeError):
    """Raised when a Zernio or Buffer API call fails."""


AutopilotError = ZernioError


def get_api_key(required: bool = True) -> str:
    key = os.environ.get("ZERNIO_API_KEY", "").strip()
    if required and not key:
        print(
            "ERROR: Falta la variable de entorno ZERNIO_API_KEY.\n"
            "Configúrala en la tarjeta de credenciales segura o en GitHub Secrets "
            "antes de ejecutar comandos contra api.zernio.com.",
            file=sys.stderr,
        )
        raise SystemExit(2)
    return key


def get_buffer_api_key(required: bool = True) -> str:
    key = os.environ.get("BUFFER_API_KEY", "").strip()
    if required and not key:
        print(
            "ERROR: Falta la variable de entorno BUFFER_API_KEY.\n"
            "Configúrala en la tarjeta de credenciales segura o en GitHub Secrets "
            "antes de ejecutar comandos contra api.buffer.com.",
            file=sys.stderr,
        )
        raise SystemExit(2)
    return key


def _redact(text: str, secret: str) -> str:
    if secret:
        return text.replace(secret, "[REDACTED]")
    return text


def to_iso_with_offset(local_iso: str, timezone_name: str = DEFAULT_TIMEZONE) -> str:
    raw = local_iso.strip()
    if raw.endswith("Z"):
        return raw
    parsed = dt.datetime.fromisoformat(raw)
    if parsed.tzinfo is not None:
        return parsed.isoformat()
    tz = ZoneInfo(timezone_name)
    return parsed.replace(tzinfo=tz).isoformat()


def encode_tus_metadata(meta: dict[str, str]) -> str:
    pairs: list[str] = []
    for k, v in meta.items():
        b64 = base64.b64encode(str(v).encode("utf-8")).decode("ascii")
        pairs.append(f"{k} {b64}")
    return ",".join(pairs)


def route_platforms(
    requested: list[str],
    provider: str = "auto",
    has_zernio: bool = True,
    has_buffer: bool = True,
) -> dict[str, list[str]]:
    provider_norm = provider.strip().lower()
    if provider_norm == "zernio":
        return {"zernio": list(requested), "buffer": []}
    if provider_norm == "buffer":
        return {"zernio": [], "buffer": list(requested)}
    if provider_norm != "auto":
        raise ValueError(f"Proveedor desconocido: {provider!r} (usa auto, zernio o buffer)")

    routed: dict[str, list[str]] = {"zernio": [], "buffer": []}
    for plat in requested:
        p = plat.strip().lower()
        if p in ZERNIO_FREE_PLATFORMS:
            if has_zernio:
                routed["zernio"].append(p)
            elif has_buffer:
                routed["buffer"].append(p)
        elif p in BUFFER_FREE_PLATFORMS:
            if has_buffer:
                routed["buffer"].append(p)
            elif has_zernio:
                routed["zernio"].append(p)
        else:
            if has_zernio:
                routed["zernio"].append(p)
            elif has_buffer:
                routed["buffer"].append(p)
    return routed


def _request_json(
    method: str,
    path: str,
    api_key: str,
    body: dict[str, Any] | None = None,
    extra_headers: dict[str, str] | None = None,
    timeout: int = 60,
) -> Any:
    url = path if path.startswith("http") else f"{BASE_URL}{path}"
    headers: dict[str, str] = {
        "Authorization": f"Bearer {api_key}",
        "Accept": "application/json",
    }
    data_bytes: bytes | None = None
    if body is not None:
        data_bytes = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json"
    if extra_headers:
        headers.update(extra_headers)

    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            if not raw.strip():
                return {}
            return json.loads(raw)
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        detail = _redact(err_body, api_key)
        try:
            parsed = json.loads(err_body)
            detail = _redact(json.dumps(parsed, ensure_ascii=False), api_key)
        except json.JSONDecodeError:
            pass
        raise ZernioError(f"{method} {path} -> HTTP {exc.code}: {detail}") from None
    except urllib.error.URLError as exc:
        raise ZernioError(
            f"{method} {path} -> Error de red: {_redact(str(exc.reason), api_key)}"
        ) from None


# ---------------------------------------------------------------------------
# Zernio API v2 helpers (Free tier: 2 accounts, unlimited posts)
# ---------------------------------------------------------------------------


def detect_content_type(file_path: Path) -> str:
    suffix = file_path.suffix.lower()
    if suffix in CONTENT_TYPE_MAP:
        return CONTENT_TYPE_MAP[suffix]
    guessed, _ = mimetypes.guess_type(str(file_path))
    if guessed:
        return guessed
    raise ValueError(f"No se pudo determinar Content-Type para: {file_path}")


def upload_local_media(file_path: Path, api_key: str) -> str:
    if not file_path.is_file():
        raise FileNotFoundError(f"Archivo no encontrado: {file_path}")
    content_type = detect_content_type(file_path)
    stat = file_path.stat()
    size = stat.st_size
    idem_seed = f"{file_path.name}|{size}|{int(stat.st_mtime)}"
    idem_digest = hashlib.sha256(idem_seed.encode("utf-8")).hexdigest()[:32]
    upload_idem_key = f"aprende-rapido-upload-{idem_digest}"

    init_resp = _request_json(
        "POST",
        "/media/uploads",
        api_key,
        body={"filename": file_path.name, "contentType": content_type, "size": size},
        extra_headers={"Idempotency-Key": upload_idem_key},
    )
    upload_id = init_resp.get("id") or init_resp.get("uploadId")
    upload_url = init_resp.get("uploadUrl")
    fallback_url = init_resp.get("url") or init_resp.get("publicUrl")
    if not upload_id or not upload_url:
        raise ZernioError(f"Respuesta inesperada de /media/uploads: {init_resp}")

    file_bytes = file_path.read_bytes()
    put_req = urllib.request.Request(
        upload_url,
        data=file_bytes,
        headers={"Content-Type": content_type},
        method="PUT",
    )
    try:
        with urllib.request.urlopen(put_req, timeout=300) as resp:
            _ = resp.read()
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise ZernioError(f"PUT upload -> HTTP {exc.code}: {err_body}") from None

    complete_resp = _request_json("POST", f"/media/uploads/{upload_id}/complete", api_key, body={})
    final_url = complete_resp.get("url") or complete_resp.get("publicUrl") or fallback_url
    if not final_url:
        raise ZernioError(f"No se recibió URL final tras completar upload {upload_id}")
    return str(final_url)


def normalize_accounts_response(raw: Any) -> dict[str, dict[str, Any]]:
    if isinstance(raw, dict):
        items = raw.get("data")
        if items is None:
            items = raw.get("accounts")
        if items is None:
            items = []
    elif isinstance(raw, list):
        items = raw
    else:
        items = []

    by_platform: dict[str, dict[str, Any]] = {}
    for acc in items:
        if not isinstance(acc, dict):
            continue
        platform = str(acc.get("platform") or "").strip().lower()
        account_id = acc.get("id") or acc.get("_id")
        if not platform or not account_id:
            continue
        if platform not in by_platform:
            by_platform[platform] = {
                "id": str(account_id),
                "platform": platform,
                "username": acc.get("username") or acc.get("handle") or acc.get("name") or "",
                "name": acc.get("displayName") or acc.get("name") or "",
            }
    return by_platform


def list_accounts(api_key: str) -> dict[str, dict[str, Any]]:
    resp = _request_json("GET", "/accounts", api_key)
    return normalize_accounts_response(resp)


# ---------------------------------------------------------------------------
# Buffer Free GraphQL + Tus Upload helpers (3 channels, 10 queued/channel)
# ---------------------------------------------------------------------------


def buffer_graphql(
    query: str,
    api_key: str,
    variables: dict[str, Any] | None = None,
    timeout: int = 60,
) -> dict[str, Any]:
    body: dict[str, Any] = {"query": query}
    if variables is not None:
        body["variables"] = variables
    resp = _request_json("POST", BUFFER_GRAPHQL_URL, api_key, body=body, timeout=timeout)
    if isinstance(resp, dict) and resp.get("errors"):
        detail = _redact(json.dumps(resp["errors"], ensure_ascii=False), api_key)
        raise ZernioError(f"Buffer GraphQL error: {detail}")
    return resp


def buffer_list_channels(api_key: str) -> tuple[str, dict[str, dict[str, Any]]]:
    org_resp = buffer_graphql("query GetOrganizations { account { organizations { id name } } }", api_key)
    orgs = (((org_resp.get("data") or {}).get("account") or {}).get("organizations")) or []
    if not orgs or not orgs[0].get("id"):
        raise ZernioError("Buffer no devolvió ninguna organización para esta API Key.")
    org_id = str(orgs[0]["id"])

    ch_query = """query GetChannels($orgId: OrganizationId!) {
      channels(input: { organizationId: $orgId }) {
        id
        name
        displayName
        service
        type
        isQueuePaused
      }
    }"""
    ch_resp = buffer_graphql(ch_query, api_key, variables={"orgId": org_id})
    channels_raw = (ch_resp.get("data") or {}).get("channels") or []

    by_service: dict[str, dict[str, Any]] = {}
    for ch in channels_raw:
        if not isinstance(ch, dict):
            continue
        service = str(ch.get("service") or "").strip().lower()
        cid = ch.get("id")
        if service and cid and service not in by_service:
            by_service[service] = {
                "id": str(cid),
                "platform": service,
                "name": ch.get("displayName") or ch.get("name") or "",
                "type": ch.get("type") or "",
                "isQueuePaused": bool(ch.get("isQueuePaused")),
            }
    return org_id, by_service


def buffer_list_scheduled_posts(org_id: str, channel_id: str, api_key: str) -> list[dict[str, Any]]:
    query = """query GetScheduledPosts($orgId: OrganizationId!, $channelIds: [ChannelId!]!) {
      posts(
        first: 20
        input: {
          organizationId: $orgId
          filter: { status: [scheduled], channelIds: $channelIds }
        }
      ) {
        edges {
          node {
            id
            dueAt
            status
            channelId
          }
        }
      }
    }"""
    resp = buffer_graphql(query, api_key, variables={"orgId": org_id, "channelIds": [channel_id]})
    edges = (((resp.get("data") or {}).get("posts") or {}).get("edges")) or []
    return [edge["node"] for edge in edges if isinstance(edge, dict) and isinstance(edge.get("node"), dict)]


def buffer_get_queue_status(
    api_key: str,
    max_per_channel: int = BUFFER_FREE_MAX_SCHEDULED_PER_CHANNEL,
    timezone_name: str = DEFAULT_TIMEZONE,
) -> dict[str, Any]:
    org_id, channels = buffer_list_channels(api_key)
    tz = ZoneInfo(timezone_name)
    channels_status: dict[str, dict[str, Any]] = {}
    all_due_ats: set[str] = set()
    free_counts: list[int] = []

    for service, ch in channels.items():
        nodes = buffer_list_scheduled_posts(org_id, ch["id"], api_key)
        due_ats = sorted(str(n["dueAt"]) for n in nodes if n.get("dueAt"))
        all_due_ats.update(due_ats)
        count = len(nodes)
        free = max(0, max_per_channel - count)
        free_counts.append(free)
        latest_utc = due_ats[-1] if due_ats else None
        latest_local = None
        if latest_utc:
            parsed = dt.datetime.fromisoformat(latest_utc.replace("Z", "+00:00"))
            latest_local = parsed.astimezone(tz).isoformat()
        channels_status[service] = {
            "id": ch["id"],
            "name": ch["name"],
            "type": ch["type"],
            "isQueuePaused": ch["isQueuePaused"],
            "scheduledCount": count,
            "maxSlots": max_per_channel,
            "freeSlots": free,
            "scheduledDueAts": due_ats,
            "latestDueAt": latest_utc,
            "latestDueAtLocal": latest_local,
        }

    return {
        "organizationId": org_id,
        "maxSlotsPerChannel": max_per_channel,
        "minFreeSlots": min(free_counts) if free_counts else 0,
        "allScheduledDueAts": sorted(all_due_ats),
        "channels": channels_status,
    }


def elevenlabs_get_quota(api_key: str) -> dict[str, Any]:
    req = urllib.request.Request(
        ELEVENLABS_SUBSCRIPTION_URL,
        headers={"xi-api-key": api_key, "Accept": "application/json"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        err_body = _redact(exc.read().decode("utf-8", errors="replace"), api_key)
        raise ZernioError(f"GET elevenlabs subscription -> HTTP {exc.code}: {err_body}") from None
    except urllib.error.URLError as exc:
        raise ZernioError(
            f"GET elevenlabs subscription -> Error de red: {_redact(str(exc.reason), api_key)}"
        ) from None

    tier = str(data.get("tier") or "unknown").lower()
    char_count = int(data.get("character_count") or 0)
    char_limit = int(data.get("character_limit") or 0)
    remaining = max(0, char_limit - char_count)
    return {
        "tier": tier,
        "characterCount": char_count,
        "characterLimit": char_limit,
        "remainingCharacters": remaining,
        "estimatedVideosLeft": remaining // 850,
        "commercialLicense": tier != "free" and tier != "unknown",
        "nextResetUnix": data.get("next_character_count_reset_unix"),
    }


def buffer_upload_local_video(file_path: Path, org_id: str, api_key: str) -> str:
    if not file_path.is_file():
        raise FileNotFoundError(f"Archivo no encontrado: {file_path}")
    size = file_path.stat().st_size
    if size > MAX_BUFFER_SINGLE_UPLOAD_BYTES:
        raise ValueError(
            f"El archivo {file_path.name} supera 100 MB ({size} bytes) para subida Tus simple en Buffer."
        )

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Tus-Resumable": "1.0.0",
        "Content-Type": "application/offset+octet-stream",
        "Upload-Length": str(size),
        "Upload-Metadata": encode_tus_metadata(
            {"filename": file_path.name, "organizationId": org_id}
        ),
    }
    req = urllib.request.Request(
        BUFFER_UPLOAD_URL,
        data=file_path.read_bytes(),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as resp:
            asset = json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        err_body = _redact(exc.read().decode("utf-8", errors="replace"), api_key)
        raise ZernioError(f"Buffer upload HTTP {exc.code}: {err_body}") from None

    asset_id = asset.get("id")
    if not asset_id:
        raise ZernioError(f"Buffer no devolvió asset id al subir {file_path.name}: {asset}")
    return str(asset_id)


def _buffer_wait_asset_ready(asset_id: str, org_id: str, api_key: str) -> str:
    poll_query = """query GetAssets($orgId: OrganizationId!, $ids: [AssetId!]!) {
      assets(input: { organizationId: $orgId, ids: $ids }) {
        edges {
          node {
            id
            status
            type
          }
        }
      }
    }"""
    delay = 5
    for _ in range(6):
        time.sleep(delay)
        resp = buffer_graphql(poll_query, api_key, variables={"orgId": org_id, "ids": [asset_id]})
        edges = (((resp.get("data") or {}).get("assets") or {}).get("edges")) or []
        for edge in edges:
            node = (edge or {}).get("node") or {}
            if str(node.get("id")) == asset_id:
                status = str(node.get("status") or "").lower()
                if status == "ready":
                    return asset_id
                if status == "failed":
                    raise ZernioError(f"Buffer falló al procesar el video desde URL (asset {asset_id}).")
        delay = min(delay * 2, 60)
    raise ZernioError(f"Tiempo agotado esperando procesamiento de asset {asset_id} en Buffer.")


def buffer_upload_from_url(url: str, filename: str, org_id: str, api_key: str) -> str:
    resp = _request_json(
        "POST",
        BUFFER_UPLOAD_FROM_URL,
        api_key,
        body={"url": url, "metadata": {"filename": filename, "organizationId": org_id}},
        extra_headers={"Prefer": "wait=30"},
        timeout=90,
    )
    asset_id = resp.get("id")
    if not asset_id:
        raise ZernioError(f"Buffer no devolvió asset id para URL {url}: {resp}")
    if str(resp.get("status") or "").lower() == "processing":
        return _buffer_wait_asset_ready(str(asset_id), org_id, api_key)
    return str(asset_id)


def build_buffer_post_request(
    platform: str,
    channel_id: str,
    packaging: dict[str, Any],
    asset_id: str,
    scheduled_for: str | None = None,
    timezone: str = DEFAULT_TIMEZONE,
    publish_now: bool = False,
    draft: bool = False,
) -> dict[str, Any]:
    plat = platform.strip().lower()
    platforms_cfg = packaging["platforms"]
    if plat in ("instagram", "facebook"):
        cfg = platforms_cfg["instagram_facebook"]
        text = f"{cfg['caption'].strip()}\n\n{' '.join(cfg['hashtags'])}"
    elif plat == "youtube":
        cfg = platforms_cfg["youtube"]
        text = f"{cfg['description'].strip()}\n\n{' '.join(cfg['hashtags'])}"
    elif plat == "tiktok":
        cfg = platforms_cfg["tiktok"]
        text = f"{cfg['caption'].strip()}\n\n{' '.join(cfg['hashtags'])}"
    else:
        raise ValueError(f"Plataforma no soportada para Buffer: {platform!r}")

    input_obj: dict[str, Any] = {
        "text": text,
        "channelId": channel_id,
        "schedulingType": "automatic",
    }

    if draft:
        input_obj["mode"] = "addToQueue"
        input_obj["saveToDraft"] = True
    elif publish_now:
        input_obj["mode"] = "shareNow"
    elif scheduled_for:
        input_obj["mode"] = "customScheduled"
        input_obj["dueAt"] = to_iso_with_offset(scheduled_for, timezone)
    else:
        input_obj["mode"] = "addToQueue"

    if plat == "instagram":
        input_obj["assets"] = [
            {"video": {"id": asset_id, "metadata": {"thumbnailOffset": 1000}}}
        ]
        input_obj["metadata"] = {
            "instagram": {"type": "reel", "shouldShareToFeed": True}
        }
    elif plat == "facebook":
        input_obj["assets"] = [{"video": {"id": asset_id}}]
        input_obj["metadata"] = {"facebook": {"type": "reel"}}
    elif plat == "tiktok":
        input_obj["assets"] = [
            {"video": {"id": asset_id, "metadata": {"thumbnailOffset": 1000}}}
        ]
    elif plat == "youtube":
        input_obj["assets"] = [{"video": {"id": asset_id}}]
        input_obj["metadata"] = {
            "youtube": {"title": packaging["title"][:100], "categoryId": "28"}
        }

    return {"query": BUFFER_CREATE_POST_MUTATION, "variables": {"input": input_obj}}


# ---------------------------------------------------------------------------
# Shared packaging, scheduling & payload builders
# ---------------------------------------------------------------------------


def compute_idempotency_key(video_id: str, platforms: list[str], schedule_slot: str) -> str:
    sorted_platforms = ",".join(sorted(p.strip().lower() for p in platforms if p.strip()))
    seed = f"{video_id.strip()}|{sorted_platforms}|{schedule_slot.strip()}"
    digest = hashlib.sha256(seed.encode("utf-8")).hexdigest()[:32]
    return f"aprende-rapido-{digest}"


def parse_platforms(raw: str | None) -> list[str]:
    if not raw:
        return list(DEFAULT_PLATFORMS)
    out: list[str] = []
    for part in raw.split(","):
        p = part.strip().lower()
        if p and p not in out:
            out.append(p)
    return out


def find_default_cover(video_dir: Path) -> Path | None:
    assets_dir = video_dir / "assets"
    if not assets_dir.is_dir():
        return None
    for pattern in (
        "*-cover.jpg",
        "*-cover.jpeg",
        "*-cover.png",
        "*-thumb-16x9.jpg",
        "*-thumb-16x9.jpeg",
        "*-thumb-16x9.png",
        "*-thumb.jpg",
        "*-thumb.png",
    ):
        matches = sorted(assets_dir.glob(pattern))
        if matches:
            return matches[0]
    return None


def find_default_video(video_dir: Path) -> Path | None:
    out_dir = video_dir / "out"
    if not out_dir.is_dir():
        return None
    mp4s = sorted(out_dir.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)
    return mp4s[0] if mp4s else None


def load_and_audit_packaging(video_dir: Path) -> dict[str, Any]:
    pkg_path = video_dir / "packaging.json"
    if not pkg_path.is_file():
        raise FileNotFoundError(f"No existe packaging.json en {video_dir}")
    errors = audit_packaging.audit_file(pkg_path)
    if errors:
        joined = "\n  - ".join(errors)
        raise ValueError(f"packaging.json inválido ({pkg_path}):\n  - {joined}")
    return json.loads(pkg_path.read_text(encoding="utf-8"))


def build_post_payload(
    packaging: dict[str, Any],
    accounts_by_platform: dict[str, dict[str, Any]],
    video_url: str,
    cover_url: str | None = None,
    scheduled_for: str | None = None,
    timezone: str = DEFAULT_TIMEZONE,
    publish_now: bool = False,
    draft: bool = False,
    selected_platforms: list[str] | None = None,
) -> dict[str, Any]:
    requested = selected_platforms or list(DEFAULT_PLATFORMS)
    platforms_cfg = packaging["platforms"]
    yt_cfg = platforms_cfg.get("youtube")
    tt_cfg = platforms_cfg.get("tiktok")
    igfb_cfg = platforms_cfg.get("instagram_facebook")

    media_item: dict[str, Any] = {"type": "video", "url": video_url}
    if cover_url:
        media_item["thumbnail"] = cover_url

    entries: list[dict[str, Any]] = []
    for platform in requested:
        acc = accounts_by_platform.get(platform)
        if not acc:
            continue
        account_id = acc["id"]

        if platform == "youtube":
            if not yt_cfg:
                raise ValueError("Falta el bloque platforms.youtube en packaging.json")
            content = f"{yt_cfg['description'].strip()}\n\n{' '.join(yt_cfg['hashtags'])}"
            options: dict[str, Any] = {
                "title": packaging["title"][:100],
                "visibility": "public",
                "categoryId": "28",
                "madeForKids": False,
                "defaultLanguage": "es",
                "defaultAudioLanguage": "es",
                "firstComment": packaging["comment_question"],
            }
            if cover_url:
                options["thumbnailUrl"] = cover_url
            entries.append(
                {
                    "platform": "youtube",
                    "accountId": account_id,
                    "customContent": content,
                    "platformOptions": options,
                }
            )
        elif platform == "tiktok":
            if not tt_cfg:
                raise ValueError("Falta el bloque platforms.tiktok en packaging.json")
            content = f"{tt_cfg['caption'].strip()}\n\n{' '.join(tt_cfg['hashtags'])}"
            options = {
                "privacyLevel": "PUBLIC_TO_EVERYONE",
                "allowComment": True,
                "allowDuet": True,
                "allowStitch": True,
                "contentPreviewConfirmed": True,
                "expressConsentGiven": True,
            }
            if cover_url:
                options["thumbnailUrl"] = cover_url
            entries.append(
                {
                    "platform": "tiktok",
                    "accountId": account_id,
                    "customContent": content,
                    "platformOptions": options,
                }
            )
        elif platform == "instagram":
            if not igfb_cfg:
                raise ValueError("Falta el bloque platforms.instagram_facebook en packaging.json")
            content = f"{igfb_cfg['caption'].strip()}\n\n{' '.join(igfb_cfg['hashtags'])}"
            options = {
                "shareToFeed": True,
                "firstComment": packaging["comment_question"],
            }
            if cover_url:
                options["thumbnailUrl"] = cover_url
            entries.append(
                {
                    "platform": "instagram",
                    "accountId": account_id,
                    "customContent": content,
                    "platformOptions": options,
                }
            )
        elif platform == "facebook":
            if not igfb_cfg:
                raise ValueError("Falta el bloque platforms.instagram_facebook en packaging.json")
            content = f"{igfb_cfg['caption'].strip()}\n\n{' '.join(igfb_cfg['hashtags'])}"
            entries.append(
                {
                    "platform": "facebook",
                    "accountId": account_id,
                    "customContent": content,
                    "platformOptions": {},
                }
            )

    if not entries:
        raise ValueError(
            "Ninguna de las plataformas solicitadas está conectada: "
            + ", ".join(requested)
        )

    tag_source = (yt_cfg or {}).get("hashtags") or packaging.get("hashtags") or []
    yt_tags = [tag.lstrip("#").strip() for tag in tag_source if tag.lstrip("#").strip()]
    payload: dict[str, Any] = {
        "content": packaging["caption"],
        "tags": yt_tags,
        "mediaItems": [media_item],
        "platforms": entries,
    }

    if draft:
        payload["isDraft"] = True
    elif publish_now:
        payload["publishNow"] = True
    elif scheduled_for:
        payload["scheduledFor"] = to_iso_with_offset(scheduled_for, timezone)
        payload["timezone"] = timezone

    return payload


def parse_times(
    raw: str | None,
    fallback: str = "18:00:00",
    min_gap_hours: float = 3.0,
) -> list[str]:
    text = (raw or "").strip()
    items = [part.strip() for part in text.split(",") if part.strip()] if text else [fallback]
    parsed_times: list[dt.time] = []
    seen: set[dt.time] = set()
    for item in items:
        t_obj = dt.time.fromisoformat(item)
        if t_obj not in seen:
            seen.add(t_obj)
            parsed_times.append(t_obj)
    parsed_times.sort()
    for i in range(1, len(parsed_times)):
        prev_sec = parsed_times[i - 1].hour * 3600 + parsed_times[i - 1].minute * 60 + parsed_times[i - 1].second
        curr_sec = parsed_times[i].hour * 3600 + parsed_times[i].minute * 60 + parsed_times[i].second
        gap_h = (curr_sec - prev_sec) / 3600.0
        if gap_h < min_gap_hours:
            raise ValueError(
                f"Los horarios {parsed_times[i - 1].isoformat()} y {parsed_times[i].isoformat()} "
                f"están separados por {gap_h:.1f} h (mínimo recomendado: {min_gap_hours:.1f} h)."
            )
    return [t_obj.strftime("%H:%M:%S") for t_obj in parsed_times]


def compute_batch_schedule(
    video_dirs: list[str],
    start_date: str,
    time_str: str = "18:00:00",
    times: list[str] | None = None,
) -> list[tuple[str, str]]:
    base_date = dt.date.fromisoformat(start_date)
    slot_times = parse_times(",".join(times)) if times else parse_times(time_str)
    per_day = len(slot_times)
    schedule: list[tuple[str, str]] = []
    for idx, vdir in enumerate(video_dirs):
        day = base_date + dt.timedelta(days=idx // per_day)
        slot_time = slot_times[idx % per_day]
        schedule.append((vdir, f"{day.isoformat()}T{slot_time}"))
    return schedule


def compute_next_slots(
    count: int,
    times: list[str],
    timezone_name: str = DEFAULT_TIMEZONE,
    existing_due_ats: list[str] | None = None,
    now_local: dt.datetime | None = None,
    min_lead_minutes: int = 30,
    min_gap_hours: float = 3.0,
) -> list[str]:
    if count <= 0:
        return []
    tz = ZoneInfo(timezone_name)
    validated_times = parse_times(",".join(times), min_gap_hours=min_gap_hours)
    ref_now = now_local.astimezone(tz) if now_local is not None else dt.datetime.now(tz)
    earliest = ref_now + dt.timedelta(minutes=min_lead_minutes)

    booked: list[dt.datetime] = []
    for raw_due in existing_due_ats or []:
        if not raw_due:
            continue
        parsed = dt.datetime.fromisoformat(str(raw_due).strip().replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=tz)
        booked.append(parsed.astimezone(tz))

    min_gap_sec = min_gap_hours * 3600.0
    chosen: list[str] = []
    start_day = ref_now.date()
    for day_offset in range(60):
        day = start_day + dt.timedelta(days=day_offset)
        for t_str in validated_times:
            t_obj = dt.time.fromisoformat(t_str)
            candidate = dt.datetime.combine(day, t_obj, tzinfo=tz)
            if candidate < earliest:
                continue
            if any(abs((candidate - existing).total_seconds()) < min_gap_sec for existing in booked):
                continue
            booked.append(candidate)
            chosen.append(candidate.replace(tzinfo=None).isoformat(timespec="seconds"))
            if len(chosen) >= count:
                return chosen
    return chosen


def build_youtube_fix_payloads(repo_root: Path = REPO_ROOT) -> list[dict[str, Any]]:
    v4_pkg = load_and_audit_packaging(repo_root / "videos" / "video-04-agujero-ventana-avion")
    v3_pkg = load_and_audit_packaging(repo_root / "videos" / "video-03-aviones-blancos")

    def format_yt(pkg: dict[str, Any]) -> str:
        yt = pkg["platforms"]["youtube"]
        return f"{yt['description'].strip()}\n\n{' '.join(yt['hashtags'])}"

    common_opts = {
        "categoryId": "28",
        "madeForKids": False,
        "defaultLanguage": "es",
        "defaultAudioLanguage": "es",
    }

    return [
        {
            "videoId": "Lx68ZgXe-EE",
            "label": "video-04-agujero-ventana-avion",
            "body": {"content": format_yt(v4_pkg), "platformOptions": dict(common_opts)},
        },
        {
            "videoId": "6QO0B1ms5rk",
            "label": "video-03-aviones-blancos",
            "body": {"content": format_yt(v3_pkg), "platformOptions": dict(common_opts)},
        },
        {
            "videoId": "KR-a9wCoH5k",
            "label": "El truco oculto de la barra espaciadora",
            "body": {
                "content": (
                    "Si corriges texto tocando la pantalla, estás tardando el triple. "
                    "Pruébalo ahora mismo.\n\n"
                    "¿Ya conocías este atajo o seguías tocando letra por letra?\n\n"
                    "#Shorts #Productividad #Teclado #Tecnologia #AprendeRapido"
                ),
                "platformOptions": dict(common_opts),
            },
        },
        {
            "videoId": "dOdx2Tog0UM",
            "label": "Cómo enfriar una bebida caliente en minutos",
            "body": {
                "content": (
                    "El truco de física más simple para salir de un apuro. "
                    "Guárdalo para la próxima.\n\n"
                    "¿Cuánto tardó en enfriarse la última vez que lo probaste?\n\n"
                    "#Shorts #Fisica #CienciaCotidiana #DatosCuriosos #AprendeRapido"
                ),
                "platformOptions": dict(common_opts),
            },
        },
    ]


def _placeholder_accounts(platforms: list[str], prefix: str = "DRY_RUN") -> dict[str, dict[str, Any]]:
    return {
        p: {"id": f"{prefix}_{p.upper()}_ACCOUNT_ID", "platform": p, "username": f"dryrun_{p}"}
        for p in platforms
    }


def _resolve_video_dir(raw_path: str) -> Path:
    p = Path(raw_path)
    if p.is_absolute():
        return p
    if p.exists():
        return p.resolve()
    return (REPO_ROOT / p).resolve()


def _execute_publish(
    video_dir: Path,
    video_file: Path | None,
    video_url: str | None,
    cover_file: Path | None,
    cover_url: str | None,
    platforms: list[str],
    provider: str,
    scheduled_for: str | None,
    timezone: str,
    publish_now: bool,
    draft: bool,
    skip_validate: bool,
    dry_run: bool,
    zernio_accounts_cache: dict[str, dict[str, Any]] | None = None,
    buffer_cache: tuple[str, dict[str, dict[str, Any]]] | None = None,
) -> dict[str, Any]:
    packaging = load_and_audit_packaging(video_dir)
    resolved_cover_file = cover_file if cover_file is not None else find_default_cover(video_dir)
    resolved_video_file = video_file if video_file is not None else find_default_video(video_dir)

    if dry_run:
        routing = route_platforms(platforms, provider=provider, has_zernio=True, has_buffer=True)
        final_video_url = video_url or (
            f"local://{resolved_video_file}"
            if resolved_video_file
            else "https://example.com/VIDEO_PLACEHOLDER.mp4"
        )
        final_cover_url = cover_url or (
            f"local://{resolved_cover_file}" if resolved_cover_file else None
        )
        result: dict[str, Any] = {
            "dryRun": True,
            "provider": provider,
            "routing": routing,
            "zernio": None,
            "buffer": [],
        }

        if routing["zernio"]:
            z_payload = build_post_payload(
                packaging=packaging,
                accounts_by_platform=_placeholder_accounts(routing["zernio"], "DRY_RUN"),
                video_url=final_video_url,
                cover_url=final_cover_url,
                scheduled_for=scheduled_for,
                timezone=timezone,
                publish_now=publish_now,
                draft=draft,
                selected_platforms=routing["zernio"],
            )
            slot = "draft" if draft else ("now" if publish_now else (scheduled_for or "unscheduled"))
            z_idem = compute_idempotency_key(packaging["video_id"], routing["zernio"], slot)
            result["zernio"] = {"idempotencyKey": z_idem, "payload": z_payload}

        if routing["buffer"]:
            for plat in routing["buffer"]:
                b_req = build_buffer_post_request(
                    platform=plat,
                    channel_id=f"DRY_RUN_BUFFER_{plat.upper()}_CHANNEL_ID",
                    packaging=packaging,
                    asset_id="DRY_RUN_BUFFER_ASSET_ID",
                    scheduled_for=scheduled_for,
                    timezone=timezone,
                    publish_now=publish_now,
                    draft=draft,
                )
                result["buffer"].append({"platform": plat, "request": b_req})

        print(json.dumps(result, ensure_ascii=False, indent=2))
        return result

    z_key = get_api_key(required=(provider == "zernio"))
    b_key = get_buffer_api_key(required=(provider == "buffer"))
    if not z_key and not b_key:
        print(
            "ERROR: Se requiere al menos ZERNIO_API_KEY o BUFFER_API_KEY configurada.",
            file=sys.stderr,
        )
        raise SystemExit(2)

    routing = route_platforms(
        platforms, provider=provider, has_zernio=bool(z_key), has_buffer=bool(b_key)
    )
    out_result: dict[str, Any] = {"routing": routing, "zernio": None, "buffer": []}

    # --- Zernio Free (YouTube + TikTok) ---
    if routing["zernio"]:
        z_accounts = (
            zernio_accounts_cache if zernio_accounts_cache is not None else list_accounts(z_key)
        )
        if not video_url:
            if not resolved_video_file:
                raise FileNotFoundError(
                    f"No se encontró MP4 en {video_dir / 'out'}. Usa --video-file o --video-url."
                )
            print(f"[zernio/upload] Subiendo video: {resolved_video_file.name} ...")
            z_video_url = upload_local_media(resolved_video_file, z_key)
        else:
            z_video_url = video_url

        if cover_url:
            z_cover_url = cover_url
        elif resolved_cover_file and resolved_cover_file.is_file():
            print(f"[zernio/upload] Subiendo portada: {resolved_cover_file.name} ...")
            z_cover_url = upload_local_media(resolved_cover_file, z_key)
        else:
            z_cover_url = None

        z_payload = build_post_payload(
            packaging=packaging,
            accounts_by_platform=z_accounts,
            video_url=z_video_url,
            cover_url=z_cover_url,
            scheduled_for=scheduled_for,
            timezone=timezone,
            publish_now=publish_now,
            draft=draft,
            selected_platforms=routing["zernio"],
        )
        slot = "draft" if draft else ("now" if publish_now else (scheduled_for or "unscheduled"))
        z_idem = compute_idempotency_key(
            packaging["video_id"], [e["platform"] for e in z_payload["platforms"]], slot
        )
        if not skip_validate:
            print("[zernio/validate] Validando post con POST /v2/posts/validations ...")
            _request_json("POST", "/posts/validations", z_key, body=z_payload)
        print(f"[zernio/publish] Enviando POST /v2/posts (Idempotency-Key: {z_idem}) ...")
        out_result["zernio"] = _request_json(
            "POST",
            "/posts",
            z_key,
            body=z_payload,
            extra_headers={"Idempotency-Key": z_idem},
        )

    # --- Buffer Free (Instagram Reels + Facebook Reels) ---
    if routing["buffer"]:
        if buffer_cache is not None:
            org_id, b_channels = buffer_cache
        else:
            org_id, b_channels = buffer_list_channels(b_key)

        missing = [p for p in routing["buffer"] if p not in b_channels]
        if missing:
            print(
                f"[buffer] Aviso: canales no conectados aún en Buffer: {', '.join(missing)}",
                file=sys.stderr,
            )
        targets = [p for p in routing["buffer"] if p in b_channels]
        if targets:
            if resolved_video_file and resolved_video_file.is_file() and not video_url:
                print(f"[buffer/upload] Subiendo video Tus: {resolved_video_file.name} ...")
                asset_id = buffer_upload_local_video(resolved_video_file, org_id, b_key)
            elif video_url:
                fname = resolved_video_file.name if resolved_video_file else f"{packaging['video_id']}.mp4"
                print(f"[buffer/upload] Subiendo video desde URL: {fname} ...")
                asset_id = buffer_upload_from_url(video_url, fname, org_id, b_key)
            else:
                raise FileNotFoundError(
                    f"No se encontró MP4 en {video_dir / 'out'} ni se pasó --video-url para Buffer."
                )

            for plat in targets:
                channel_id = b_channels[plat]["id"]
                req_body = build_buffer_post_request(
                    platform=plat,
                    channel_id=channel_id,
                    packaging=packaging,
                    asset_id=asset_id,
                    scheduled_for=scheduled_for,
                    timezone=timezone,
                    publish_now=publish_now,
                    draft=draft,
                )
                print(f"[buffer/publish] Creando post en {plat} (canal {channel_id}) ...")
                resp = buffer_graphql(
                    req_body["query"], b_key, variables=req_body["variables"]
                )
                create_res = ((resp.get("data") or {}).get("createPost")) or {}
                if not create_res.get("post"):
                    err_msg = create_res.get("message") or json.dumps(resp, ensure_ascii=False)
                    raise ZernioError(f"Buffer createPost falló en {plat}: {err_msg}")
                out_result["buffer"].append({"platform": plat, "response": resp})

    print(json.dumps(out_result, ensure_ascii=False, indent=2))
    return out_result


def cmd_accounts(args: argparse.Namespace) -> int:
    provider = args.provider
    if args.dry_run:
        routing = route_platforms(list(DEFAULT_PLATFORMS), provider=provider, has_zernio=True, has_buffer=True)
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "provider": provider,
                    "zernio": _placeholder_accounts(routing["zernio"]) if routing["zernio"] else {},
                    "buffer": _placeholder_accounts(routing["buffer"], "DRY_RUN_BUF")
                    if routing["buffer"]
                    else {},
                },
                indent=2,
            )
        )
        return 0

    out: dict[str, Any] = {}
    z_key = get_api_key(required=(provider == "zernio"))
    b_key = get_buffer_api_key(required=(provider == "buffer"))
    if not z_key and not b_key:
        print("ERROR: Falta ZERNIO_API_KEY o BUFFER_API_KEY.", file=sys.stderr)
        return 2

    if provider in ("auto", "zernio") and z_key:
        out["zernio"] = list_accounts(z_key)
    if provider in ("auto", "buffer") and b_key:
        org_id, channels = buffer_list_channels(b_key)
        out["buffer"] = {"organizationId": org_id, "channels": channels}

    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0


def cmd_publish(args: argparse.Namespace) -> int:
    video_dir = _resolve_video_dir(args.video_dir)
    platforms = parse_platforms(args.platforms)
    _execute_publish(
        video_dir=video_dir,
        video_file=Path(args.video_file) if args.video_file else None,
        video_url=args.video_url,
        cover_file=Path(args.cover_file) if args.cover_file else None,
        cover_url=args.cover_url,
        platforms=platforms,
        provider=args.provider,
        scheduled_for=args.schedule,
        timezone=args.timezone,
        publish_now=args.publish_now,
        draft=args.draft,
        skip_validate=args.skip_validate,
        dry_run=args.dry_run,
    )
    return 0


def cmd_schedule_batch(args: argparse.Namespace) -> int:
    platforms = parse_platforms(args.platforms)
    slot_times = parse_times(args.times, fallback=args.time) if args.times else parse_times(args.time)
    plan = compute_batch_schedule(args.video_dirs, args.start_date, args.time, times=slot_times)
    z_cache = None
    b_cache = None
    if not args.dry_run:
        z_key = get_api_key(required=(args.provider == "zernio"))
        b_key = get_buffer_api_key(required=(args.provider == "buffer"))
        if z_key and args.provider in ("auto", "zernio"):
            z_cache = list_accounts(z_key)
        if b_key and args.provider in ("auto", "buffer"):
            b_cache = buffer_list_channels(b_key)

    for vdir_str, slot in plan:
        print(f"\n=== {vdir_str} -> {slot} ({args.timezone}) [{args.provider}] ===")
        _execute_publish(
            video_dir=_resolve_video_dir(vdir_str),
            video_file=None,
            video_url=None,
            cover_file=None,
            cover_url=None,
            platforms=platforms,
            provider=args.provider,
            scheduled_for=slot,
            timezone=args.timezone,
            publish_now=False,
            draft=False,
            skip_validate=False,
            dry_run=args.dry_run,
            zernio_accounts_cache=z_cache,
            buffer_cache=b_cache,
        )
    return 0


def cmd_quota(args: argparse.Namespace) -> int:
    provider = args.provider
    slot_times = parse_times(args.times, fallback="13:00:00,21:00:00")
    max_slots = max(1, int(args.max_slots))

    if args.dry_run:
        sample_next = compute_next_slots(
            count=4,
            times=slot_times,
            timezone_name=args.timezone,
        )
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "provider": provider,
                    "timezone": args.timezone,
                    "times": slot_times,
                    "zernio": {"unlimitedPosts": True, "accounts": _placeholder_accounts(["youtube", "tiktok"])},
                    "buffer": {
                        "maxSlotsPerChannel": max_slots,
                        "minFreeSlots": 4,
                        "channels": {
                            "instagram": {"scheduledCount": 6, "maxSlots": max_slots, "freeSlots": 4},
                            "facebook": {"scheduledCount": 6, "maxSlots": max_slots, "freeSlots": 4},
                        },
                    },
                    "recommendedNextSlots": sample_next,
                    "elevenlabs": {
                        "tier": "free",
                        "remainingCharacters": 4900,
                        "estimatedVideosLeft": 5,
                        "commercialLicense": False,
                    },
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    z_key = get_api_key(required=(provider == "zernio"))
    b_key = get_buffer_api_key(required=(provider == "buffer"))
    if not z_key and not b_key:
        print("ERROR: Falta ZERNIO_API_KEY o BUFFER_API_KEY.", file=sys.stderr)
        return 2

    out: dict[str, Any] = {
        "timezone": args.timezone,
        "times": slot_times,
        "zernio": None,
        "buffer": None,
        "recommendedNextSlots": [],
        "elevenlabs": None,
    }

    if provider in ("auto", "zernio") and z_key:
        out["zernio"] = {"unlimitedPosts": True, "accounts": list_accounts(z_key)}

    if provider in ("auto", "buffer") and b_key:
        b_status = buffer_get_queue_status(
            api_key=b_key,
            max_per_channel=max_slots,
            timezone_name=args.timezone,
        )
        out["buffer"] = b_status
        out["recommendedNextSlots"] = compute_next_slots(
            count=b_status["minFreeSlots"],
            times=slot_times,
            timezone_name=args.timezone,
            existing_due_ats=b_status["allScheduledDueAts"],
        )
        sync_queue = getattr(args, "sync_queue", None)
        if sync_queue:
            sync_path = Path(sync_queue)
            if not sync_path.is_absolute():
                sync_path = REPO_ROOT / sync_path
            out["queueSynced"] = _sync_quota_into_queue(
                sync_path,
                b_status,
                out["recommendedNextSlots"],
                ZoneInfo(args.timezone),
            )

    el_key = os.environ.get("ELEVEN_LABS_APIKEY", "").strip()
    if el_key:
        try:
            out["elevenlabs"] = elevenlabs_get_quota(el_key)
        except ZernioError as exc:
            out["elevenlabs"] = {"error": str(exc)}

    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0


def resolve_active_phase(config: dict[str, Any], today_local: dt.date) -> dict[str, Any]:
    phases = config.get("cadence_phases") or []
    if not phases:
        return {"name": "default", "videos_per_day": 2, "times": ["13:00:00", "21:00:00"]}
    iso_today = today_local.isoformat()
    for ph in phases:
        start_d = str(ph.get("start_date") or "")
        end_d = ph.get("end_date")
        if iso_today >= start_d and (end_d is None or iso_today <= str(end_d)):
            return ph
    return phases[-1]


def select_pending_queue_items(items: list[dict[str, Any]], capacity: int) -> list[dict[str, Any]]:
    limit = max(0, int(capacity))
    if limit == 0:
        return []
    selected: list[dict[str, Any]] = []
    for item in items:
        if not isinstance(item, dict):
            continue
        if str(item.get("status") or "").strip().lower() in ("pending", "partial"):
            selected.append(item)
            if len(selected) >= limit:
                break
    return selected


def _write_json_atomic(path: Path, data: dict[str, Any]) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def _sanitize_buffer_status(st: dict[str, Any], tz: ZoneInfo) -> dict[str, Any]:
    ch_clean: dict[str, Any] = {}
    for svc, info in (st.get("channels") or {}).items():
        if isinstance(info, dict):
            ch_clean[svc] = {
                "scheduledCount": info.get("scheduledCount"),
                "maxSlots": info.get("maxSlots"),
                "freeSlots": info.get("freeSlots"),
                "latestDueAtLocal": info.get("latestDueAtLocal"),
                "scheduledDueAts": info.get("scheduledDueAts") or [],
            }
    return {
        "checkedAt": dt.datetime.now(tz).isoformat(),
        "maxSlotsPerChannel": st.get("maxSlotsPerChannel"),
        "minFreeSlots": st.get("minFreeSlots"),
        "channels": ch_clean,
    }


def _quota_semantic_key(status_obj: dict[str, Any] | None, recommended_slots: list[str] | None) -> tuple[Any, ...]:
    if not isinstance(status_obj, dict):
        return (None, None, ())
    return (
        status_obj.get("minFreeSlots"),
        status_obj.get("channels"),
        tuple(recommended_slots or ()),
    )


def _sync_quota_into_queue(
    queue_path: Path,
    b_status: dict[str, Any],
    recommended_slots: list[str],
    tz: ZoneInfo,
) -> bool:
    queue_data = json.loads(queue_path.read_text(encoding="utf-8")) if queue_path.is_file() else {"items": []}
    sanitized = _sanitize_buffer_status(b_status, tz)
    old_key = _quota_semantic_key(queue_data.get("last_quota_after"), queue_data.get("recommended_next_slots"))
    new_key = _quota_semantic_key(sanitized, recommended_slots)
    if old_key == new_key:
        return False
    queue_data["last_quota_after"] = sanitized
    queue_data["recommended_next_slots"] = list(recommended_slots)
    _write_json_atomic(queue_path, queue_data)
    return True


def _extract_zernio_post_summary(z_obj: dict[str, Any]) -> dict[str, Any]:
    z_post = z_obj.get("post") if isinstance(z_obj.get("post"), dict) else z_obj
    return {
        "id": z_post.get("_id") or z_post.get("id") or z_obj.get("id"),
        "status": z_post.get("status") or z_obj.get("status"),
    }


def _probe_video_summary(video_file: Path) -> dict[str, Any] | None:
    import subprocess

    try:
        pr = subprocess.run(
            ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", str(video_file)],
            capture_output=True,
            text=True,
            check=True,
        )
        pinfo = json.loads(pr.stdout)
        vs = next((s for s in pinfo.get("streams", []) if s.get("codec_type") == "video"), {})
        aus = next((s for s in pinfo.get("streams", []) if s.get("codec_type") == "audio"), {})
        return {
            "file": video_file.name,
            "size_mb": round(video_file.stat().st_size / (1024 * 1024), 2),
            "video_codec": vs.get("codec_name"),
            "width": vs.get("width"),
            "height": vs.get("height"),
            "fps": vs.get("r_frame_rate"),
            "audio_codec": aus.get("codec_name"),
            "duration_s": round(float((pinfo.get("format") or {}).get("duration") or 0.0), 2),
        }
    except Exception:
        return None


def cmd_refill_queue(args: argparse.Namespace) -> int:
    import subprocess

    queue_path = Path(args.queue_file)
    if not queue_path.is_absolute():
        queue_path = REPO_ROOT / queue_path
    cfg_path = Path(args.config)
    if not cfg_path.is_absolute():
        cfg_path = REPO_ROOT / cfg_path

    config = json.loads(cfg_path.read_text(encoding="utf-8"))
    queue_data = json.loads(queue_path.read_text(encoding="utf-8")) if queue_path.is_file() else {"items": []}
    tz_name = str(config.get("timezone") or DEFAULT_TIMEZONE)
    tz = ZoneInfo(tz_name)
    now_local = dt.datetime.now(tz)
    phase = resolve_active_phase(config, now_local.date())
    active_times = parse_times(",".join(phase.get("times") or ["13:00:00", "21:00:00"]))

    buffer_cfg = ((config.get("providers") or {}).get("buffer_free")) or {}
    max_slots = int(buffer_cfg.get("max_scheduled_per_channel") or BUFFER_FREE_MAX_SCHEDULED_PER_CHANNEL)
    target_fill = int(buffer_cfg.get("target_queue_fill") or 9)
    max_per_run = max(1, int(args.max_per_run))

    items = queue_data.setdefault("items", [])

    if args.dry_run:
        capacity = min(4, max_per_run)
        pending = select_pending_queue_items(items, capacity)
        sample_slots = compute_next_slots(len(pending), active_times, tz_name, now_local=now_local)
        plan = [
            {
                "video_dir": it.get("video_dir"),
                "status": it.get("status"),
                "scheduled_for": it.get("scheduled_for") or (sample_slots[i] if i < len(sample_slots) else None),
            }
            for i, it in enumerate(pending)
        ]
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "phase": phase.get("name"),
                    "activeTimes": active_times,
                    "capacity": capacity,
                    "selectedCount": len(plan),
                    "plan": plan,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    b_key = get_buffer_api_key(required=True)
    b_status = buffer_get_queue_status(api_key=b_key, max_per_channel=max_slots, timezone_name=tz_name)
    min_free = int(b_status["minFreeSlots"])
    all_due = list(b_status["allScheduledDueAts"])

    reserve = max(0, max_slots - target_fill)
    if all_due:
        latest_dt = dt.datetime.fromisoformat(all_due[-1].replace("Z", "+00:00")).astimezone(tz)
        if (latest_dt - now_local).total_seconds() < 48 * 3600:
            reserve = 0
    else:
        reserve = 0

    queue_data["last_quota_before"] = _sanitize_buffer_status(b_status, tz)

    capacity = min(max(0, min_free - reserve), max_per_run)
    pending = select_pending_queue_items(items, capacity)
    if not pending or capacity == 0:
        queue_data["last_quota_after"] = queue_data["last_quota_before"]
        queue_data["recommended_next_slots"] = compute_next_slots(
            count=min_free,
            times=active_times,
            timezone_name=tz_name,
            existing_due_ats=all_due,
            now_local=now_local,
        )
        _write_json_atomic(queue_path, queue_data)
        print(
            json.dumps(
                {
                    "phase": phase.get("name"),
                    "activeTimes": active_times,
                    "minFreeSlots": min_free,
                    "capacity": capacity,
                    "scheduled": 0,
                    "message": "Sin huecos disponibles o sin videos pendientes en PUBLISH_QUEUE.json.",
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    open_slots = compute_next_slots(len(pending), active_times, tz_name, existing_due_ats=all_due, now_local=now_local)
    slot_idx = 0
    results: list[dict[str, Any]] = []
    publish_error: Exception | None = None

    for item in pending:
        vdir_rel = str(item.get("video_dir") or "").strip()
        if not vdir_rel:
            continue
        vdir = _resolve_video_dir(vdir_rel)
        slot = item.get("scheduled_for")
        if not slot:
            if slot_idx >= len(open_slots):
                break
            slot = open_slots[slot_idx]
            slot_idx += 1
            item["scheduled_for"] = slot

        try:
            video_file = find_default_video(vdir)
            if video_file is None and args.render_missing:
                print(f"[refill] Generando audio y video faltante para {vdir_rel} ...")
                if (vdir / "generate_audio.py").is_file():
                    subprocess.run([sys.executable, "generate_audio.py"], cwd=vdir, check=True)
                if find_default_video(vdir) is None and (vdir / "render_video.py").is_file():
                    subprocess.run([sys.executable, "render_video.py", "--workers", "3"], cwd=vdir, check=True)
                video_file = find_default_video(vdir)

            tl_path = vdir / "web" / "timeline.json"
            if tl_path.is_file():
                try:
                    tl_obj = json.loads(tl_path.read_text(encoding="utf-8"))
                    item["timeline_audit"] = tl_obj.get("audit")
                except Exception:
                    pass

            if video_file and video_file.is_file():
                probe_info = _probe_video_summary(video_file)
                if probe_info:
                    item["ffprobe"] = probe_info

            providers = item.setdefault("providers", {"zernio": None, "buffer": None})
            existing_buf_list = [e for e in (providers.get("buffer") or []) if isinstance(e, dict)]
            done_buf = {e.get("platform") for e in existing_buf_list if e.get("id")}

            if not providers.get("zernio"):
                z_res = _execute_publish(
                    video_dir=vdir,
                    video_file=video_file,
                    video_url=item.get("video_url"),
                    cover_file=None,
                    cover_url=item.get("cover_url"),
                    platforms=list(ZERNIO_FREE_PLATFORMS),
                    provider="zernio",
                    scheduled_for=slot,
                    timezone=tz_name,
                    publish_now=False,
                    draft=False,
                    skip_validate=False,
                    dry_run=False,
                )
                if z_res.get("zernio"):
                    providers["zernio"] = _extract_zernio_post_summary(z_res["zernio"])
                    item["status"] = "partial"
                    item.pop("last_error", None)
                    _write_json_atomic(queue_path, queue_data)

            for b_plat in BUFFER_FREE_PLATFORMS:
                if b_plat in done_buf:
                    continue
                b_res = _execute_publish(
                    video_dir=vdir,
                    video_file=video_file,
                    video_url=item.get("video_url"),
                    cover_file=None,
                    cover_url=item.get("cover_url"),
                    platforms=[b_plat],
                    provider="buffer",
                    scheduled_for=slot,
                    timezone=tz_name,
                    publish_now=False,
                    draft=False,
                    skip_validate=False,
                    dry_run=False,
                )
                for entry in (b_res.get("buffer") or []):
                    post = (((entry.get("response") or {}).get("data") or {}).get("createPost") or {}).get("post") or {}
                    existing_buf_list.append(
                        {
                            "platform": entry.get("platform") or b_plat,
                            "id": post.get("id"),
                            "status": post.get("status"),
                            "dueAt": post.get("dueAt"),
                        }
                    )
                    if post.get("id"):
                        done_buf.add(entry.get("platform") or b_plat)
                providers["buffer"] = existing_buf_list
                item["status"] = "partial"
                item.pop("last_error", None)
                _write_json_atomic(queue_path, queue_data)

            if providers.get("zernio") and all(p in done_buf for p in BUFFER_FREE_PLATFORMS):
                item["status"] = "scheduled"
                item.pop("last_error", None)
            else:
                item["status"] = "partial"
            _write_json_atomic(queue_path, queue_data)
            results.append({"video_dir": vdir_rel, "scheduled_for": slot, "status": item["status"]})
        except Exception as exc:
            item["last_error"] = str(exc)[:400]
            if item.get("status") != "scheduled":
                providers = item.get("providers") or {}
                if providers.get("zernio") or providers.get("buffer"):
                    item["status"] = "partial"
            _write_json_atomic(queue_path, queue_data)
            publish_error = exc
            break

    try:
        b_after = buffer_get_queue_status(api_key=b_key, max_per_channel=max_slots, timezone_name=tz_name)
        queue_data["last_quota_after"] = _sanitize_buffer_status(b_after, tz)
        queue_data["recommended_next_slots"] = compute_next_slots(
            count=int(b_after["minFreeSlots"]),
            times=active_times,
            timezone_name=tz_name,
            existing_due_ats=list(b_after["allScheduledDueAts"]),
            now_local=now_local,
        )
        _write_json_atomic(queue_path, queue_data)
    except Exception:
        pass

    if publish_error is not None:
        raise publish_error

    print(json.dumps({"phase": phase.get("name"), "scheduled": len(results), "results": results}, ensure_ascii=False, indent=2))
    return 0


def cmd_refill_longform(args: argparse.Namespace) -> int:
    import subprocess

    queue_path = Path(args.queue_file)
    if not queue_path.is_absolute():
        queue_path = REPO_ROOT / queue_path
    cfg_path = Path(args.config)
    if not cfg_path.is_absolute():
        cfg_path = REPO_ROOT / cfg_path

    config = json.loads(cfg_path.read_text(encoding="utf-8"))
    queue_data = json.loads(queue_path.read_text(encoding="utf-8")) if queue_path.is_file() else {"items": []}
    tz_name = str(((config.get("weekly_longform") or {}).get("timezone")) or config.get("timezone") or DEFAULT_TIMEZONE)
    default_voice = str(((config.get("tts") or {}).get("kokoro_voice")) or "femenina_humana")
    default_lang = str(((config.get("tts") or {}).get("kokoro_lang")) or "es-419")

    items = queue_data.setdefault("items", [])
    pending = select_pending_queue_items(items, capacity=1)
    if not pending:
        print(
            json.dumps(
                {
                    "dryRun": bool(args.dry_run),
                    "scheduled": 0,
                    "selected": None,
                    "message": "Sin especiales largos pendientes en LONGFORM_QUEUE.json.",
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    item = pending[0]
    ep_rel = str(item.get("episode_dir") or "").strip()
    if not ep_rel:
        raise ValueError("Falta episode_dir en el elemento pendiente de LONGFORM_QUEUE.json")
    title = str(item.get("title") or "").strip()
    short_dirs = [str(d).strip() for d in (item.get("short_dirs") or []) if str(d).strip()]
    slot = str(item.get("scheduled_for") or "").strip()
    voice = str(item.get("voice") or default_voice).strip()
    lang = str(item.get("lang") or default_lang).strip()

    if args.dry_run:
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "selected": ep_rel,
                    "episode_dir": ep_rel,
                    "title": title,
                    "scheduled_for": slot,
                    "short_count": len(short_dirs),
                    "voice": voice,
                    "lang": lang,
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    if not title or not short_dirs or not slot:
        raise ValueError("El especial largo pendiente requiere title, short_dirs y scheduled_for.")

    ep_dir = Path(ep_rel) if Path(ep_rel).is_absolute() else (REPO_ROOT / ep_rel)
    providers = item.setdefault("providers", {"zernio": None})

    try:
        mp4_path = find_default_video(ep_dir)
        if mp4_path is None and args.render_missing:
            cmd = [
                sys.executable,
                str(SCRIPTS_DIR / "build_weekly_longform.py"),
                "--episode-dir",
                ep_rel,
                "--title",
                title,
                "--short-dirs",
                *short_dirs,
                "--voice",
                voice,
                "--lang",
                lang,
                "--render-missing",
            ]
            subprocess.run(cmd, cwd=REPO_ROOT, check=True)
            mp4_path = find_default_video(ep_dir)
        if mp4_path is None:
            raise FileNotFoundError(f"No se encontró MP4 compilado en {ep_dir / 'out'}")

        probe_info = _probe_video_summary(mp4_path)
        if probe_info:
            item["ffprobe"] = probe_info

        if not providers.get("zernio"):
            pub_res = _execute_publish(
                video_dir=ep_dir,
                video_file=mp4_path,
                video_url=None,
                cover_file=None,
                cover_url=None,
                platforms=["youtube"],
                provider="zernio",
                scheduled_for=slot,
                timezone=tz_name,
                publish_now=False,
                draft=False,
                skip_validate=False,
                dry_run=False,
            )
            if pub_res.get("zernio"):
                providers["zernio"] = _extract_zernio_post_summary(pub_res["zernio"])

        item["status"] = "scheduled" if providers.get("zernio") else "partial"
        item.pop("last_error", None)
        _write_json_atomic(queue_path, queue_data)
    except Exception as exc:
        item["last_error"] = str(exc)[:400]
        if item.get("status") != "scheduled":
            item["status"] = "partial" if providers.get("zernio") else "pending"
        _write_json_atomic(queue_path, queue_data)
        raise

    print(
        json.dumps(
            {
                "scheduled": 1 if item["status"] == "scheduled" else 0,
                "episode_dir": ep_rel,
                "scheduled_for": slot,
                "status": item["status"],
                "zernio": providers.get("zernio"),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


def cmd_fix_youtube_published(args: argparse.Namespace) -> int:
    fixes = build_youtube_fix_payloads(REPO_ROOT)
    if args.dry_run:
        account_id = args.account_id or "DRY_RUN_YOUTUBE_ACCOUNT_ID"
        print(
            json.dumps(
                {"dryRun": True, "accountId": account_id, "edits": fixes},
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    api_key = get_api_key(required=True)
    account_id = args.account_id
    if not account_id:
        accounts = list_accounts(api_key)
        yt = accounts.get("youtube")
        if not yt:
            raise ZernioError("No hay ninguna cuenta de YouTube conectada en Zernio.")
        account_id = yt["id"]

    results = []
    for fix in fixes:
        vid = fix["videoId"]
        body_json = json.dumps(fix["body"], ensure_ascii=False, sort_keys=True)
        edit_digest = hashlib.sha256(f"{account_id}|{vid}|{body_json}".encode("utf-8")).hexdigest()[:32]
        edit_idem = f"aprende-rapido-yt-edit-{edit_digest}"
        print(f"[edit] Corrigiendo {vid} ({fix['label']}) (Idempotency-Key: {edit_idem}) ...")
        resp = _request_json(
            "POST",
            f"/accounts/{account_id}/youtube-videos/{vid}/edits",
            api_key,
            body=fix["body"],
            extra_headers={"Idempotency-Key": edit_idem},
        )
        results.append({"videoId": vid, "response": resp})
    print(json.dumps(results, ensure_ascii=False, indent=2))
    return 0


def cmd_sync_facebook_branding(args: argparse.Namespace) -> int:
    avatar_path = REPO_ROOT / "branding" / "aprende-rapido-avatar-1080x1080.png"
    cover_path = REPO_ROOT / "branding" / "aprende-rapido-banner-facebook-1640x624.png"

    if args.dry_run:
        account_id = args.account_id or "DRY_RUN_FACEBOOK_ACCOUNT_ID"
        payload = {
            "dryRun": True,
            "accountId": account_id,
            "pageImages": {
                "pictureUrl": args.avatar_url or f"local://{avatar_path}",
                "coverUrl": args.cover_url or f"local://{cover_path}",
            },
            "pageInfo": {
                "about": FACEBOOK_INTRO,
                "description": FACEBOOK_DESCRIPTION,
            },
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0

    api_key = get_api_key(required=True)
    account_id = args.account_id
    if not account_id:
        accounts = list_accounts(api_key)
        fb = accounts.get("facebook")
        if not fb:
            raise ZernioError("No hay ninguna Página de Facebook conectada en Zernio.")
        account_id = fb["id"]

    pic_url = args.avatar_url or upload_local_media(avatar_path, api_key)
    cov_url = args.cover_url or upload_local_media(cover_path, api_key)

    images_resp = _request_json(
        "PATCH",
        f"/accounts/{account_id}/page-images",
        api_key,
        body={"pictureUrl": pic_url, "coverUrl": cov_url},
    )

    info_resp: Any = None
    try:
        info_resp = _request_json(
            "PATCH",
            f"/accounts/{account_id}/page-info",
            api_key,
            body={"about": FACEBOOK_INTRO, "description": FACEBOOK_DESCRIPTION},
        )
    except ZernioError as exc:
        info_resp = {"warning": f"No se pudo actualizar page-info automáticamente: {exc}"}

    print(json.dumps({"pageImages": images_resp, "pageInfo": info_resp}, ensure_ascii=False, indent=2))
    return 0


def cmd_analytics(args: argparse.Namespace) -> int:
    end_date = dt.date.today()
    start_date = end_date - dt.timedelta(days=max(1, args.days))
    qs = urllib.parse.urlencode({"from": start_date.isoformat(), "to": end_date.isoformat()})
    if args.dry_run:
        print(
            json.dumps(
                {
                    "dryRun": True,
                    "queries": [f"/metrics/accounts?{qs}", f"/metrics/posts?{qs}"],
                },
                indent=2,
            )
        )
        return 0

    api_key = get_api_key(required=True)
    accounts_metrics = _request_json("GET", f"/metrics/accounts?{qs}", api_key)
    posts_metrics = _request_json("GET", f"/metrics/posts?{qs}", api_key)
    print(
        json.dumps(
            {
                "range": {"from": start_date.isoformat(), "to": end_date.isoformat()},
                "accounts": accounts_metrics,
                "posts": posts_metrics,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Autopiloto multirred gratuito Aprende Rápido (Zernio Free + Buffer Free)"
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_acc = sub.add_parser("accounts", help="Lista cuentas conectadas en Zernio y/o Buffer")
    p_acc.add_argument("--provider", choices=("auto", "zernio", "buffer"), default="auto")
    p_acc.add_argument("--dry-run", action="store_true")
    p_acc.set_defaults(func=cmd_accounts)

    p_pub = sub.add_parser("publish", help="Valida packaging y publica o programa un video")
    p_pub.add_argument("--video-dir", required=True)
    p_pub.add_argument("--video-file")
    p_pub.add_argument("--video-url")
    p_pub.add_argument("--cover-file")
    p_pub.add_argument("--cover-url")
    p_pub.add_argument("--platforms", default=",".join(DEFAULT_PLATFORMS))
    p_pub.add_argument("--provider", choices=("auto", "zernio", "buffer"), default="auto")
    p_pub.add_argument("--schedule", help="ISO local YYYY-MM-DDTHH:MM:SS")
    p_pub.add_argument("--timezone", default=DEFAULT_TIMEZONE)
    mode = p_pub.add_mutually_exclusive_group()
    mode.add_argument("--publish-now", action="store_true")
    mode.add_argument("--draft", action="store_true")
    p_pub.add_argument("--skip-validate", action="store_true")
    p_pub.add_argument("--dry-run", action="store_true")
    p_pub.set_defaults(func=cmd_publish)

    p_batch = sub.add_parser("schedule-batch", help="Programa varios videos a 1, 2 o 3 por día")
    p_batch.add_argument("--video-dirs", nargs="+", required=True)
    p_batch.add_argument("--start-date", required=True, help="YYYY-MM-DD")
    p_batch.add_argument("--time", default="18:00:00", help="HH:MM:SS")
    p_batch.add_argument("--times", help="Horarios diarios separados por coma (ej. 13:00:00,21:00:00)")
    p_batch.add_argument("--timezone", default=DEFAULT_TIMEZONE)
    p_batch.add_argument("--platforms", default=",".join(DEFAULT_PLATFORMS))
    p_batch.add_argument("--provider", choices=("auto", "zernio", "buffer"), default="auto")
    p_batch.add_argument("--dry-run", action="store_true")
    p_batch.set_defaults(func=cmd_schedule_batch)

    p_quota = sub.add_parser(
        "quota",
        help="Revisa capacidad en cola de Buffer Free, cuentas Zernio y créditos ElevenLabs",
    )
    p_quota.add_argument("--provider", choices=("auto", "zernio", "buffer"), default="auto")
    p_quota.add_argument("--times", default="13:00:00,21:00:00", help="Horarios diarios separados por coma")
    p_quota.add_argument("--timezone", default=DEFAULT_TIMEZONE)
    p_quota.add_argument("--max-slots", type=int, default=BUFFER_FREE_MAX_SCHEDULED_PER_CHANNEL)
    p_quota.add_argument("--sync-queue", help="Sincroniza cuota en vivo y huecos recomendados en PUBLISH_QUEUE.json")
    p_quota.add_argument("--dry-run", action="store_true")
    p_quota.set_defaults(func=cmd_quota)

    p_refill = sub.add_parser(
        "refill-queue",
        help="Recarga la cola rotativa de Buffer Free y Zernio desde PUBLISH_QUEUE.json",
    )
    p_refill.add_argument("--queue-file", default="PUBLISH_QUEUE.json")
    p_refill.add_argument("--config", default="AUTOPILOT_CONFIG.json")
    p_refill.add_argument("--max-per-run", type=int, default=3)
    p_refill.add_argument("--render-missing", action="store_true")
    p_refill.add_argument("--dry-run", action="store_true")
    p_refill.set_defaults(func=cmd_refill_queue)

    p_lf = sub.add_parser(
        "refill-longform",
        help="Compila y programa el siguiente especial semanal 16:9 en YouTube desde LONGFORM_QUEUE.json",
    )
    p_lf.add_argument("--queue-file", default="LONGFORM_QUEUE.json")
    p_lf.add_argument("--config", default="AUTOPILOT_CONFIG.json")
    p_lf.add_argument("--render-missing", action="store_true")
    p_lf.add_argument("--dry-run", action="store_true")
    p_lf.set_defaults(func=cmd_refill_longform)

    p_fix = sub.add_parser(
        "fix-youtube-published",
        help="Corrige descripciones de los 4 Shorts ya publicados en YouTube",
    )
    p_fix.add_argument("--account-id")
    p_fix.add_argument("--dry-run", action="store_true")
    p_fix.set_defaults(func=cmd_fix_youtube_published)

    p_fb = sub.add_parser(
        "sync-facebook-branding",
        help="Actualiza avatar, portada y bio de la Página de Facebook (vía Zernio)",
    )
    p_fb.add_argument("--account-id")
    p_fb.add_argument("--avatar-url")
    p_fb.add_argument("--cover-url")
    p_fb.add_argument("--dry-run", action="store_true")
    p_fb.set_defaults(func=cmd_sync_facebook_branding)

    p_ana = sub.add_parser("analytics", help="Lee métricas de cuentas y posts (vía Zernio)")
    p_ana.add_argument("--days", type=int, default=30)
    p_ana.add_argument("--dry-run", action="store_true")
    p_ana.set_defaults(func=cmd_analytics)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return args.func(args)
    except (ZernioError, FileNotFoundError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
