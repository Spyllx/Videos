#!/usr/bin/env python3
"""Validate all videos/*/packaging.json files against the v2 packaging standard."""

from __future__ import annotations

import json
import sys
from pathlib import Path

REQUIRED_KEYS = (
    "video_id",
    "category",
    "title",
    "caption",
    "comment_question",
    "sources",
    "platforms",
    "format",
)

REQUIRED_PLATFORMS = ("youtube", "tiktok", "instagram_facebook")

FORBIDDEN_BY_PLATFORM = {
    "youtube": {
        "#reels",
        "#tiktok",
        "#tiktokeducativo",
        "#fyp",
        "#parati",
        "#instareels",
    },
    "tiktok": {
        "#shorts",
        "#youtubeshorts",
        "#reels",
        "#instareels",
    },
    "instagram_facebook": {
        "#shorts",
        "#youtubeshorts",
        "#tiktok",
        "#tiktokeducativo",
        "#fyp",
    },
}


def validate_hashtags(
    platform: str,
    hashtags: object,
    errors: list[str],
    is_longform: bool = False,
) -> None:
    if not isinstance(hashtags, list):
        errors.append(f"platforms.{platform}.hashtags debe ser una lista")
        return

    if not (3 <= len(hashtags) <= 5):
        errors.append(
            f"platforms.{platform}.hashtags debe tener entre 3 y 5 elementos (tiene {len(hashtags)})"
        )

    lowered = set()
    for tag in hashtags:
        if not isinstance(tag, str) or not tag.startswith("#") or " " in tag:
            errors.append(f"platforms.{platform}.hashtags contiene un hashtag invalido: {tag!r}")
            continue
        low = tag.lower()
        lowered.add(low)
        if low in FORBIDDEN_BY_PLATFORM[platform]:
            errors.append(
                f"platforms.{platform}.hashtags contiene hashtag prohibido en {platform}: {tag}"
            )
        if is_longform and platform == "youtube" and low in ("#shorts", "#youtubeshorts"):
            errors.append(
                f"platforms.youtube.hashtags no debe incluir {tag} en videos largos 16:9"
            )

    if platform == "youtube" and not is_longform and "#shorts" not in lowered:
        errors.append("platforms.youtube.hashtags debe incluir #Shorts")


def validate_text_field(label: str, value: object, errors: list[str]) -> None:
    if not isinstance(value, str) or not value.strip():
        errors.append(f"{label} debe ser texto no vacio")
        return
    if "hashtags:" in value.lower():
        errors.append(f"{label} contiene el texto literal 'Hashtags:'")


def audit_file(path: Path) -> list[str]:
    errors: list[str] = []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [f"JSON invalido: {exc}"]

    if not isinstance(data, dict):
        return ["La raiz del JSON debe ser un objeto"]

    for key in REQUIRED_KEYS:
        if key not in data:
            errors.append(f"Falta clave obligatoria: {key}")

    validate_text_field("title", data.get("title"), errors)
    validate_text_field("caption", data.get("caption"), errors)
    validate_text_field("comment_question", data.get("comment_question"), errors)

    question = data.get("comment_question")
    if isinstance(question, str) and question.strip() and "?" not in question:
        errors.append("comment_question debe incluir '?'")

    sources = data.get("sources")
    if not isinstance(sources, list) or not sources or not all(
        isinstance(item, str) and item.strip() for item in sources
    ):
        errors.append("sources debe ser una lista no vacia de cadenas")

    fmt = data.get("format")
    is_longform = isinstance(fmt, dict) and fmt.get("aspect_ratio") == "16:9"

    platforms = data.get("platforms")
    if not isinstance(platforms, dict):
        errors.append("platforms debe ser un objeto")
        return errors

    required_plats = ("youtube",) if is_longform else REQUIRED_PLATFORMS
    for platform in required_plats:
        block = platforms.get(platform)
        if not isinstance(block, dict):
            errors.append(f"Falta bloque platforms.{platform}")
            continue

        text_key = "description" if platform == "youtube" else "caption"
        validate_text_field(f"platforms.{platform}.{text_key}", block.get(text_key), errors)
        if is_longform and platform == "youtube":
            desc = block.get("description")
            if isinstance(desc, str) and "00:00" not in desc:
                errors.append(
                    "platforms.youtube.description debe incluir capitulos desde '00:00' en videos 16:9"
                )
        validate_hashtags(platform, block.get("hashtags"), errors, is_longform=is_longform)

    if is_longform:
        for opt_plat in ("tiktok", "instagram_facebook"):
            block = platforms.get(opt_plat)
            if isinstance(block, dict):
                validate_text_field(f"platforms.{opt_plat}.caption", block.get("caption"), errors)
                validate_hashtags(opt_plat, block.get("hashtags"), errors, is_longform=True)

    return errors


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    files = sorted(repo_root.glob("videos/*/packaging.json")) + sorted(
        repo_root.glob("longform/*/packaging.json")
    )
    if not files:
        print("No se encontraron archivos packaging.json en videos/ o longform/", file=sys.stderr)
        return 1

    has_failures = False
    for path in files:
        rel = path.relative_to(repo_root)
        errors = audit_file(path)
        if errors:
            has_failures = True
            print(f"FAIL {rel}")
            for err in errors:
                print(f"  - {err}")
        else:
            print(f"OK   {rel}")

    return 1 if has_failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
