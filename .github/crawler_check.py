# Live check of makesitefor.me as search and AI crawlers see it (runs in GitHub Actions).
# Every sitemap URL is fetched with each crawler's user agent: status 200, raw HTML (no JS) has the title, one H1,
# the canonical, the contacts; robots.txt allows the crawler; robots.txt, sitemap.xml, llms.txt answer 200.
import os, re, sys, time, urllib.request, urllib.robotparser

BASE = "https://makesitefor.me"
AGENTS = {
    "Googlebot": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Bingbot": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.3; +https://openai.com/searchbot",
    "ChatGPT-User": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
    "PerplexityBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
    "Perplexity-User": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)",
}


def get_once(url, ua):
    req = urllib.request.Request(url + ("&" if "?" in url else "?") + f"cb={int(time.time())}", headers={"User-Agent": ua})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:
        return 0, str(e)


retried = set()
retry_budget = [600]  # seconds of waiting for the whole run, so a site that is really down still fails fast


def get(url, ua):
    # GitHub Pages now and then answers one request with 5xx or drops it; only a repeated failure is a problem.
    for i, wait in enumerate((0, 10, 30, 60)):
        if wait > retry_budget[0]:
            break
        retry_budget[0] -= wait
        time.sleep(wait)
        code, body = get_once(url, ua)
        if code and code < 500 and code != 429:
            break
    if i:
        retried.add(url.replace(BASE, "") or "/")
    return code, body


problems, lines = [], []
st, robots = get(BASE + "/robots.txt", AGENTS["Googlebot"])
rp = urllib.robotparser.RobotFileParser()
rp.parse(robots.splitlines())
st_sm, sm = get(BASE + "/sitemap.xml", AGENTS["Googlebot"])
st_llms, llms = get(BASE + "/llms.txt", AGENTS["OAI-SearchBot"])
urls = re.findall(r"<loc>([^<]+)</loc>", sm)
lines.append(f"robots.txt {st}, sitemap.xml {st_sm} ({len(urls)} URLs), llms.txt {st_llms}")
for name, code in (("robots.txt", st), ("sitemap.xml", st_sm), ("llms.txt", st_llms)):
    if code != 200:
        problems.append(f"{name} answered {code}")
for agent, ua in AGENTS.items():
    ok = 0
    for u in urls:
        path = u.replace(BASE, "") or "/"
        if not rp.can_fetch(agent, u):
            problems.append(f"robots.txt blocks {agent}: {path}")
            continue
        code, html = get(u, ua)
        bad = []
        if code != 200: bad.append(f"status {code}")
        else:
            if len(re.findall(r"<h1[\s>]", html)) != 1: bad.append("H1 count")
            if f'<link rel="canonical" href="{u}"' not in html and not path.startswith("/zakazivanje"): bad.append("canonical")
            if "noindex" in html[: html.find("</head>")]: bad.append("noindex")
            if "makesitefor.me" not in html.lower() or not re.search(r"wa\.me/38267065707|hello@makesitefor\.me", html): bad.append("contacts missing in raw HTML")
        if bad: problems.append(f"{agent} {path}: {', '.join(bad)}")
        else: ok += 1
    lines.append(f"{agent}: {ok}/{len(urls)} pages OK")
    time.sleep(1)
for p in ("/demo/", "/ig/"):
    for agent in ("OAI-SearchBot", "PerplexityBot"):
        if rp.can_fetch(agent, BASE + p + "x/"): problems.append(f"robots.txt lets {agent} into {p}")
if retried:
    lines.append(f"retried after a temporary error: {', '.join(sorted(retried)[:5])}")
summary = "; ".join(lines)
print(summary)
for p in problems: print("PROBLEM", p)
print(f"::notice title=Crawler check::{summary}; problems {len(problems)}")
for p in problems[:20]: print(f"::error title=Crawler check::{p}")
if os.environ.get("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
        f.write("## Crawler check\n\n" + "\n".join("- " + l for l in lines) + "\n\n" + ("\n".join("- " + p for p in problems) or "No problems.") + "\n")
sys.exit(1 if problems else 0)
