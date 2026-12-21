#!/usr/bin/env python3
"""Build the public ORIENTIVE magazine RSS from canonical article HTML."""
import json
import re
from datetime import datetime, timezone, timedelta
from email.utils import format_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://orientive.co.kr/"
ATOM = "http://www.w3.org/2005/Atom"
ET.register_namespace("atom", ATOM)

class ArticleBody(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.skip = 0
        self.parts = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if not self.depth and tag == "div" and "journal-article__body" in attrs.get("class", "").split():
            self.depth = 1
            return
        if not self.depth:
            return
        if tag == "div":
            self.depth += 1
        if tag in ("script", "style", "svg", "noscript"):
            self.skip += 1
        if tag in ("p", "h2", "h3", "li", "section", "br", "tr") and not self.skip:
            self.parts.append("\n")
    def handle_endtag(self, tag):
        if not self.depth:
            return
        if tag in ("script", "style", "svg", "noscript") and self.skip:
            self.skip -= 1
        if tag == "div":
            self.depth -= 1
        if tag in ("p", "h2", "h3", "li", "section", "td", "tr") and not self.skip:
            self.parts.append("\n")
    def handle_data(self, data):
        if self.depth and not self.skip:
            self.parts.append(data)
    def body(self):
        return "\n\n".join(" ".join(line.split()) for line in "".join(self.parts).splitlines() if line.strip())

def article_data(source):
    for raw in re.findall(r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', source, re.S | re.I):
        data = json.loads(raw)
        nodes = data if isinstance(data, list) else data.get("@graph", [data])
        for node in nodes:
            if node.get("@type") == "Article":
                return node
    return None

def rss_date(value):
    if not value:
        return None
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone(timedelta(hours=9)))
    return dt

def main():
    items = []
    for path in sorted((ROOT / "insights").glob("*.html")):
        if path.name in {"index.html", "article.html"}:
            continue
        source = path.read_text(encoding="utf-8")
        data = article_data(source)
        if not data:
            raise ValueError(f"Missing Article metadata: {path}")
        url = urljoin(BASE, path.relative_to(ROOT).as_posix())
        parser = ArticleBody()
        parser.feed(source)
        body = parser.body()
        if len(body) < 100:
            raise ValueError(f"Missing full article body: {path}")
        # Feed item date is the latest documented publication or revision.
        date = rss_date(data.get("dateModified") or data.get("datePublished"))
        items.append((date, url, data["headline"], data.get("description", ""), body))
    if not items:
        raise ValueError("No articles found")
    items.sort(key=lambda x: (x[0] or datetime.min.replace(tzinfo=timezone.utc), x[1]), reverse=True)
    root = ET.Element("rss", version="2.0")
    channel = ET.SubElement(root, "channel")
    def add(parent, key, value, **attrs):
        ET.SubElement(parent, key, attrs).text = value
    add(channel, "title", "ORIENTIVE 오리엔티브 매거진")
    add(channel, "link", BASE + "insights/")
    add(channel, "description", "숙박사업 운영, 객실 판매, 마케팅 및 사업개발에 관한 오리엔티브 공식 매거진")
    add(channel, "language", "ko")
    ET.SubElement(channel, "{"+ATOM+"}link", href=BASE+"rss.xml", rel="self", type="application/rss+xml")
    if items[0][0]:
        add(channel, "lastBuildDate", format_datetime(items[0][0]))
    for date, url, title, summary, body in items:
        item = ET.SubElement(channel, "item")
        add(item, "title", title)
        add(item, "link", url)
        add(item, "guid", url, isPermaLink="true")
        if date:
            add(item, "pubDate", format_datetime(date))
        add(item, "description", (summary + "\n\n" + body).strip())
    ET.indent(root, space="  ")
    ET.ElementTree(root).write(ROOT / "rss.xml", encoding="utf-8", xml_declaration=True)
    print(f"Generated RSS: {len(items)} full-text articles")

if __name__ == "__main__":
    main()
