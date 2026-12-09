#!/usr/bin/env python3
"""Check source URL availability with bounded, credential-free requests."""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

TIMEOUT = 20
AGENT = "BlackFault-linkcheck/1.0"


def check_url(url: str) -> tuple[int | None, str]:
    headers = {"User-Agent": AGENT}
    try:
        request = urllib.request.Request(url, method="HEAD", headers=headers)
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return response.status, "OK"
    except (urllib.error.URLError, TimeoutError, OSError):
        try:
            request = urllib.request.Request(url, headers={**headers, "Range": "bytes=0-1023"})
            with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                return response.status, "OK"
        except urllib.error.HTTPError as error:
            if error.code in {404, 410}:
                return error.code, "FAIL"
            return error.code, "WARN"
        except (urllib.error.URLError, TimeoutError, OSError) as error:
            return None, f"WARN ({type(error).__name__})"
    except urllib.error.HTTPError as error:
        if error.code in {404, 410}:
            return error.code, "FAIL"
        if error.code in {403, 429} or error.code >= 500:
            return error.code, "WARN"
        try:
            request = urllib.request.Request(url, headers={**headers, "Range": "bytes=0-1023"})
            with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                return response.status, "OK"
        except urllib.error.HTTPError as retry:
            return retry.code, "FAIL" if retry.code in {404, 410} else "WARN"
        except (urllib.error.URLError, TimeoutError, OSError) as retry:
            return None, f"WARN ({type(retry).__name__})"


def card_paths(args: list[str]) -> list[Path]:
    if args:
        return [Path(arg) for arg in args]
    return sorted(Path("site/src/content/videos").glob("*/web_card.json"))


def main(args: list[str] | None = None) -> int:
    result = 0
    for path in card_paths(sys.argv[1:] if args is None else args):
        try:
            card = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            print(f"{path}: ERROR ({error})")
            result = 1
            continue
        for source in card.get("sources", []):
            code, status = check_url(source["url"])
            print(f"{card.get('id', path.parent.name)} {source.get('id', '??')} {code if code is not None else 'N/A'} {source['url']} {status}")
            if status == "FAIL":
                result = 1
    return result


if __name__ == "__main__":
    raise SystemExit(main())
