import json
import unittest
import urllib.request
from pathlib import Path

import host

ROOT = Path(__file__).resolve().parent


class HostTests(unittest.TestCase):
    def test_config_and_urls(self):
        config = host.read_config(ROOT)
        self.assertEqual(config["version"], "v0.1.0")
        request = json.loads((ROOT / ".github/release-requests/v0.1.0.json").read_text(encoding="utf-8"))
        self.assertEqual(request["tag"], config["version"])
        self.assertTrue(request["title"].startswith(config["version"]))
        self.assertTrue(host.valid_repo(config["repo"]))
        self.assertEqual(
            host.github_release_url(config["repo"], "v1.2.3"),
            "https://github.com/cccsdxtw/Starting_Point_for_Computer_Programming/releases/tag/v1.2.3",
        )
        self.assertEqual(host.github_release_url(config["repo"], "javascript:alert(1)"), "")

    def test_exe_asset_beats_release_page(self):
        url = host.release_open_url({
            "tag_name": "v1.2.0",
            "html_url": "https://github.com/cccsdxtw/demo/releases/tag/v1.2.0",
            "assets": [{
                "name": "Demo.exe",
                "browser_download_url": "https://github.com/cccsdxtw/demo/releases/download/v1.2.0/Demo.exe",
            }],
        }, "cccsdxtw/demo")
        self.assertTrue(url.endswith("Demo.exe"))
        self.assertEqual(
            host.release_open_url({"tag_name": "v1.2.0", "assets": []}, "cccsdxtw/demo"),
            "https://github.com/cccsdxtw/demo/releases/tag/v1.2.0",
        )
        self.assertEqual(
            host.release_open_url({
                "tag_name": "v1.2.0",
                "assets": [{"name": "bad.exe", "browser_download_url": "https://evil.example/bad.exe"}],
            }, "cccsdxtw/demo"),
            "https://github.com/cccsdxtw/demo/releases/tag/v1.2.0",
        )

    def test_pages_and_open(self):
        opened = []
        releases = [{
            "tag_name": "v0.2.0",
            "html_url": "https://github.com/cccsdxtw/Starting_Point_for_Computer_Programming/releases/tag/v0.2.0",
            "assets": [{
                "name": "Starter.exe",
                "browser_download_url": "https://github.com/cccsdxtw/Starting_Point_for_Computer_Programming/releases/download/v0.2.0/Starter.exe",
            }],
        }]
        server = host.serve(ROOT, "exe", False, 0, lambda: releases, opened.append)
        base = f"http://127.0.0.1:{server.server_address[1]}"
        try:
            with urllib.request.urlopen(base + "/api/host", timeout=3) as response:
                info = json.loads(response.read().decode("utf-8"))
            self.assertEqual(info["runtime"], "exe")
            self.assertEqual(info["version"], "v0.1.0")
            self.assertFalse(info["window"])
            with urllib.request.urlopen(base + "/", timeout=3) as response:
                page = response.read().decode("utf-8")
            self.assertIn("runtimeHint", page)
            self.assertIsNone(host.safe_file(ROOT, "/../host.py"))
            request = urllib.request.Request(
                base + "/api/open",
                data=json.dumps({"tag": "v0.2.0"}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(request, timeout=3) as response:
                body = json.loads(response.read().decode("utf-8"))
            self.assertTrue(body["url"].endswith("Starter.exe"))
            self.assertEqual(opened, [body["url"]])
            browser = host.serve(ROOT, "browser", False, 0, lambda: [], opened.append)
            try:
                with urllib.request.urlopen(
                    f"http://127.0.0.1:{browser.server_address[1]}/api/host",
                    timeout=3,
                ) as response:
                    info = json.loads(response.read().decode("utf-8"))
                self.assertEqual(info["runtime"], "browser")
            finally:
                browser.shutdown()
                browser.server_close()
        finally:
            server.shutdown()
            server.server_close()


if __name__ == "__main__":
    unittest.main()
