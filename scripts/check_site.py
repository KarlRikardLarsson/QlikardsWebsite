#!/usr/bin/env python3
"""Checks the site before it is published. Python standard library only.

    python3 scripts/check_site.py [site folder]

Exits with 1 and lists every problem, or with 0 when the site is fine.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

# The template's links only resolve once it is copied to posts/.
SKIP = {"post-template.html"}
OWN_HOSTS = {"", "qlikard.com", "www.qlikard.com"}


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.links, self.ids, self.metas = [], set(), {}
        self.lang = self.title = ""
        self.images_without_alt, self.text = [], []
        self._inside = None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.ids.update(v for v in (a.get("id"), a.get("name")) if v)
        self.links += [a[k] for k in ("href", "src", "poster") if a.get(k)]
        if tag == "html":
            self.lang = a.get("lang") or ""
        elif tag == "meta" and a.get("name"):
            self.metas[a["name"].lower()] = a.get("content") or ""
        elif tag == "img" and "alt" not in a:
            self.images_without_alt.append(a.get("src", "?"))
        if tag in ("title", "script", "style"):
            self._inside = tag

    def handle_endtag(self, tag):
        if tag == self._inside:
            self._inside = None

    def handle_data(self, data):
        if self._inside == "title":
            self.title += data
        elif self._inside is None:
            self.text.append(data)


def check(root):
    root = Path(root).resolve()
    problems = []
    pages = {
        p: Page(p.read_text(encoding="utf-8"))
        for p in sorted(root.rglob("*.html"))
        if p.name not in SKIP and not any(x.startswith(".") for x in p.relative_to(root).parts)
    }
    if not pages:
        return ["no HTML pages found"]

    for path, page in pages.items():
        name = path.relative_to(root).as_posix()
        text = " ".join(" ".join(page.text).split())

        for what, value in (("language", page.lang), ("title", page.title),
                            ("viewport", page.metas.get("viewport")),
                            ("description", page.metas.get("description"))):
            if not (value or "").strip():
                problems.append(f"{name}: no {what}")
        problems += [f"{name}: image without alt text: {src}" for src in page.images_without_alt]

        for link in page.links:
            url = urlsplit(link)
            if url.scheme not in ("", "http", "https") or (url.hostname or "") not in OWN_HOSTS:
                continue
            target = path
            if url.path:
                base = root if url.path.startswith("/") or url.netloc else path.parent
                target = (base / unquote(url.path).lstrip("/")).resolve()
            if target.is_dir():
                target /= "index.html"
            if not target.is_file():
                problems.append(f"{name}: broken link: {link}")
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids | {"top"}:
                problems.append(f"{name}: link to a missing section: {link}")

        if re.search(r"qlik\s+forge", text + page.title, re.I):
            problems.append(f"{name}: uses Hypersmith's old name")

    page = pages.get(root / "hypersmith.html")
    if page and not re.search(r"(not|n[’']t) (made|built|affiliated|endorsed)[^.]*\bQlik\b", " ".join(" ".join(page.text).split()), re.I):
        problems.append("hypersmith.html: doesn't say that Hypersmith isn't made by Qlik")

    data = root / "js/posts-data.js"
    if data.is_file():
        listed = set(re.findall(r"^\s*file:\s*'([^']+)'", data.read_text(encoding="utf-8"), re.M))
        on_disk = {p.relative_to(root).as_posix() for p in (root / "posts").glob("*.html")}
        problems += [f"js/posts-data.js: listed post doesn't exist: {f}" for f in sorted(listed - on_disk)]
        problems += [f"{f}: post isn't listed in js/posts-data.js" for f in sorted(on_disk - listed)]
    return problems


if __name__ == "__main__":
    found = check(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
    for problem in found:
        print(problem)
    print(f"{len(found)} problem(s) found" if found else "Site is fine")
    sys.exit(bool(found))
