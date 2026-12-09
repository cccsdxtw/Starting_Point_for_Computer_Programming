"""同一份頁面的本機宿主。瀏覽器用 --browser，EXE / 自己的視窗不加參數。"""

import argparse
import json
import re
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SAFE_SUFFIXES = {
    ".html",
    ".css",
    ".js",
    ".json",
    ".png",
    ".svg",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".txt",
    ".ico",
}
TAG = re.compile(r"^v\d+\.\d+\.\d+$", re.IGNORECASE)


def bundle_root() -> Path:
    if getattr(sys, "frozen", False):
        return Path(getattr(sys, "_MEIPASS"))
    return Path(__file__).resolve().parent


def read_config(root: Path) -> dict:
    text = (root / "app.config.js").read_text(encoding="utf-8")

    def grab(name: str, default: str = "") -> str:
        match = re.search(rf'{name}\s*:\s*"([^"]*)"', text)
        return match.group(1) if match else default

    return {
        "title": grab("title", "程式"),
        "version": grab("version", "v0.1.0"),
        "repo": grab("repo", ""),
    }


def valid_repo(value: str) -> bool:
    return bool(re.fullmatch(r"[\w.-]+/[\w.-]+", str(value or "").strip()))


def safe_file(root: Path, url_path: str):
    rel = url_path.split("?", 1)[0].lstrip("/") or "index.html"
    if rel.endswith("/"):
        rel += "index.html"
    candidate = (root / rel).resolve()
    root_resolved = root.resolve()
    if candidate != root_resolved and root_resolved not in candidate.parents:
        return None
    if candidate.suffix.lower() not in SAFE_SUFFIXES or not candidate.is_file():
        return None
    return candidate


def github_release_url(repo: str, tag: str) -> str:
    if not valid_repo(repo) or not TAG.fullmatch(str(tag or "")):
        return ""
    return f"https://github.com/{repo}/releases/tag/{tag}"


def release_open_url(release: dict, repo: str) -> str:
    for asset in release.get("assets") or []:
        if not isinstance(asset, dict):
            continue
        name = str(asset.get("name") or "")
        url = str(asset.get("browser_download_url") or "")
        if not name.lower().endswith(".exe") or not url.startswith("https://"):
            continue
        host = (urllib.parse.urlparse(url).hostname or "").lower()
        if host == "github.com" or host.endswith(".github.com") or host.endswith("githubusercontent.com"):
            return url
    html = str(release.get("html_url") or "")
    if html.startswith("https://github.com/"):
        return html
    return github_release_url(repo, str(release.get("tag_name") or ""))


def fetch_releases(repo: str, opener=None):
    if not valid_repo(repo):
        raise OSError("沒有 repo")
    request = urllib.request.Request(
        f"https://api.github.com/repos/{repo}/releases?per_page=20",
        headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "starter-host",
        },
    )
    open_url = opener or urllib.request.urlopen
    with open_url(request, timeout=8) as response:
        payload = json.loads(response.read().decode("utf-8"))
    if not isinstance(payload, list):
        raise ValueError("版本清單不是陣列")
    return payload


def content_type(path: Path) -> str:
    return {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp",
        ".gif": "image/gif",
        ".txt": "text/plain; charset=utf-8",
        ".ico": "image/x-icon",
    }.get(path.suffix.lower(), "application/octet-stream")


def make_handler(root: Path, runtime: str, window: bool, releases, open_url):
    config = read_config(root)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):
            return

        def do_GET(self):
            path = self.path.split("?", 1)[0]
            if path == "/api/host":
                self._json(200, {
                    "runtime": runtime,
                    "window": window,
                    "version": config["version"],
                    "title": config["title"],
                })
                return
            if path == "/api/releases":
                try:
                    payload = releases()
                except (OSError, urllib.error.URLError, ValueError, json.JSONDecodeError):
                    self._json(502, {"error": "讀不到版本"})
                    return
                self._json(200, payload)
                return
            item = safe_file(root, path)
            if item is None:
                self.send_error(404)
                return
            body = item.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", content_type(item))
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            if self.path.split("?", 1)[0] != "/api/open":
                self.send_error(404)
                return
            length = int(self.headers.get("Content-Length") or 0)
            if length > 2048:
                self._json(400, {"error": "內容太長"})
                return
            try:
                raw = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
                tag = str(raw.get("tag") or "")
            except (UnicodeError, json.JSONDecodeError, TypeError):
                self._json(400, {"error": "沒有版本"})
                return
            url = ""
            try:
                for release in releases():
                    if isinstance(release, dict) and str(release.get("tag_name") or "") == tag:
                        url = release_open_url(release, config["repo"])
                        break
            except (OSError, urllib.error.URLError, ValueError, json.JSONDecodeError):
                url = ""
            if not url:
                url = github_release_url(config["repo"], tag)
            if not url:
                self._json(400, {"error": "沒有這個版本"})
                return
            open_url(url)
            self._json(200, {"ok": True, "url": url})

        def _json(self, status: int, payload) -> None:
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    return Handler


def local_releases(root: Path):
    path = root / "releases.json"
    if not path.is_file():
        return []
    payload = json.loads(path.read_text(encoding="utf-8"))
    return payload if isinstance(payload, list) else []


def release_source(root: Path, repo: str, opener=None):
    def load():
        try:
            return fetch_releases(repo, opener)
        except (OSError, urllib.error.URLError, ValueError, json.JSONDecodeError):
            return local_releases(root)

    return load


def window_available() -> bool:
    try:
        import webview  # noqa: F401
    except ImportError:
        return False
    return True


def serve(root: Path, runtime: str, window: bool, port: int = 0, releases=None, open_url=None):
    config = read_config(root)
    handler = make_handler(
        root,
        runtime,
        window,
        releases or release_source(root, config["repo"]),
        open_url or webbrowser.open,
    )
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def show_window(url: str, title: str) -> bool:
    try:
        import webview
    except ImportError:
        return False
    webview.create_window(title, url, width=880, height=960, min_size=(640, 720), background_color="#f3eee4")
    webview.start()
    return True


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="用同一份頁面開成瀏覽器或自己的視窗")
    parser.add_argument("--browser", action="store_true", help="開在瀏覽器，不開自己的視窗")
    parser.add_argument("--port", type=int, default=0)
    args = parser.parse_args(argv)
    root = bundle_root()
    config = read_config(root)
    runtime = "browser" if args.browser else "exe"
    window = runtime == "exe" and window_available()
    server = serve(root, runtime, window, args.port)
    url = f"http://127.0.0.1:{server.server_address[1]}/"
    try:
        if window and show_window(url, config["title"]):
            return 0
        if runtime == "exe":
            print("這台電腦沒有自己的視窗，改在瀏覽器打開。更新仍會打開新的安裝檔。")
        else:
            print("在瀏覽器打開。關掉這個黑窗就結束。")
        print(url)
        webbrowser.open(url)
        threading.Event().wait()
    except KeyboardInterrupt:
        return 0
    finally:
        server.shutdown()
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
