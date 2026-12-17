"""Check the exact site tree, the approved images and same-page links."""
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree

approved = {
    "support.png": "f1e628181d2aa889a48f5f26a4c47955a244db81cff35e3ae606a59598a0c0d8",
    "jp1.jpg": "9fbd4d52943e4fc55731fbb04a609b6817ca58e42b7d91ba17ef55e7cec33c55",
}
expected = set(approved) | {
    ".github/check_site.py", ".github/workflows/test.yml", ".nojekyll",
    "index.html", "style.css", "link.svg", "mark.svg", "README.md",
}
files = set(subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")[:-1])
assert files == expected, "Check release files before publishing"
for name in files:
    file = Path(name)
    assert not file.is_symlink() and file.is_file()
    raw = file.read_bytes()
    if name in approved:
        assert hashlib.sha256(raw).hexdigest() == approved[name]
    else:
        assert len(raw) < 40000 and not re.search(
            r"tskey-\w+-[\w-]{10,}|BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{15,}", raw.decode())
    if name.endswith(".svg"):
        ElementTree.fromstring(raw)


class Site(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "id":
                assert value not in self.ids
                self.ids.add(value)
            elif name in {"src", "href"}:
                self.urls.add(value)


site = Site()
html = Path("index.html").read_text()
site.feed(html)
for url in site.urls:
    parts = urlsplit(url)
    if not parts.scheme:
        assert not parts.netloc and (parts.path in {"", "./"} or parts.path in files)
        assert not parts.fragment or parts.fragment in site.ids
    else:
        assert parts.scheme == "https" or url in {"http://10.42.0.1/", "http://raspberrypi.local/"}
for text in (html, Path("README.md").read_text()):
    assert all(term in text for term in ["BG3LKI", "80020900", "组附着", "SSH", "Tailscale", "管理员权限"])
print("Guide links, images, public file list and support information checked")
