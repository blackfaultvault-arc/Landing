#!/usr/bin/env python3
"""Reject local paths and internal evidence markers in publishable text."""

from __future__ import annotations

import re
import sys
from pathlib import Path

TEXT_SUFFIXES = {
    ".astro", ".ts", ".js", ".mjs", ".json", ".md", ".mdx", ".html",
    ".css", ".txt", ".svg", ".xml", ".yml", ".yaml", ".sh", ".toml",
}
WINDOWS_PATH = re.compile(r"(?<![A-Za-z0-9])[A-Za-z]:(?:\\|/)[^\s\"'<>]*")
POSIX_USER_PATH = re.compile(r"(?<![A-Za-z0-9])/(?:Users|home)/[^\s\"'<>]*")
PRIVATE_MARKER = re.compile(r"raw_evidence", re.IGNORECASE)


def scan_file(path: Path) -> list[tuple[int, str]]:
    try:
        content = path.read_text(encoding="utf-8")
    except (OSError, UnicodeError):
        return []
    findings: list[tuple[int, str]] = []
    for number, line in enumerate(content.splitlines(), start=1):
        if WINDOWS_PATH.search(line):
            findings.append((number, "absolute Windows path"))
        if POSIX_USER_PATH.search(line):
            findings.append((number, "absolute user path"))
        if PRIVATE_MARKER.search(line):
            findings.append((number, "raw_evidence marker"))
    if path.suffix.lower() == ".json" and "site/src/content" in path.as_posix():
        import json

        try:
            data = json.loads(content)
        except json.JSONDecodeError:
            return findings
        findings.extend(_check_cxx(data, 1))
    return findings


def _check_cxx(value: object, line: int) -> list[tuple[int, str]]:
    result: list[tuple[int, str]] = []
    if isinstance(value, dict):
        for key, item in value.items():
            if str(key).startswith("C") and isinstance(item, dict) and "status" in item:
                if item["status"] != "VERIFICADA":
                    result.append((line, f"{key} status is not VERIFICADA"))
            result.extend(_check_cxx(item, line))
    elif isinstance(value, list):
        for item in value:
            result.extend(_check_cxx(item, line))
    return result


def collect(paths: list[Path]) -> list[Path]:
    files: list[Path] = []
    for root in paths:
        if not root.exists():
            continue
        candidates = [root] if root.is_file() else root.rglob("*")
        for item in candidates:
            if (
                item.is_file()
                and "node_modules" not in item.parts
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
    roots = [Path(arg) for arg in supplied] if supplied else [Path("site/src"), Path("site/dist")]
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
