#!/usr/bin/env python3
"""トリデアHPの静的ページを組み立てるスクリプト。

使い方:  python3 scripts/build.py

- src/pages/ 以下の .html を読み、共通部品（src/partials/）を差し込んで、
  リポジトリ直下の公開パスに書き出す。
- ページ先頭の <!--meta ... --> にページ情報を書く（title / description / path / theme / og_image / nav）。
- 本文中の <!-- @include 名前 --> は src/partials/名前.html に置き換える。
- 生成物（index.html, mission/index.html など）もコミットする。Vercel はビルドなしでそのまま配信する。
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
PARTIALS = SRC / "partials"
PAGES = SRC / "pages"
SITE = "https://www.toridea.co.jp"
DEFAULT_OG = "/og-image.jpg"

INCLUDE_RE = re.compile(r"<!--\s*@include\s+([\w\-/]+)\s*-->")
META_RE = re.compile(r"\A\s*<!--meta\s*(.*?)-->", re.S)


def parse_meta(text):
    m = META_RE.match(text)
    if not m:
        raise ValueError("ページ先頭に <!--meta ... --> がありません")
    meta = {}
    for line in m.group(1).strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta, text[m.end():]


def expand(text, depth=0):
    if depth > 5:
        raise RecursionError("include が深すぎます")

    def repl(m):
        p = PARTIALS / f"{m.group(1)}.html"
        if not p.exists():
            raise FileNotFoundError(f"部品がありません: {p}")
        return expand(p.read_text(encoding="utf-8"), depth + 1)

    return INCLUDE_RE.sub(repl, text)


def fill(text, meta):
    for k, v in meta.items():
        text = text.replace("{{" + k + "}}", v)
    return text


LEAD_RE = re.compile(r'(<p class="(?:lead|quote)[^"]*"[^>]*>)(.*?)(</p>)', re.S)


def _balanced(seg):
    opens = re.findall(r"<(a|span|strong|b|em)\b", seg)
    closes = re.findall(r"</(a|span|strong|b|em)>", seg)
    return len(opens) == len(closes)


def split_sentences(html):
    """リード文を文ごとに <span class="ss"> で包む。
    文が行に収まらないときは次の行から始まるので、「〜で伴／走します。」のような不自然な改行を防ぐ。"""
    def repl(m):
        inner = m.group(2)
        if "<br" in inner or 'class="ss"' in inner:
            return m.group(0)
        parts = re.split(r"(?<=。)", inner)
        parts = [p for p in parts if p.strip()]
        if len(parts) < 2 or not all(_balanced(p) for p in parts):
            return m.group(0)
        return m.group(1) + "".join(f'<span class="ss">{p}</span>' for p in parts) + m.group(3)
    return LEAD_RE.sub(repl, html)


def out_path(path):
    path = path.strip("/")
    if path.endswith(".html"):
        return ROOT / path
    return ROOT / path / "index.html" if path else ROOT / "index.html"


def main():
    layout = (PARTIALS / "_layout.html").read_text(encoding="utf-8")
    # CSS/JS の中身が変わったら URL も変わるようにする（ブラウザが古いファイルを使い続けないように）
    import hashlib
    asset_ver = hashlib.md5(b"".join((ROOT / f).read_bytes() for f in
        ("assets/css/site.css", "assets/js/site.js", "assets/js/site-config.js"))).hexdigest()[:8]
    built = []
    for page in sorted(PAGES.rglob("*.html")):
        meta, body = parse_meta(page.read_text(encoding="utf-8"))
        meta.setdefault("theme", "default")
        meta.setdefault("og_image", DEFAULT_OG)
        meta.setdefault("nav", "")
        meta.setdefault("robots", "index,follow")
        meta["canonical"] = SITE + meta["path"]
        meta["asset_ver"] = asset_ver
        meta["og_image_abs"] = SITE + meta["og_image"]
        html = layout.replace("<!-- @body -->", body.strip())
        html = split_sentences(fill(expand(html), meta))
        # ナビの現在地
        if meta["nav"]:
            html = html.replace(f'data-nav="{meta["nav"]}"', f'data-nav="{meta["nav"]}" aria-current="page"')
        leftover = re.findall(r"\{\{\w+\}\}", html)
        if leftover:
            sys.exit(f"{page}: 未置換の変数 {set(leftover)}")
        dst = out_path(meta["path"])
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(html, encoding="utf-8")
        built.append(str(dst.relative_to(ROOT)))
    print("built:\n  " + "\n  ".join(built))


if __name__ == "__main__":
    main()
