#!/usr/bin/env python3
"""Validate an unpublished video card and compile it in an isolated draft."""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from check_content import collect, scan_file

ROOT = Path(__file__).resolve().parents[1]
DRAFT = ROOT / "site/src/content/videos/zz-draft-check"
VIDEO_ROOT = ROOT / "site/src/content/videos"


def _remove_tree(path: Path) -> bool:
    def make_writable(target: str | os.PathLike[str]) -> None:
        try:
            os.chmod(target, stat.S_IWRITE | stat.S_IREAD | stat.S_IEXEC)
        except OSError:
            pass

    def retry_failed_operation(function, target, _exc) -> None:
        make_writable(target)
        try:
            function(target)
        except OSError:
            pass

    for attempt in range(10):
        make_writable(path)
        if path.is_dir():
            for root, directories, files in os.walk(path):
                for name in directories + files:
                    make_writable(Path(root) / name)
        try:
            shutil.rmtree(path, onexc=retry_failed_operation)
            return True
        except OSError:
            if attempt < 9:
                time.sleep(0.5)
    return False


def _texts(value: object):
    if isinstance(value, dict):
        for item in value.values():
            yield from _texts(item)
    elif isinstance(value, list):
        for item in value:
            yield from _texts(item)
    elif isinstance(value, str):
        yield value


def _compile(card_path: Path, image_path: Path, card: dict) -> tuple[bool, str]:
    if DRAFT.exists() and any(DRAFT.iterdir()):
        return False, f"draft directory already exists: {DRAFT}"
    temporary = None
    created_draft = False
    try:
        temporary = tempfile.TemporaryDirectory(
            prefix="blackfault-card-", ignore_cleanup_errors=True
        )
        output = Path(temporary.name) / "dist"
        DRAFT.mkdir(parents=True, exist_ok=True)
        created_draft = True
        copied_image = DRAFT / image_path.name
        shutil.copy2(image_path, copied_image)
        copied_card = dict(card)
        copied_card["published"] = True
        copied_card["thumbnail"] = f"./{copied_image.name}"
        (DRAFT / "web_card.json").write_text(
            json.dumps(copied_card, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        npx = shutil.which("npx") or shutil.which("npx.cmd")
        if not npx:
            return False, "npx was not found on PATH"
        result = subprocess.run(
            [npx, "astro", "build", "--outDir", str(output)],
            cwd=ROOT / "site", capture_output=True, text=True,
            encoding="utf-8", errors="replace", check=False,
        )
        transcript = (result.stdout + "\n" + result.stderr).strip()
        if result.returncode:
            return False, "Astro build failed:\n" + "\n".join(transcript.splitlines()[-30:])
        expected = output / "videos" / card["slug"] / "index.html"
        if not expected.is_file():
            return False, f"build output is missing {expected.relative_to(output)}"
        findings = [
            (path, line, reason)
            for path in collect([output])
            for line, reason in scan_file(path)
        ]
        if findings:
            return False, "built page failed content check: " + "; ".join(
                f"{path.relative_to(output)}:{line}: {reason}"
                for path, line, reason in findings
            )
        return True, ""
    except OSError as exc:
        return False, f"could not prepare or build draft: {exc}"
    finally:
        if created_draft and DRAFT.exists() and not _remove_tree(DRAFT):
            print(f"Could not remove draft directory; delete it manually: {DRAFT}", file=sys.stderr)
        if temporary is not None:
            temporary.cleanup()


def validate(card_path: Path, image_path: Path) -> int:
    card_path = card_path.resolve()
    image_path = image_path.resolve()
    if not card_path.is_file():
        print(f"Card file does not exist: {card_path}", file=sys.stderr)
        return 1
    if not image_path.is_file():
        print(f"Thumbnail does not exist: {image_path}", file=sys.stderr)
        return 1
    try:
        card = json.loads(card_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        print(f"Invalid card JSON: {exc}", file=sys.stderr)
        return 1
    if not isinstance(card, dict):
        print("Card JSON must be an object", file=sys.stderr)
        return 1
    if card.get("published") is not False:
        print("Preflight failed: published must be false", file=sys.stderr)
        return 1
    if "_todo" in card:
        print("Preflight failed: remove _todo", file=sys.stderr)
        return 1
    if any(re.search(r"\bTODO\b", text) for text in _texts(card)):
        print("Preflight failed: remove TODO text", file=sys.stderr)
        return 1

    findings = scan_file(card_path)
    if findings:
        print("Content rules failed: " + "; ".join(f"line {line}: {reason}" for line, reason in findings), file=sys.stderr)
        return 1

    for existing_path in VIDEO_ROOT.glob("*/web_card.json"):
        if existing_path.parent == DRAFT:
            continue
        try:
            existing = json.loads(existing_path.read_text(encoding="utf-8"))
        except (OSError, UnicodeError, json.JSONDecodeError):
            continue
        if not isinstance(existing, dict):
            continue
        checks = ["id", "slug"] + (["short_number"] if card.get("kind") == "short" else [])
        duplicate = next((key for key in checks if key in card and card.get(key) == existing.get(key)), None)
        if duplicate:
            print(f"Duplicate {duplicate} {card.get(duplicate)!r} in {existing_path}", file=sys.stderr)
            return 1

    if card.get("date") is None:
        print("Warning: date is null")
    if card.get("youtube_id") is None:
        print("Warning: youtube_id is null")
    if not card.get("title_confirmed"):
        print("Warning: title_confirmed is false")
    ok, message = _compile(card_path, image_path, card)
    if not ok:
        print(message, file=sys.stderr)
        return 1
    print(f"Card OK: {card.get('id')} ({card.get('slug')})")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate a draft BlackFault video card.")
    parser.add_argument("card", type=Path, help="path to web_card.json")
    parser.add_argument("--thumb", required=True, type=Path, help="thumbnail image")
    args = parser.parse_args(argv)
    try:
        return validate(args.card, args.thumb)
    except KeyboardInterrupt:
        print("Validation interrupted", file=sys.stderr)
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
