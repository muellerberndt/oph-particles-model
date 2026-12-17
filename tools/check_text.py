"""Checks of the page text and its links.

    python tools/check_text.py --source RER_CHECKOUT:REF [--source RER_CHECKOUT:REF ...]

* every link into the theory repository names a path that exists at one of the given checkouts and refs;
* the visible text and the scripts use none of the excluded words, and no file names a local path;
* the visible text names no particle mass and uses no progress word or contrast formula of the house style;
* every page that the old site served is routed to a step of the new one.

Exit status 1 on any finding.
"""
import argparse
import html
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
RER = re.compile(r"https://github\.com/FloatingPragma/observer-patch-holography/(?:blob|tree)/main/([^\"'#?\s)]+)")
WORDS = re.compile(r"\bhonest(?:ly|y)?\b|\bGeV\b|\bMeV\b|\bkeV\b|(?<![-_/])\bv5\b(?![-_])|—|\bmass of\b|\bmasses of\b", re.I)
# No particle masses in any form, and the house style: no progress words and no contrast formulas.
STYLE = re.compile(r"\bmass(?:es|ive)?\b|\bheav(?:y|ier|iest)\b|\bweigh(?:s|ed|ing)?\b|\binertia\b|\bnow\b|\balready\b|\bstill\b|"
                   r"\bnot yet\b|\bcurrently\b|\brecent(?:ly)?\b|\bno longer\b|\bnew\b|\bnot (?:only|just|merely)\b|"
                   r"\b(?:crucially|importantly|notably|moreover|furthermore|robust|comprehensive|seamless)\b", re.I)
LOCAL = re.compile(r"/Users/|/private/tmp|/home/\w+|oph-meta|oph-physics-sim|oph-models|\bCodex\b|\bClaude\b|\bFable\b")
OLD_PAGES = ["journey", "universe", "carrier", "observer", "defects", "lattice", "readout", "nowave", "space", "classes",
             "decoder", "story", "detector", "particles", "findings", "data"]  # the pages of the previous site


class Visible(HTMLParser):
    """The text a reader sees, without scripts, styles and attribute values."""

    def __init__(self):
        super().__init__()
        self.skip, self.parts = 0, []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        for name, value in attrs:
            if name in ("aria-label", "title", "alt", "content") and value:
                self.parts.append(value)

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def exists(source, path):
    tree, ref = source.rsplit(":", 1)
    return subprocess.run(["git", "-C", tree, "cat-file", "-e", f"{ref}:{path}"], capture_output=True).returncode == 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", action="append", required=True, help="checkout:ref of the theory repository")
    a = ap.parse_args()
    problems = []
    files = [p for p in [*WEB.rglob("*"), ROOT / "README.md", *(ROOT / "tools").glob("*.*")]
             if p.is_file() and p.suffix in (".html", ".js", ".css", ".txt", ".xml", ".md", ".py", ".mjs") and "data" not in p.parts]
    links = set()
    for p in files:
        body = p.read_text()
        if p.name != "check_text.py":
            for m in LOCAL.finditer(body):
                problems.append(f"{p.relative_to(ROOT)}: local or private name {m.group(0)!r}")
        if p.suffix in (".html", ".txt", ".md"):
            links.update(RER.findall(html.unescape(body)))
        if p.suffix == ".html":
            v = Visible()
            v.feed(body)
            text = " ".join(v.parts)
        elif p.suffix == ".js":
            text = " ".join(re.findall(r"'[^'\n]*'|`[^`\n]*`", body))
        elif p.suffix in (".txt", ".md"):
            text = re.sub(r"\]\([^)]*\)|https?://\S+", "", body)
        else:
            continue
        for m in WORDS.finditer(text):
            problems.append(f"{p.relative_to(ROOT)}: excluded word {m.group(0)!r}")
        if p.suffix in (".html", ".txt") or p.name == "README.md" or (p.suffix == ".js" and "web" in p.parts):
            for m in STYLE.finditer(text):
                problems.append(f"{p.relative_to(ROOT)}: style word {m.group(0)!r}")
    for path in sorted(links):
        if not any(exists(s, path) for s in a.source):
            problems.append(f"link to a path on no given branch: {path}")
    index = (WEB / "index.html").read_text()
    routes = re.search(r"var r=(\{[^}]*\})", index)
    for page in OLD_PAGES:
        if not routes or f'"{page}"' not in routes.group(1):
            problems.append(f"old page ?page={page} has no route")
    for name in ("about.html", "404.html"):
        if "location.replace('/')" not in (WEB / name).read_text():
            problems.append(f"{name} does not redirect")
    print(f"{len(links)} links into the theory repository, {len(files)} files read")
    print("\n".join(problems) or "no findings")
    return not problems


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
