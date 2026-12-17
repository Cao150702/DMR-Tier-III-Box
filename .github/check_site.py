"""Check the exact site tree, the approved images and same-page links."""
import base64
from datetime import date
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree

approved = {
    "reward.jpg": "c1f08876d8a59acc2cd4404e0cf1e2a4a95903a3c36a753b941ed9b70aff0f5e",
    "bh3hov.png": "ca41cd752f72888887be701c5a80b02d8355c63d39dafad0595a373e4b98ca68",
    "ridge.webp": "0effb680b4234420cabadfdc85551cdfb5fcdbd129973817e1f7a32b50b69839",
    "douyin.jpg": "4725fd97303e30c58bd87bc35efd5cb4e85c86d8293d15672b9ea2c5682160e7",
    "jp1.jpg": "9fbd4d52943e4fc55731fbb04a609b6817ca58e42b7d91ba17ef55e7cec33c55",
}
expected = set(approved) | {
    ".github/check_site.py", ".github/workflows/test.yml", ".nojekyll",
    ".github/refresh_group.py", "group.json",
    "index.html", "style.css", "mark.svg", "README.md",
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


group = json.loads(Path("group.json").read_text())
assert set(group) == {"expires", "png"}
assert date.fromisoformat(group["expires"]).isoformat() == group["expires"]
png = base64.b64decode(group["png"], validate=True)
assert len(png) < 12000 and png.startswith(b"\x89PNG\r\n\x1a\n")
assert png[16:20] == png[20:24] and 200 <= int.from_bytes(png[16:20], "big") <= 1200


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
assert {"features", "box", "retrofit", "install", "board", "radio", "join"} <= site.ids
assert {"#box", "#retrofit", "#group", "#reward", "reward.jpg", "#douyin", "douyin.jpg", "#install", "#join", "bh3hov.png", "ridge.webp",
        "https://github.com/Cao150702"} <= site.urls
for text in (html, Path("README.md").read_text()):
    assert all(term not in text for term in ("树莓派", "双工板"))
    assert all(term in text for term in [
        "BH3HOV", "https://github.com/Cao150702", "bh3hov.png",
        "加入微信群", "微信赞赏", "cao150702", "MMDVM 盒子软件", "数字热点盒子", "中继台改装", "SLR5300", "80020900", "组附着",
        "手台全双工语音", "手台跨站短信", "手台入网鉴权", "调度短信收发",
        "GPS 定位", "主动位置上拉", "测试中", "开发中", "已实现", "SSH", "Tailscale", "管理员权限",
    ])
for status, capability in [("next", "手台全双工语音"), ("trial", "手台入网鉴权"),
                           ("yes", "手台跨站短信"), ("yes", "主动位置上拉")]:
    assert re.search(fr'<li class="state {status}">[^\n]*?{capability}</li>', html)
sms = next(line for line in Path("README.md").read_text().splitlines() if line.startswith("| 短信与调度 |"))
assert "手台跨站短信" in sms.split("|")[2]
print("Guide links, images, public file list and support information checked")
