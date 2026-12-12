"""Optional audit using already installed Python Playwright and Chromium.
Run from repository root: python scripts/browser-accessibility-audit.py
Set CINEORDER_CHROMIUM to an existing browser executable if necessary.
No package installation or production access.
"""
import json, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROUTES = ["/", "/universes", "/universes?mode=list", "/guides/star-wars.html?view=grid", "/guides/terminator.html", "/title/star-wars-obi", "/episode/star-wars-obi-ep1", "/watch-orders/star-wars?mode=clone", "/watch-orders/avatar?mode=custom", "/search?q=star", "/watchlist", "/release-radar?view=all", "/data-vault", "/about.html"]
OUT = Path(os.environ.get("CINEORDER_AUDIT_OUTPUT", "browser-audit-output"))
OUT.mkdir(parents=True, exist_ok=True)
proc = subprocess.Popen(["node", "scripts/browser-audit-server.js"], stdout=subprocess.PIPE, text=True)
results = []
try:
    origin = json.loads(proc.stdout.readline())["origin"]
    with sync_playwright() as p:
        options = {"headless": True}
        if os.environ.get("CINEORDER_CHROMIUM"):
            options["executable_path"] = os.environ["CINEORDER_CHROMIUM"]
        b = p.chromium.launch(**options)
        for mode in ("dark", "light"):
            for width in (320, 390, 768, 1440):
                context = b.new_context(viewport={"width":width,"height":900},color_scheme=mode,reduced_motion="reduce")
                for i, route in enumerate(ROUTES):
                    page = context.new_page()
                    response = page.goto(origin + route, wait_until="load", timeout=20000)
                    page.keyboard.press("Tab")
                    first = page.evaluate("document.activeElement.className")
                    page.keyboard.press("Enter")
                    focus = page.evaluate("document.activeElement.id")
                    metrics = page.evaluate("""() => ({
                        overflow: Math.max(0, document.documentElement.scrollWidth-innerWidth),
                        watchTargets: [...document.querySelectorAll('label.watch')].filter(x=>x.getClientRects().length).map(x=>x.getBoundingClientRect().height),
                        unnamedControls: [...document.querySelectorAll('input:not([type=hidden]),select,button')].filter(x=>!x.disabled&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.labels?.length&&!x.textContent.trim()&&!x.title).map(x=>x.id||x.outerHTML.slice(0,120))
                    })""")
                    item = dict(route=route,mode=mode,width=width,status=response.status if response else None,first=first,focus=focus,**metrics)
                    item["pass"] = item["status"]==200 and first=="skip" and focus=="main" and metrics["overflow"]<=1 and all(x>=43.9 for x in metrics["watchTargets"]) and not metrics["unnamedControls"]
                    results.append(item)
                    if width in (390,1440) and (i in (0,3,5,7,11) or not item["pass"]):
                        page.screenshot(path=str(OUT / f"{mode}-{width}-{i}.png"))
                    page.close()
                context.close()
        b.close()
finally:
    proc.terminate()
    proc.wait(timeout=10)
    (OUT / "results.json").write_text(json.dumps(results,indent=2),encoding="utf-8")
print(json.dumps({"cases":len(results),"passed":sum(r["pass"] for r in results),"failed":sum(not r["pass"] for r in results)},indent=2))
sys.exit(0 if len(results)==len(ROUTES)*8 and all(r["pass"] for r in results) else 1)
