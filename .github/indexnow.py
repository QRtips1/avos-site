# Tells Bing, Yandex and other IndexNow engines which public pages changed in a push (makesitefor.me).
# Usage: python3 .github/indexnow.py <before_sha> <after_sha> [--all]
# Only URLs listed in sitemap.xml (or removed from it) are sent; unchanged pages are never re-sent.
# Sending a URL does not mean it gets indexed: check Bing Webmaster Tools for that.
import glob, json, os, re, subprocess, sys, urllib.request

HOST = "makesitefor.me"
KEY = os.path.basename(glob.glob("[0-9a-f]" * 32 + ".txt")[0])[:-4]


def sitemap_urls(text):
    return set(re.findall(r"<loc>(https://[^<]+)</loc>", text))


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True).stdout


def url_for(path):
    if not path.endswith("index.html"):
        return None
    d = path[: -len("index.html")]
    return f"https://{HOST}/{d}"


def main():
    before, after = sys.argv[1], sys.argv[2]
    now = sitemap_urls(open("sitemap.xml", encoding="utf-8").read())
    if "--all" in sys.argv or not before.strip("0"):
        urls = sorted(now)
    else:
        old = sitemap_urls(git("show", f"{before}:sitemap.xml"))
        changed = [l.split("\t")[-1] for l in git("diff", "--name-status", before, after).splitlines() if l]
        urls = {u for u in (url_for(p) for p in changed) if u and (u in now or u in old)}
        urls |= old - now  # pages removed from the site
        urls = sorted(urls)
    if not urls:
        print("IndexNow: no public page changed, nothing sent")
        print("::notice title=IndexNow::no public page changed, nothing sent")
        return
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls[:10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            status = r.status
    except urllib.error.HTTPError as e:
        status = e.code
    log = [f"IndexNow HTTP {status} for {len(urls)} URL(s) (200/202 = received; it is not a promise to index)"] + [f"  {u}" for u in urls]
    print("\n".join(log))
    print(f"::notice title=IndexNow::HTTP {status}, {len(urls)} URL(s) sent")
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write("### IndexNow\n\n" + "\n".join(f"- {x.strip()}" for x in log) + "\n")
    if status not in (200, 202):
        sys.exit(1)


if __name__ == "__main__":
    main()
