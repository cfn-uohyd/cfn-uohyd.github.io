#!/usr/bin/env python3
"""Run once from the site folder, after you know the live address:
   python3 set-url.py https://username.github.io/repo/"""
import sys,re,pathlib
base=sys.argv[1].rstrip("/")+"/"
assert base.startswith("https://"),"address must start with https://"
pages=["index.html","about.html","facilities.html","training.html","portal.html"]
for f in pages:
    p=pathlib.Path(f); h=p.read_text()
    u=base+("" if f=="index.html" else f)
    h=re.sub(r'<link rel="canonical"[^>]*><meta property="og:url"[^>]*>',"",h)
    h=h.replace("</title>",f'</title><link rel="canonical" href="{u}"><meta property="og:url" content="{u}">',1)
    h=re.sub(r'(property="og:image" content=")[^"]*',lambda m:m[1]+base+"og-image.png",h)
    p.write_text(h)
urls="".join(f"<url><loc>{base}{'' if f=='index.html' else f}</loc></url>" for f in pages)
pathlib.Path("sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
pathlib.Path("robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n")
print("Done. Submit",base+"sitemap.xml","in Google Search Console.")
