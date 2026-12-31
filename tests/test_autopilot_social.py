#!/usr/bin/env python3
"""Unit tests for scripts/autopilot_social.py (no network calls)."""

from __future__ import annotations

import base64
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

        self.assertEqual(payload["scheduledFor"], "2027-01-01T18:00:00-04:00")
        self.assertEqual(payload["timezone"], "America/Caracas")
        self.assertEqual(payload["mediaItems"][0]["thumbnail"], "https://example.com/v5-cover.jpg")

        by_plat = {entry["platform"]: entry for entry in payload["platforms"]}
        self.assertEqual(set(by_plat.keys()), {"youtube", "tiktok", "instagram", "facebook"})

        yt = by_plat["youtube"]
        self.assertIn("#Shorts", yt["customContent"])
        self.assertNotIn("#Reels", yt["customContent"])
        self.assertNotIn("#TikTokEducativo", yt["customContent"])
        self.assertEqual(yt["platformOptions"]["categoryId"], "28")
        self.assertIs(yt["platformOptions"]["madeForKids"], False)
        self.assertTrue(yt["platformOptions"]["firstComment"].strip())
        self.assertEqual(yt["platformOptions"]["thumbnailUrl"], "https://example.com/v5-cover.jpg")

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
        self.assertEqual(tt["platformOptions"]["thumbnailUrl"], "https://example.com/v5-cover.jpg")

        ig = by_plat["instagram"]
        self.assertIs(ig["platformOptions"]["shareToFeed"], True)
        self.assertEqual(ig["platformOptions"]["thumbnailUrl"], "https://example.com/v5-cover.jpg")
        self.assertTrue(ig["platformOptions"]["firstComment"].strip())
        self.assertNotIn("#Shorts", ig["customContent"])
        self.assertNotIn("#TikTokEducativo", ig["customContent"])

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

    def test_route_platforms_free_hybrid(self) -> None:
        all_plats = ["youtube", "tiktok", "instagram", "facebook"]
        routed = ap.route_platforms(all_plats, provider="auto", has_zernio=True, has_buffer=True)
        self.assertEqual(routed["zernio"], ["youtube", "tiktok"])
        self.assertEqual(routed["buffer"], ["instagram", "facebook"])

        only_z = ap.route_platforms(all_plats, provider="auto", has_zernio=True, has_buffer=False)
        self.assertEqual(only_z["zernio"], all_plats)
        self.assertEqual(only_z["buffer"], [])

        only_b = ap.route_platforms(all_plats, provider="auto", has_zernio=False, has_buffer=True)
        self.assertEqual(only_b["zernio"], [])
        self.assertEqual(only_b["buffer"], all_plats)

    def test_to_iso_with_offset_caracas(self) -> None:
        self.assertEqual(
            ap.to_iso_with_offset("2027-01-01T18:00:00", "America/Caracas"),
            "2027-01-01T18:00:00-04:00",
        )
        self.assertEqual(
            ap.to_iso_with_offset("2027-01-01T22:00:00Z", "America/Caracas"),
            "2027-01-01T22:00:00Z",
        )

    def test_encode_tus_metadata(self) -> None:
        encoded = ap.encode_tus_metadata({"filename": "short.mp4", "organizationId": "org_123"})
        parts = dict(item.split(" ", 1) for item in encoded.split(","))
        self.assertEqual(base64.b64decode(parts["filename"]).decode("utf-8"), "short.mp4")
        self.assertEqual(base64.b64decode(parts["organizationId"]).decode("utf-8"), "org_123")

    def test_build_buffer_post_request_ig_and_fb(self) -> None:
        ig_req = ap.build_buffer_post_request(
            platform="instagram",
            channel_id="ch_ig",
            packaging=self.v5_pkg,
            asset_id="asset_1",
            scheduled_for="2027-01-01T18:00:00",
            timezone="America/Caracas",
        )
        ig_in = ig_req["variables"]["input"]
        self.assertEqual(ig_in["metadata"]["instagram"], {"type": "reel", "shouldShareToFeed": True})
        self.assertEqual(ig_in["mode"], "customScheduled")
        self.assertEqual(ig_in["dueAt"], "2027-01-01T18:00:00-04:00")
        self.assertEqual(ig_in["assets"][0]["video"]["metadata"]["thumbnailOffset"], 1000)
        self.assertNotIn("#Shorts", ig_in["text"])
        self.assertNotIn("#TikTokEducativo", ig_in["text"])

        fb_req = ap.build_buffer_post_request(
            platform="facebook",
            channel_id="ch_fb",
            packaging=self.v5_pkg,
            asset_id="asset_1",
            scheduled_for="2027-01-01T18:00:00",
            timezone="America/Caracas",
        )
        fb_in = fb_req["variables"]["input"]
        self.assertEqual(fb_in["metadata"]["facebook"], {"type": "reel"})
        self.assertNotIn("firstComment", fb_in["metadata"]["facebook"])
        self.assertNotIn("#Shorts", fb_in["text"])
        self.assertNotIn("#TikTokEducativo", fb_in["text"])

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

    def test_cli_dry_run_hybrid_auto(self) -> None:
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
                "--provider",
                "auto",
                "--dry-run",
            ],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(pub.returncode, 0, msg=pub.stderr)
        data = json.loads(pub.stdout)
        self.assertEqual(data["routing"]["zernio"], ["youtube", "tiktok"])
        self.assertEqual(data["routing"]["buffer"], ["instagram", "facebook"])
        self.assertEqual(len(data["buffer"]), 2)

    def test_parse_times_valid_and_gap_validation(self) -> None:
        self.assertEqual(ap.parse_times("20:00:00,09:00:00"), ["09:00:00", "20:00:00"])
        self.assertEqual(
            ap.parse_times("14:00:00,20:00:00,08:00:00,08:00:00"),
            ["08:00:00", "14:00:00", "20:00:00"],
        )
        with self.assertRaises(ValueError):
            ap.parse_times("09:00:00,11:00:00")

    def test_compute_batch_schedule_multi_slots(self) -> None:
        dirs = [f"videos/v{i}" for i in range(1, 7)]
        s2 = ap.compute_batch_schedule(dirs[:4], "2027-01-01", times=["09:00:00", "20:00:00"])
        self.assertEqual(
            [slot for _, slot in s2],
            [
                "2027-01-01T09:00:00",
                "2027-01-01T20:00:00",
                "2027-01-02T09:00:00",
                "2027-01-02T20:00:00",
            ],
        )
        s3 = ap.compute_batch_schedule(dirs, "2027-01-07", times=["08:00:00", "14:00:00", "20:00:00"])
        self.assertEqual(
            [slot for _, slot in s3],
            [
                "2027-01-07T08:00:00",
                "2027-01-07T14:00:00",
                "2027-01-07T20:00:00",
                "2027-01-08T08:00:00",
                "2027-01-08T14:00:00",
                "2027-01-08T20:00:00",
            ],
        )

    def test_compute_next_slots_skips_past_and_collisions(self) -> None:
        import datetime as dt
        from zoneinfo import ZoneInfo

        tz = ZoneInfo("America/Caracas")
        # Dec 31, 2026 at 09:45 VET -> 09:00 today is past; 18:00 today is booked (20:00 collides within 3h!)
        now_local = dt.datetime(2026, 12, 31, 9, 45, tzinfo=tz)
        existing = [
            "2026-12-31T22:00:00.000Z",  # 2026-12-31 18:00 VET
            "2027-01-01T22:00:00.000Z",  # 2027-01-01 18:00 VET
            "2027-01-02T22:00:00.000Z",  # 2027-01-02 18:00 VET
        ]
        slots = ap.compute_next_slots(
            count=3,
            times=["09:00:00", "20:00:00"],
            timezone_name="America/Caracas",
            existing_due_ats=existing,
            now_local=now_local,
            min_lead_minutes=30,
            min_gap_hours=3.0,
        )
        # Should pick open morning slots on Jan 1, Jan 2, Jan 3 (skipping Dec 31 09:00 past & Dec 31/Jan 1/Jan 2 20:00 colliding with 18:00!)
        self.assertEqual(
            slots,
            [
                "2027-01-01T09:00:00",
                "2027-01-02T09:00:00",
                "2027-01-03T09:00:00",
            ],
        )

    def test_cli_dry_run_quota(self) -> None:
        script = str(SCRIPTS_DIR / "autopilot_social.py")
        res = subprocess.run(
            [
                sys.executable,
                script,
                "quota",
                "--provider",
                "auto",
                "--times",
                "09:00:00,20:00:00",
                "--timezone",
                "America/Caracas",
                "--dry-run",
            ],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(res.returncode, 0, msg=res.stderr)
        data = json.loads(res.stdout)
        self.assertTrue(data["dryRun"])
        self.assertEqual(data["buffer"]["minFreeSlots"], 4)
        self.assertEqual(len(data["recommendedNextSlots"]), 4)

    def test_resolve_active_phase_and_select_pending(self) -> None:
        import datetime as dt

        cfg = json.loads((REPO_ROOT / "AUTOPILOT_CONFIG.json").read_text(encoding="utf-8"))
        ph1 = ap.resolve_active_phase(cfg, dt.date(2027, 1, 2))
        self.assertEqual(ph1["videos_per_day"], 2)
        self.assertEqual(ph1["times"], ["09:00:00", "20:00:00"])

        ph2 = ap.resolve_active_phase(cfg, dt.date(2027, 1, 8))
        self.assertEqual(ph2["videos_per_day"], 3)
        self.assertEqual(ph2["times"], ["08:00:00", "14:00:00", "20:00:00"])

        items = [
            {"video_dir": "videos/v1", "status": "scheduled"},
            {"video_dir": "videos/v2", "status": "partial"},
            {"video_dir": "videos/v3", "status": "pending"},
            {"video_dir": "videos/v4", "status": "pending"},
        ]
        selected = ap.select_pending_queue_items(items, capacity=2)
        self.assertEqual([it["video_dir"] for it in selected], ["videos/v2", "videos/v3"])

    def test_cli_dry_run_refill_queue(self) -> None:
        script = str(SCRIPTS_DIR / "autopilot_social.py")
        res = subprocess.run(
            [
                sys.executable,
                script,
                "refill-queue",
                "--queue-file",
                "PUBLISH_QUEUE.json",
                "--config",
                "AUTOPILOT_CONFIG.json",
                "--dry-run",
            ],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(res.returncode, 0, msg=res.stderr)
        data = json.loads(res.stdout)
        self.assertTrue(data["dryRun"])
        self.assertIn("activeTimes", data)


if __name__ == "__main__":
    unittest.main()
