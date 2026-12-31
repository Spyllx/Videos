#!/usr/bin/env python3
"""Unit tests for scripts/autopilot_social.py (no network calls)."""

from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import autopilot_social as ap  # noqa: E402


class TestAutopilotSocial(unittest.TestCase):
    def setUp(self) -> None:
        self.v5_dir = REPO_ROOT / "videos" / "video-05-barras-de-carga"
        self.v5_pkg = ap.load_and_audit_packaging(self.v5_dir)
        self.accounts = {
            "youtube": {"id": "acc_yt", "platform": "youtube", "username": "aprenderapido"},
            "tiktok": {"id": "acc_tt", "platform": "tiktok", "username": "aprenderapido"},
            "instagram": {"id": "acc_ig", "platform": "instagram", "username": "aprenderapido"},
            "facebook": {"id": "acc_fb", "platform": "facebook", "username": "aprenderapido"},
        }

    def test_build_post_payload_all_four_platforms(self) -> None:
        payload = ap.build_post_payload(
            packaging=self.v5_pkg,
            accounts_by_platform=self.accounts,
            video_url="https://example.com/v5.mp4",
            cover_url="https://example.com/v5-cover.jpg",
            scheduled_for="2027-01-01T18:00:00",
            timezone="America/Caracas",
        )

        self.assertEqual(payload["scheduledFor"], "2027-01-01T18:00:00")
        self.assertEqual(payload["timezone"], "America/Caracas")
        self.assertEqual(payload["mediaItems"][0]["thumbnail"], "https://example.com/v5-cover.jpg")

        by_plat = {entry["platform"]: entry for entry in payload["platforms"]}
        self.assertEqual(set(by_plat.keys()), {"youtube", "tiktok", "instagram", "facebook"})

        # YouTube assertions
        yt = by_plat["youtube"]
        self.assertIn("#Shorts", yt["customContent"])
        self.assertNotIn("#Reels", yt["customContent"])
        self.assertNotIn("#TikTokEducativo", yt["customContent"])
        self.assertEqual(yt["platformOptions"]["categoryId"], "28")
        self.assertIs(yt["platformOptions"]["madeForKids"], False)
        self.assertTrue(yt["platformOptions"]["firstComment"].strip())
        self.assertEqual(yt["platformOptions"]["thumbnailUrl"], "https://example.com/v5-cover.jpg")

        # TikTok assertions
        tt = by_plat["tiktok"]
        self.assertNotIn("#Shorts", tt["customContent"])
        self.assertNotIn("#Reels", tt["customContent"])
        for field in (
            "privacyLevel",
            "allowComment",
            "allowDuet",
            "allowStitch",
            "contentPreviewConfirmed",
            "expressConsentGiven",
        ):
            self.assertIn(field, tt["platformOptions"])

        # Instagram assertions
        ig = by_plat["instagram"]
        self.assertIs(ig["platformOptions"]["shareToFeed"], True)
        self.assertEqual(ig["platformOptions"]["thumbnailUrl"], "https://example.com/v5-cover.jpg")
        self.assertTrue(ig["platformOptions"]["firstComment"].strip())
        self.assertNotIn("#Shorts", ig["customContent"])
        self.assertNotIn("#TikTokEducativo", ig["customContent"])

        # Facebook assertions
        fb = by_plat["facebook"]
        self.assertNotIn("#Shorts", fb["customContent"])
        self.assertNotIn("#TikTokEducativo", fb["customContent"])
        self.assertEqual(fb["platformOptions"], {})

    def test_idempotency_key_deterministic_and_unique(self) -> None:
        k1 = ap.compute_idempotency_key("video-05", ["youtube", "tiktok"], "2027-01-01T18:00:00")
        k2 = ap.compute_idempotency_key("video-05", ["tiktok", "youtube"], "2027-01-01T18:00:00")
        k3 = ap.compute_idempotency_key("video-06", ["youtube", "tiktok"], "2027-01-01T18:00:00")
        k4 = ap.compute_idempotency_key("video-05", ["youtube", "tiktok"], "2027-01-02T18:00:00")

        self.assertEqual(k1, k2)
        self.assertNotEqual(k1, k3)
        self.assertNotEqual(k1, k4)
        self.assertTrue(k1.startswith("aprende-rapido-"))

    def test_build_youtube_fix_payloads(self) -> None:
        fixes = ap.build_youtube_fix_payloads(REPO_ROOT)
        by_id = {item["videoId"]: item["body"]["content"] for item in fixes}
        self.assertEqual(
            set(by_id.keys()),
            {"Lx68ZgXe-EE", "6QO0B1ms5rk", "KR-a9wCoH5k", "dOdx2Tog0UM"},
        )
        for vid, content in by_id.items():
            self.assertIn("#Shorts", content, msg=vid)
            self.assertNotIn("#Reels", content, msg=vid)
            self.assertNotIn("#TikTokEducativo", content, msg=vid)
            self.assertNotIn("hashtags:", content.lower(), msg=vid)
        self.assertNotIn("fusible", by_id["Lx68ZgXe-EE"].lower())

    def test_compute_batch_schedule_daily_spacing(self) -> None:
        dirs = [f"videos/video-0{i}" for i in range(6, 11)]
        sched = ap.compute_batch_schedule(dirs, "2027-01-01", "18:00:00")
        self.assertEqual(
            [slot for _, slot in sched],
            [
                "2027-01-01T18:00:00",
                "2027-01-02T18:00:00",
                "2027-01-03T18:00:00",
                "2027-01-04T18:00:00",
                "2027-01-05T18:00:00",
            ],
        )

    def test_cli_dry_run_publish_and_fix(self) -> None:
        script = str(SCRIPTS_DIR / "autopilot_social.py")
        pub = subprocess.run(
            [
                sys.executable,
                script,
                "publish",
                "--video-dir",
                "videos/video-05-barras-de-carga",
                "--video-url",
                "https://example.com/v5.mp4",
                "--cover-url",
                "https://example.com/v5.jpg",
                "--schedule",
                "2027-01-01T18:00:00",
                "--dry-run",
            ],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(pub.returncode, 0, msg=pub.stderr)
        pub_json = json.loads(pub.stdout)
        self.assertTrue(pub_json["dryRun"])

        fix = subprocess.run(
            [sys.executable, script, "fix-youtube-published", "--dry-run"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(fix.returncode, 0, msg=fix.stderr)
        fix_json = json.loads(fix.stdout)
        self.assertEqual(len(fix_json["edits"]), 4)


if __name__ == "__main__":
    unittest.main()
