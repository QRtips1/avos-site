# makesitefor.me

Showcase site of MakeSiteFor.me (Podgorica), served by GitHub Pages at https://makesitefor.me.

Since 23 December 2026 the site pages (home, prices, niche pages, FAQ, about, Serbia/Croatia/BiH pages in ME, EN, RU, IT, DE) are a static Astro build from the MakeSiteFor-Studio source. Do not edit them here by hand: change the source, rebuild, then prepare the build for this repository with `studio/tools/msf-prod.py` (adds analytics, removes the preview noindex, keeps `demo/`, `montop/`, `ig/`, `zakazivanje/`, robots, llms and verification files). `llms-full.txt` is generated with `studio/tools/msf-llms-full.py`.

The older generator (`studio/site/vitrina.html`, `wrap.sh`, `seo/build_all.sh`) no longer builds these pages.
