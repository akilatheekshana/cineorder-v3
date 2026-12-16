"""Optional audit using already installed Python Playwright and Chromium.
Run from repository root: python scripts/browser-accessibility-audit.py
Set CINEORDER_CHROMIUM to an existing browser executable if necessary.
Chromium sandbox is required; a blocked navigation remains incomplete.
No package installation or production access.
"""
import json, os, subprocess, sys
from pathlib import Path

ROUTES = ["/", "/universes", "/universes?mode=list", "/guides/star-wars.html?view=grid", "/guides/terminator.html", "/title/star-wars-obi", "/episode/star-wars-obi-ep1", "/watch-orders/star-wars?mode=clone", "/watch-orders/avatar?mode=custom", "/search?q=star", "/watchlist", "/release-radar?view=all", "/data-vault", "/about.html"]
MODES = ("dark", "light")
WIDTHS = (320, 390, 768, 1440)
REQUIRED = {"staticTimeline", "jumpFocus", "customFocus", "removeFocusAndProgress",
            "themeName", "spoilerKeyboard", "collapsedSearch", "selectedSearchCount",
            "menuEscapeFocus", "menuDesktopFocus", "menuMobileFocus", "noPageErrors"}

def audit_summary(results, interactions, failure, browser_version):
    expected = 112
    matrix = {(r, m, w) for r in ROUTES for m in MODES for w in WIDTHS}
    observed = {(r.get("route"), r.get("mode"), r.get("width")) for r in results}
    complete = (failure is None and len(results) == expected
                and isinstance(browser_version, str) and browser_version.strip()
                and len(matrix) == expected and observed == matrix
                and set(interactions) == REQUIRED
                and all(r.get("pass") is True and r.get("resizePass") is True
                        and r.get("pageErrors") == [] and r.get("status") == 200 for r in results)
                and len(interactions) == 12 and all(v is True for v in interactions.values()))
    return {"status": "checks-passed" if complete else "incomplete",
            "browserVersion": browser_version, "sandboxRequired": True,
            "expectedCases": expected, "cases": len(results),
            "passed": sum(r.get("pass") is True for r in results),
            "failed": sum(r.get("pass") is not True for r in results),
            "resizePassed": sum(r.get("resizePass") is True for r in results),
            "interactions": interactions, "failure": failure,
            "productionAuthorized": False, "independentApproval": False}

if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    OUT = Path(os.environ.get("CINEORDER_AUDIT_OUTPUT", "browser-audit-output"))
    OUT.mkdir(parents=True, exist_ok=True)
    proc = subprocess.Popen(["node", "scripts/browser-audit-server.js"], stdout=subprocess.PIPE, text=True)
    results = []
    interactions = {}
    failure = None
    browser_version = None

    try:
        origin = json.loads(proc.stdout.readline())["origin"]
        with sync_playwright() as p:
            options = {"headless": True, "chromium_sandbox": True}
            if os.environ.get("CINEORDER_CHROMIUM"):
                options["executable_path"] = os.environ["CINEORDER_CHROMIUM"]
            b = p.chromium.launch(**options)
            browser_version = b.version
            for mode in MODES:
                for width in WIDTHS:
                    context = b.new_context(viewport={"width":width,"height":900},color_scheme=mode,reduced_motion="reduce")
                    for i, route in enumerate(ROUTES):
                        page = context.new_page()
                        errors = []
                        page.on("pageerror", lambda error: errors.append(str(error)))
                        response = page.goto(origin + route, wait_until="load", timeout=20000)
                        page.keyboard.press("Tab")
                        first = page.evaluate("document.activeElement.className")
                        page.keyboard.press("Enter")
                        focus = page.evaluate("document.activeElement.id")
                        metrics = page.evaluate("""() => ({
                            overflow: Math.max(0, document.documentElement.scrollWidth-innerWidth),
                            watchTargets: [...document.querySelectorAll('label.watch')].filter(x=>x.getClientRects().length).map(x=>x.getBoundingClientRect().height),
                            unnamedControls: [...document.querySelectorAll('input:not([type=hidden]),select,button')].filter(x=>!x.disabled&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby')&&!x.labels?.length&&!(x.tagName==='BUTTON'&&x.textContent.trim())&&!x.title).map(x=>x.id||x.outerHTML.slice(0,120))
                        })""")
                        item = dict(route=route,mode=mode,width=width,status=response.status if response else None,first=first,focus=focus,**metrics)
                        if width == 390 and i in (0,3,5,7,11) and hasattr(page.locator("main"), "aria_snapshot"):
                            (OUT / f"{mode}-{width}-{i}-aria.txt").write_text(page.locator("main").aria_snapshot(), encoding="utf-8")
                        item["pageErrors"] = errors.copy()
                        item["pass"] = item["status"]==200 and first=="skip" and focus=="main" and metrics["overflow"]<=1 and all(x>=43.9 for x in metrics["watchTargets"]) and not metrics["unnamedControls"] and not errors
                        results.append(item)
                        if width in (390,1440) and (i in (0,3,5,7,11) or not item["pass"]):
                            page.screenshot(path=str(OUT / f"{mode}-{width}-{i}.png"))
                        # Text-only enlargement, distinct from browser zoom and OS scaling.
                        page.evaluate("document.documentElement.style.fontSize='200%'")
                        resize = page.evaluate("""() => ({
                            rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
                            overflow: Math.max(0, document.documentElement.scrollWidth-innerWidth),
                            clipped: [...document.querySelectorAll('main h1,main h2,main h3,button,label.watch')].filter(x=>x.getClientRects().length&&x.scrollWidth>x.clientWidth+2).map(x=>x.textContent.slice(0,80))
                        })""")
                        item["resize200"] = resize
                        item["resizePass"] = resize["rootFont"]>=31.9 and resize["overflow"]<=1 and not resize["clipped"]
                        if not item["resizePass"]:
                            page.screenshot(path=str(OUT / f"{mode}-{width}-{i}-200.png"))
                        item["pageErrors"] = errors.copy()
                        item["pass"] = item["pass"] and not errors
                        page.close()
                    context.close()
            # Isolated localhost context; only synthetic browser progress is modified.
            interaction = b.new_context(viewport={"width":390,"height":900})
            page = interaction.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            try:
                page.goto(origin + "/watch-orders/avatar?mode=release", wait_until="load")
                box = page.locator("[data-watch]").first
                box.wait_for()
                box.focus()
                page.keyboard.press("Space")
                page.wait_for_function("document.querySelector('[data-watch]').checked && !document.querySelector('[data-watch]').disabled")
                page.get_by_role("checkbox",name="Hide completed entries").check()
                interactions["staticTimeline"] = page.locator("[data-route-item]").first.is_hidden()
                page.get_by_role("checkbox",name="Hide completed entries").uncheck()
                jump = page.locator("#route-jump-next a")
                jump.focus()
                page.keyboard.press("Enter")
                interactions["jumpFocus"] = page.evaluate("document.activeElement.id.startsWith('route-entry-')")
                page.goto(origin + "/watch-orders/avatar?mode=custom", wait_until="load")
                page.locator("#route-seed-release").click()
                move = page.get_by_role("button",name="Move Avatar down",exact=True)
                move.wait_for()
                move.focus()
                page.keyboard.press("Enter")
                page.wait_for_function("document.querySelector('#route-feedback').textContent.includes('saved')")
                interactions["customFocus"] = page.evaluate("JSON.parse(document.activeElement.dataset.routeFocus || '[]')[0]==='avatar-1'")
                before = page.evaluate("JSON.parse(localStorage.getItem('cine-progress-v1')).watched")
                remove = page.get_by_role("button",name="Remove Avatar",exact=True)
                remove.focus()
                page.keyboard.press("Enter")
                page.wait_for_function("document.activeElement.id==='route-feedback'")
                after = page.evaluate("JSON.parse(localStorage.getItem('cine-progress-v1')).watched")
                interactions["removeFocusAndProgress"] = before == after
                menu = page.locator('.lux-menu')
                if menu.is_visible() and menu.get_attribute('aria-expanded') == 'false':
                    menu.click()
                theme = page.get_by_role("button",name="Theme:",exact=False)
                theme.click()
                interactions["themeName"] = "Switch to" in theme.get_attribute("aria-label")
                page.goto(origin + "/title/avatar-1", wait_until="load")
                spoiler = page.locator(".spoiler-panel summary")
                spoiler.focus()
                page.keyboard.press("Enter")
                interactions["spoilerKeyboard"] = page.locator(".spoiler-panel").get_attribute("open") is not None
                # Exercise the actual search and navigation renderer, not a mocked DOM.
                page.goto(origin + '/search', wait_until='load')
                filters = page.locator('.lux-search-filters')
                summary = filters.locator('summary')
                interactions['collapsedSearch'] = filters.get_attribute('open') is None
                summary.click()
                field = filters.locator('select').first
                choice = field.locator('option').nth(1).get_attribute('value')
                field.select_option(choice)
                interactions['selectedSearchCount'] = '1 selected' in summary.inner_text()
                menu = page.locator('.lux-menu')
                if menu.get_attribute('aria-expanded') == 'false':
                    menu.click()
                page.locator('#main-navigation a').first.focus()
                page.keyboard.press('Escape')
                interactions['menuEscapeFocus'] = menu.get_attribute('aria-expanded') == 'false' and menu.evaluate('(el) => document.activeElement === el')
                page.set_viewport_size({'width': 1440, 'height': 900})
                page.wait_for_function("document.querySelector('.lux-menu').getAttribute('aria-expanded') === 'true'")
                interactions['menuDesktopFocus'] = page.locator('#main-navigation a').first.evaluate('(el) => document.activeElement === el')
                page.set_viewport_size({'width': 390, 'height': 900})
                page.wait_for_function("document.querySelector('.lux-menu').getAttribute('aria-expanded') === 'false'")
                interactions['menuMobileFocus'] = menu.evaluate('(el) => document.activeElement === el')
                interactions["noPageErrors"] = not errors
            except Exception as exc:
                interactions["error"] = str(exc)
            interaction.close()
            (OUT / "interactions.json").write_text(json.dumps(interactions,indent=2),encoding="utf-8")
            b.close()
    except Exception as exc:
        # Record the blocker; never retry with a disabled sandbox or alternate navigation.
        failure = {"type": type(exc).__name__, "message": str(exc)[:2000]}
    finally:
        proc.terminate()
        proc.wait(timeout=10)
        (OUT / "results.json").write_text(json.dumps(results,indent=2),encoding="utf-8")
        (OUT / "interactions.json").write_text(json.dumps(interactions,indent=2),encoding="utf-8")
        report = audit_summary(results, interactions, failure, browser_version)
        (OUT / "summary.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps(report,indent=2))
    sys.exit(0 if report["status"] == "checks-passed" else 1)
