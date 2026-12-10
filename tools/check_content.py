#!/usr/bin/env python3
"""Check publishable source text and web-card evidence without requiring a build."""

from __future__ import annotations

import json
import argparse
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

TEXT_SUFFIXES = {
    ".astro", ".ts", ".js", ".mjs", ".json", ".md", ".mdx", ".html",
    ".css", ".txt", ".svg", ".xml", ".yml", ".yaml", ".sh", ".toml",
}
WINDOWS_PATH = re.compile(r"(?<![A-Za-z0-9])[A-Za-z]:(?:\\|/)[^\s\"'<>]*")
POSIX_USER_PATH = re.compile(r"(?<![A-Za-z0-9])/(?:Users|home)/[^\s\"'<>]*")
PRIVATE_MARKER = re.compile(r"raw_evidence", re.IGNORECASE)


def _walk(value: object):
    if isinstance(value, dict):
        for item in value.values():
            yield from _walk(item)
    elif isinstance(value, list):
        for item in value:
            yield from _walk(item)
    elif isinstance(value, str):
        yield value


def _check_card(data: object) -> list[tuple[int, str]]:
    if not isinstance(data, dict):
        return [(1, "web_card must be a JSON object")]
    findings: list[tuple[int, str]] = []
    sources = data.get("sources", [])
    source_ids = {item.get("id") for item in sources if isinstance(item, dict)}
    claim_groups = [("hook", [data.get("hook", {})]), ("facts", data.get("facts", [])), ("hypotheses", data.get("hypotheses", []))]
    for group, items in claim_groups:
        if not isinstance(items, list):
            continue
        for index, item in enumerate(items):
            if not isinstance(item, dict):
                continue
            label = group if group == "hook" else f"{group}[{index}]"
            for source_id in item.get("sources", []):
                if source_id not in source_ids:
                    findings.append((1, f"R-src: {label} cites missing source {source_id}"))
            evidence = item.get("evidence", [])
            if not evidence:
                findings.append((1, f"R-evid: {label} has no evidence"))
                continue
            statuses = [entry.get("status") for entry in evidence if isinstance(entry, dict)]
            if group in {"hook", "facts"}:
                if any(status in {"CONTRADICHA", "PENDIENTE"} for status in statuses):
                    findings.append((1, f"R-evid: {label} contains contradicted or pending evidence"))
                elif not any(
                    entry.get("status") == "VERIFICADA"
                    or (entry.get("status") == "PARCIAL" and entry.get("in_description") is True)
                    for entry in evidence if isinstance(entry, dict)
                ):
                    findings.append((1, f"R-evid: {label} needs VERIFICADA or PARCIAL in the published description"))
            elif "CONTRADICHA" in statuses:
                findings.append((1, f"R-evid: {label} contains contradicted evidence"))
    for source in sources if isinstance(sources, list) else []:
        if not isinstance(source, dict):
            continue
        for key in ("url", "archive_url"):
            value = source.get(key)
            if isinstance(value, str) and urlparse(value).scheme.lower() == "http":
                findings.append((1, f"R-https: {key} must use https"))
    for text in _walk(data):
        if WINDOWS_PATH.search(text):
            findings.append((1, "absolute Windows path"))
        if POSIX_USER_PATH.search(text):
            findings.append((1, "absolute user path"))
        if PRIVATE_MARKER.search(text):
            findings.append((1, "raw_evidence marker"))
    return findings


def scan_file(path: Path) -> list[tuple[int, str]]:
    try:
        content = path.read_text(encoding="utf-8")
    except UnicodeError:
        return [(1, "invalid UTF-8 in web_card.json" if path.name == "web_card.json" else "invalid UTF-8")]
    except OSError:
        return []
    findings: list[tuple[int, str]] = []
    for number, line in enumerate(content.splitlines(), start=1):
        if WINDOWS_PATH.search(line):
            findings.append((number, "absolute Windows path"))
        if POSIX_USER_PATH.search(line):
            findings.append((number, "absolute user path"))
        if PRIVATE_MARKER.search(line):
            findings.append((number, "raw_evidence marker"))
    if path.name == "web_card.json":
        try:
            data = json.loads(content)
        except json.JSONDecodeError:
            findings.append((1, "invalid JSON in web_card.json"))
            return findings
        findings.extend(_check_card(data))
    return findings


def collect(paths: list[Path]) -> list[Path]:
    files: list[Path] = []
    for root in paths:
        if not root.exists():
            continue
        candidates = [root] if root.is_file() else root.rglob("*")
        for item in candidates:
            normalized = item.as_posix()
            if (
                item.is_file()
                and "node_modules" not in item.parts
                and "site/tests/fixtures" not in normalized
                and _is_text_file(item)
            ):
                files.append(item)
    return sorted(set(files))


def _is_text_file(path: Path) -> bool:
    if path.suffix.lower() in TEXT_SUFFIXES:
        return True
    if path.suffix:
        return False
    try:
        with path.open("r", encoding="utf-8") as stream:
            return stream.readline().startswith("#!")
    except (OSError, UnicodeError):
        return False


def main(args: list[str] | None = None) -> int:
    supplied = sys.argv[1:] if args is None else args
    parser = argparse.ArgumentParser(description="Check publishable content and build output.")
    parser.add_argument("paths", nargs="*", help="source or build paths to scan")
    parser.add_argument("--dist", type=Path, help="compiled output directory to scan")
    options = parser.parse_args(supplied)
    roots = [Path(path) for path in options.paths]
    if options.dist:
        roots.append(options.dist)
    if not roots:
        roots = [Path("site/src"), Path("site/dist")]
    elif any(not root.exists() for root in roots):
        for root in roots:
            if not root.exists():
                print(f"{root}: path does not exist", file=sys.stderr)
        return 1
    files = collect(roots)
    findings = [(path, line, reason) for path in files for line, reason in scan_file(path)]
    if findings:
        for path, line, reason in findings:
            print(f"{path}:{line}: {reason}")
        return 1
    print(f"Content check passed: {len(files)} text file(s) scanned.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
