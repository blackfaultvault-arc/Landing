#!/usr/bin/env python3
"""Create an intentionally incomplete web-card draft from publish files."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

LOCAL_PATH = re.compile(r"(?<![A-Za-z0-9])(?:[A-Za-z]:[\\/][^\s\"'<>]+|/(?:Users|home)/[^\s\"'<>]+)")


def safe_text(value: str) -> str:
    return LOCAL_PATH.sub("[local path omitted]", value)


def identity(folder: str) -> tuple[str, str]:
    name = Path(folder).name
    match = re.match(r"(?i)(EP\d{3}|SI-\d{2})[_-](.+)$", name)
    if match:
        identifier, suffix = match.groups()
        identifier = identifier.upper()
        slug = f"{identifier.lower().replace('si-', 'si-')}-{re.sub(r'[^a-z0-9]+', '-', suffix.lower()).strip('-')}"
        return identifier, slug
    match = re.match(r"(?i)(EP\d{3}|SI-\d{2})$", name)
    if not match:
        raise ValueError("episode directory name must start with EPnnn or SI-nn")
    identifier = match.group(1).upper()
    return identifier, identifier.lower()


def paragraphs(text: str) -> list[str]:
    return [re.sub(r"\s+", " ", block).strip() for block in re.split(r"\n\s*\n", text) if block.strip()]


def recommended_title(text: str) -> str:
    for line in text.splitlines():
        if not line.lstrip().startswith('|'):
            continue
        cells = [cell.strip() for cell in line.strip().strip('|').split('|')]
        if len(cells) < 2 or not re.search(r'recomendado|recommended', cells[0], re.I):
            continue
        title = re.sub(r'\*\*', '', cells[1]).strip()
        if title:
            return safe_text(title)
    for line in text.splitlines():
        if re.search(r"recommended|recommendation|recomendada|recomendado|\[x\]|\u2705", line, re.I):
            cleaned = re.sub(r"^\s*#{1,6}\s*", "", line)
            cleaned = re.sub(r"^\s*(?:[-*+]\s*)?(?:\[[xX]\]\s*)?(?:\u2705\s*)?(?:recommended(?: title)?\s*:?\s*|recomendad[oa](?:\s*:?\s*)?)", "", cleaned, flags=re.I)
            cleaned = cleaned.strip(" *`\t")
            return safe_text(cleaned)
    for line in text.splitlines():
        value = re.sub(r"^\s*(?:[-*+]\s*)?(?:\[[ xX]\]\s*)?", "", line).strip(" `")
        if value:
            return safe_text(value)
    raise ValueError("title.md contains no title")


def section(text: str, heading: str) -> str:
    match = re.search(rf"(?ims)^#+\s*{heading}\s*\n(.*?)(?=^#+\s+|\Z)", text)
    if match:
        return match.group(1).strip()
    lines = text.splitlines()
    for index, line in enumerate(lines):
        if line.strip().casefold() != heading.casefold():
            continue
        content = []
        for candidate in lines[index + 1 :]:
            if re.fullmatch(r"\s*[A-Z][A-Z ]{2,}\s*", candidate):
                break
            content.append(candidate)
        return "\n".join(content).strip()
    return ""


def parse_chapters(text: str) -> list[dict[str, str]]:
    result = []
    for line in text.splitlines():
        match = re.match(r"\s*(\d{1,2}:\d{2})\s*(?:[-\u2013\u2014|:]\s*)?(.+?)\s*$", line)
        if match:
            result.append({"t": match.group(1), "title": match.group(2)})
    return result


def parse_sources(text: str) -> list[dict[str, object]]:
    result = []
    for line in text.splitlines():
        line = re.sub(r"^\s*(?:[-*+]\s*)?", "", line).strip()
        markdown = re.match(r"\[([^]]+)\]\((https?://[^)]+)\)", line)
        if markdown:
            label, url = markdown.group(1).strip(), markdown.group(2)
        else:
            url_match = re.search(r"https?://\S+", line)
            if not url_match:
                continue
            label = line[: url_match.start()].strip().rstrip(" |\u2013\u2014:").strip()
            url = url_match.group(0).rstrip(").,;>")
        source_id = f"S{len(result) + 1:02d}"
        labeled_id = re.match(r"^\[?(S\d{2}[a-z]?)\]?\s*(?:[:.)\-\u2013\u2014|]\s*)?(.*)$", label)
        if labeled_id:
            source_id = labeled_id.group(1)
            label = labeled_id.group(2).strip() or source_id
        result.append({"id": source_id, "title": safe_text(label), "publisher": "TODO", "date": "TODO", "url": url, "primary": None})
    return result


def build_draft(folder: Path) -> dict[str, object]:
    publish = folder / "06_publish"
    title_text = (publish / "title.md").read_text(encoding="utf-8")
    description = (publish / "description.md").read_text(encoding="utf-8")
    chapter_text = (publish / "chapters.txt").read_text(encoding="utf-8")
    blocks = paragraphs(description)
    summary = safe_text(next((block for block in blocks if re.search(r"\bCVE-\d{4}-\d+\b|\d", block, re.I)), blocks[1] if len(blocks) > 1 else (blocks[0] if blocks else "TODO"))[:400])
    identifier, slug = identity(folder.name)
    credits = [line.strip(" -*\t") for line in section(description, "CREDITS").splitlines() if line.strip(" -*\t")]
    sources = parse_sources(section(description, "SOURCES"))
    return {
        "id": identifier, "slug": slug, "kind": "short" if identifier.startswith("SI-") else "episode",
        "published": False, "title": recommended_title(title_text), "title_confirmed": False,
        "short_title": "TODO", "topic": "TODO", "date": None, "youtube_id": None,
        "duration": "0:00", "sources_checked": "TODO", "summary": summary,
        "hook": {"value": "TODO", "text": "TODO", "sources": [], "evidence": []},
        "chapters": [{"t": chapter["t"], "title": safe_text(chapter["title"])} for chapter in parse_chapters(chapter_text)], "open_from": None,
        "facts": [], "hypotheses": [], "notes": [], "sources": sources, "credits": [safe_text(item) for item in credits],
        "related": [], "thumbnail": "./thumb.jpg",
        "_todo": ["curate facts against sources.md", "complete hook and source evidence", "confirm title and YouTube ID"],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("episode_folder", type=Path)
    parser.add_argument("-o", "--output", type=Path)
    args = parser.parse_args()
    draft = build_draft(args.episode_folder)
    encoded = json.dumps(draft, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.write_text(encoded, encoding="utf-8")
    else:
        print(encoded, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
