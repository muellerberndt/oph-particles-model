"""Open the page in a headless browser at desktop and phone width, visit every step, report console errors and
write one screenshot per step.

    python tools/check_page.py OUT_DIR [--reduced]
"""
from __future__ import annotations

import asyncio
import functools
import http.server
import sys
import threading
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1] / "web"
STEPS = ["rule", "leftover", "charge", "beat", "bodies", "inside", "excitations", "excite", "patch", "bulk", "live", "open",
         "story", "origins"]
SIZES = {"desktop": (1440, 900), "phone": (390, 844)}


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Quiet, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


async def main(out: Path, reduced: bool):
    out.mkdir(parents=True, exist_ok=True)
    server = serve()
    url = f"http://127.0.0.1:{server.server_port}/"
    problems = []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for name, (w, h) in SIZES.items():
            ctx = await browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if name == "phone" else 1,
                                            reduced_motion="reduce" if reduced else "no-preference", is_mobile=name == "phone",
                                            has_touch=name == "phone")
            page = await ctx.new_page()
            page.on("console", lambda m, n=name: m.type in ("error", "warning") and problems.append(f"{n} console {m.type}: {m.text}"))
            page.on("pageerror", lambda e, n=name: problems.append(f"{n} page error: {e}"))
            page.on("requestfailed", lambda r, n=name: problems.append(f"{n} request failed: {r.url}") if r.url.startswith(url) else None)
            page.on("response", lambda r, n=name: problems.append(f"{n} HTTP {r.status}: {r.url}") if r.url.startswith(url) and r.status >= 400 else None)
            await page.route("**/fp-analytics.js", lambda r: r.fulfill(body="", content_type="text/javascript"))
            await page.goto(url)
            await page.wait_for_timeout(600)
            for step in STEPS:
                await page.evaluate(f"document.getElementById('{step}').scrollIntoView()")
                await page.wait_for_timeout(5500 if step in ("rule", "inside", "excite", "patch", "bulk") else 3500)
                await page.screenshot(path=str(out / f"{name}-{step}.png"))
            await page.evaluate("document.getElementById('beat').scrollIntoView()")
            await page.click("#beat .q")
            await page.wait_for_timeout(500)
            await page.screenshot(path=str(out / f"{name}-dialog.png"))
            await ctx.close()
        await browser.close()
    server.shutdown()
    print("\n".join(problems) or "no console errors")
    return not problems


if __name__ == "__main__":
    ok = asyncio.run(main(Path(sys.argv[1]), "--reduced" in sys.argv))
    sys.exit(0 if ok else 1)
