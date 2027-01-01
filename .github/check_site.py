"""Check the exact site tree, the approved images and local page links."""
import base64
from datetime import date
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
import posixpath
import re
import subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree

approved = {
    "art/duplex-small.webp": "177e86a0e2f81de334d26193059175df4575ccac7ec5515d3cab39145245daf5",
    "art/duplex.webp": "a1e4451e3a59a2a2260e5bb2601ed35515f5cb0c0d092e4a967815e06380ffe7",
    "art/field-radio.webp": "8c773336743621f746371689ff2c325a7e1145e0efdec09c73243c738c78c862",
    "art/network.webp": "36489f2e01534704b3cc75e0004748b177f31f1e080197428cec604fcc766a10",
    "art/pi-small.webp": "a4ad808af593f71ae3a0837c1ade091f3f99aee99d904acfa110688d41034e92",
    "art/pi.webp": "db90f330b838d882722beeea8645422cf0b18eb2933dfdfe30d84d7f8a6c1a7a",
    "board/jp1.png": "a71f6488380b07595243e2ad6d36d708146ae1736be25425511ed3d3bd53c3ac",
    "board/three-0.180.0.js": "a2684b293eef4902d6898862953c948b109fd7793b5e0d413d706341fe3d8693",
    "reward.jpg": "c1f08876d8a59acc2cd4404e0cf1e2a4a95903a3c36a753b941ed9b70aff0f5e",
    "bh3hov.png": "ca41cd752f72888887be701c5a80b02d8355c63d39dafad0595a373e4b98ca68",
    "ridge.webp": "0effb680b4234420cabadfdc85551cdfb5fcdbd129973817e1f7a32b50b69839",
    "douyin.jpg": "4725fd97303e30c58bd87bc35efd5cb4e85c86d8293d15672b9ea2c5682160e7",
    "jp1.jpg": "9fbd4d52943e4fc55731fbb04a609b6817ca58e42b7d91ba17ef55e7cec33c55",
    "firmware/previews/320x240/acid.webp": "f97161af68397ac047bbcfb5b540ea3acad7479162b45b3261707d0efa285e3a",
    "firmware/previews/320x240/amber.webp": "3f57334990f3b7c4adfce71fac25e41d0dbde2daf7f14ad17bd42aac14a70480",
    "firmware/previews/320x240/blueprint.webp": "9c0a985708912fcdaac77e12481d9edf72e629861b6ba9c81cea49b3b146ba17",
    "firmware/previews/320x240/candy.webp": "d00310fa97b6dc1b79b643ecdbfd97cbed8f71a01822b999544803d410f3c310",
    "firmware/previews/320x240/carbon.webp": "134048c436e0f8db730047fb8c5aa3ef20b2aa3b896038ff4e132587eccfb920",
    "firmware/previews/320x240/cobalt.webp": "ffc22a34beb96e04dec7c9b0f2abc3d1a59f86b50afb9626779756a5595c03dd",
    "firmware/previews/320x240/contrast.webp": "c057486ac1824854fa9cdbf62f025c747370bc525eda37d405ef76bfb8ac3dcb",
    "firmware/previews/320x240/crimson.webp": "fcce9b4e1c13df753d7665902167fb28fdb2fee121517038fc491c5b5fd79d3a",
    "firmware/previews/320x240/day.webp": "e61040d0e9a2a049c91b92b03e006a7695a22d5b5be418331d940e3ebd091207",
    "firmware/previews/320x240/dusk.webp": "692e4b2bd96c4f34dd9683c8ffc51234a9324aee121872d2441f5dfcb504f137",
    "firmware/previews/320x240/ember.webp": "f49dc2f2a15d9321d2b5cebf44593730f3a709c04f73ce6f228ca7b3a71eb9dd",
    "firmware/previews/320x240/forest.webp": "8497edcf13bd6b1ffa3e473962d76ecc0fddb6daaf25e21a619e48424ebda9b8",
    "firmware/previews/320x240/ice.webp": "d96d2063cd1e798dc9683bb79aa41334ba535c092018497b71707d5c2383cab6",
    "firmware/previews/320x240/jade.webp": "a4c0cb18c627718abe4f0e5a0f70f74ab50dab3b836d9c14c5cfa2b76a80436b",
    "firmware/previews/320x240/mono.webp": "b16b0d502f5a5be431d6f31fd89b13c4123c409d100bcf4b29768db50f381314",
    "firmware/previews/320x240/navy.webp": "296b665899ce86952bf170b2d7a8e3d2d98c696fdd25581f969af79dc07da45a",
    "firmware/previews/320x240/neon.webp": "0a4294d9f8349e66a4fbab1256f968b3c96bb66075ee8ae8e1a8a7908b7edfd5",
    "firmware/previews/320x240/night.webp": "f4c1a2c55aad3adc41361a3ebbd1ec268913e373d7b4c7ca3ea3ecab625d9b7e",
    "firmware/previews/320x240/ocean.webp": "a1cfc124e72ee07728d41d4f39f505db8401c6e8936457418c71d9e9e9451679",
    "firmware/previews/320x240/paper.webp": "164d15976f586f13ab50c61369a075349d54050a34e3f2903e40a7b5bd7b99a9",
    "firmware/previews/320x240/phosphor.webp": "0281c947aaeb6f8d84297864a0a00ad4f78cfc68fe19c99e6033b495d59cdf9f",
    "firmware/previews/320x240/royal.webp": "e88289c0626b37351055120e7ab04eb1c69398147bc9a68814a028d53c3e555c",
    "firmware/previews/320x240/steel.webp": "e8a691ec4c71fa9de8fdd75a29c98451d271d8d2de31c78fffe69de9b4db5385",
    "firmware/previews/320x240/synth.webp": "e17219071e9054cb043d3f4d15dbcd7aae128fce9b006cabb687ee5e32b9cb4e",
}
expected = set(approved) | {
    ".github/check_site.py", ".github/workflows/test.yml", ".nojekyll",
    ".github/refresh_group.py", "group.json",
    "site.css", "navigation.css", "site.js", "tour/tour.css", "tour/tour.js", "tour/diagram.js", "tour/diagram-art.js",
    "board/index.html", "board/style.css", "board/main.js", "board/guide.js", "board/render.js", "board/hardware.js",
    "system/index.html", "radio/index.html", "guide/index.html", "downloads/index.html",
    "index.html", "firmware/index.html", "style.css", "mark.svg", "cps-huge.svg", "README.md",
}
files = set(subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")[:-1])
assert files == expected, f"Check release files before publishing: {sorted(files ^ expected)}"
for name in files:
    file = Path(name)
    assert not file.is_symlink() and file.is_file()
    raw = file.read_bytes()
    if name in approved:
        assert hashlib.sha256(raw).hexdigest() == approved[name]
    else:
        # The firmware page inlines the per-model theme manifest (ten models
        # x 24 palettes), so it outgrows the limit for the hand-written pages.
        limit = {"firmware/index.html": 200000, "index.html": 60000}.get(name, 40000)
        assert len(raw) < limit and not re.search(
            r"tskey-\w+-[\w-]{10,}|BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{15,}", raw.decode())
        if name.endswith(".js"):
            for dependency in re.findall(r"""^import .*? from ['"]([^'"]+)['"]""", raw.decode(), re.M):
                assert dependency.startswith("./") and str(file.parent / dependency) in files, (name, dependency)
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


documents = {name: Path(name).read_text() for name in expected if name.endswith(".html")}
pages = {}
for name, markup in documents.items():
    page = Site()
    page.feed(markup)
    pages[name] = page
    assert markup.count("<h1") == 1, name
    if name != "firmware/index.html":
        prefix = "" if name == "index.html" else "../"
        navigation = Site()
        header = markup.split('<header class="mast">')[1].split('</header>')[0]
        navigation.feed(header)
        assert f'href="{prefix}board/" class="board-link pocket"' in header.split('<nav')[0], name
        for destination in ("#topology", "system/", "board/", "radio/", "guide/", "downloads/", "downloads/#join"):
            assert prefix + destination in navigation.urls, (name, destination)
        assert prefix + "site.js?v=pages" in page.urls and prefix + "navigation.css" in page.urls

for page, document in pages.items():
    for url in document.urls:
        parts = urlsplit(url)
        if parts.scheme:
            assert parts.scheme == "https" or url in {"http://10.42.0.1/", "http://raspberrypi.local/"}
            continue
        path = parts.path
        assert not parts.netloc and "//" not in path, (page, url)
        if path.endswith("/") or posixpath.basename(path) in {".", ".."}:
            path = posixpath.join(path, "index.html")
        target = posixpath.normpath(posixpath.join(posixpath.dirname(page), path)) if path else page
        assert target in files, (page, url)
        if parts.fragment:
            assert target in pages and parts.fragment in pages[target].ids, (page, url)

firmware = pages["firmware/index.html"]
radio = documents["radio/index.html"].split('<details id="radio"')[1].split('</details>')[0]
intro = radio.split("<h3>", 1)[0]
for term in ("基准频率是信道 1 的频率", "手台写频 → 海能达 CPS", "手台接收的是基站发出来的信号",
             "手台发射的信号由基站接收", "不要再对调"):
    assert term in intro, term
assert "频率基准、步进和频差与基站一致" not in radio
parameters, divider, channels = radio.partition("下方「固定控制信道列表」")
assert divider
for term in ("控制信道计划", "扫描 → 固定信道", "上方「固定控制信道参数」",
             "接收基准频率", "发射基准频率", "控制信道间隔"):
    assert term in parameters, term
for term in ("只填本站的「信道编号」（LCN）", "别填进「序号」或「基站编号」", "手台接收 = 基站发射", "手台发射 = 基站接收",
             "扫描 → 段扫描列表 → 段 1", "联系人 → 组群 → 组群 1", "联系人 → 组群列表 → 组群列表",
             "勾选「组附着」", "功能兼容性", "写入后读回"):
    assert term in channels, term
example = radio.split('<figure class="cps-example">', 1)[1].split("</figure>", 1)[0]
example_text = " ".join(re.sub(r"<[^>]+>", " ", example).split())
for term in ("假想算例", "请勿照此写频或发射", "(2001 − 1) × 12.5 kHz = 25 MHz",
             "接收基准频率 409 MHz 发射基准频率 400 MHz 控制信道间隔 12.5 kHz",
             "只填编号，右边两列只核对 信道编号 接收频率 发射频率 2001 434 MHz 425 MHz",
             "基站发 434、收 425 MHz", "接收 425、发射 434，就是收发写反了"):
    assert term in example_text, term
motorola = documents["radio/index.html"].split('<details id="motorola"')[1].split('</details>')[0]
assert "中继器的实际频率" in motorola and "中继器 Rx 填基站接收频率，Tx 填基站发射频率" in motorola
assert '<img src="../cps-huge.svg"' in radio and "](cps-huge.svg)" in Path("README.md").read_text()
diagram = ElementTree.parse("cps-huge.svg")
assert [node.text for node in diagram.iter("{http://www.w3.org/2000/svg}text")][:15] == [
    "归属网络参数", "网络类型", "网络标识", "区域码长度（LA）", "地级区域标识",
    "本地站点标识", "系统码", "控制信道类型", "巨网", "1", "0", "1", "看本站参数", "CPS 自动生成", "按原方案"
]
assert all(name.removeprefix("firmware/") in firmware.urls
           for name in approved if name.startswith("firmware/previews/"))

home = pages["index.html"]
assert {"story", "topology", "radio-group", "radio-reply", "radio-desk", "radio-roam"} <= home.ids
assert not home.ids.intersection({"inside", "kit", "guide", "air", "numbers", "downloads", "join", "radio-local"})
assert {"tour/tour.js", "art/network.webp", "board/#jp1", "board/#layers", "guide/"} <= home.urls
assert "单站通话" not in documents["index.html"]
equipment = documents["system/index.html"].split('<section id="kit"', 1)[1].split("</section>", 1)[0]
for item in ('art/duplex.webp', 'art/pi.webp', 'class="expand-model"', 'href="../board/#jp1"'):
    assert item in equipment and item not in documents["index.html"], item
assert {"../", "../guide/", "../system/#kit", "main.js", "jp1.png", "#layers", "#check", "#route"} <= pages["board/index.html"].urls
board_html = documents["board/index.html"]
assert 'data-show="jp"' in board_html and 'id="inspect"' in board_html
assert "The MIT License" in board_html and "three.js authors" in board_html
assert {"../firmware/", "../board/#jp1", "../board/jp1.png", "../radio/#radio", "../radio/#motorola"} <= pages["guide/index.html"].urls
assert {"#group", "#reward", "#douyin", "../reward.jpg", "../douyin.jpg", "../bh3hov.png", "../firmware/"} <= pages["downloads/index.html"].urls
assert {"#radio", "#motorola", "../art/field-radio.webp"} <= pages["radio/index.html"].urls
script = Path("site.js").read_text()
assert 'fetch("../group.json", {cache: "no-store"})' in script
locations = json.loads(script.split("const destinations = ", 1)[1].split(";", 1)[0])
bookmarks = set()
for directory, names in locations.items():
    page = pages[directory + "/index.html"]
    for fragment in names.split():
        assert fragment in page.ids and fragment not in bookmarks, (directory, fragment)
        bookmarks.add(fragment)
assert {
    "inside", "air", "on-air-note", "kit", "assembly", "features", "box", "retrofit", "guide", "install", "wifi", "board",
    "restore", "numbers", "radio", "motorola", "connect", "first-call", "help", "update", "screen", "jp1",
    "downloads", "join", "wechat", "group", "douyin", "reward",
} <= bookmarks
for fragment in re.findall(r'^    \["([\w-]+)", "', script, re.M):
    assert fragment in bookmarks or fragment in home.ids, fragment
html = "\n".join(markup for name, markup in documents.items() if name != "firmware/index.html")
assert "Capacity Max Open Radio" in html and "树莓派" in html and "MMDVM 双工板" in html
readme = Path("README.md").read_text()
for url in re.findall(r"https://cao150702\.github\.io/DMR-Tier-III-Box/([^\s)]*)", readme):
    parts = urlsplit(url)
    page = pages[parts.path + "index.html"]
    assert not parts.fragment or parts.fragment in page.ids, url
for text in (html, readme):
    assert all(term in text for term in [
        "巨网 / 1", "网络标识填 1", "区域码长度", "地级区域标识填 1", "本地站点标识",
        "https://github.com/Cao150702/DMR-Tier-III-Box/releases/tag/guide-v1.1-beta.3.2",
        "BH3HOV", "https://github.com/Cao150702", "bh3hov.png",
        "加入微信群", "微信赞赏", "cao150702", "MMDVM 盒子软件", "中继台改装", "SLR5300", "80020900", "组附着",
        "手台全双工语音", "手台入网鉴权", "GPS", "SSH", "Tailscale", "管理员权限",
    ])
features = documents["system/index.html"].split('<details id="features">')[1].split('</details>')[0]
for term in ("手台全双工语音仍在开发", "手台入网鉴权还在测试", "手台可跨站收发短信", "调度台可以收发短信",
             "调度台可主动查询", "分级抢话"):
    assert term in features, term
assert all(term in readme for term in ("已实现", "测试中", "开发中", "主动位置上拉", "调度短信收发"))
sms = next(line for line in readme.splitlines() if line.startswith("| 短信与调度 |"))
assert "手台跨站短信" in sms.split("|")[2]
print("Public files, page links, bookmarks, board viewer and guide checked")
