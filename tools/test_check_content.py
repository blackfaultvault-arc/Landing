import json
import tempfile
import unittest
from pathlib import Path

from check_content import collect, main, scan_file


def valid_card():
    return {
        "hook": {"sources": ["S01"], "evidence": [{"claim": "C01", "status": "VERIFICADA"}]},
        "facts": [{"sources": ["S01"], "evidence": [{"claim": "C01", "status": "VERIFICADA"}]}],
        "hypotheses": [],
        "sources": [{"id": "S01", "url": "https://example.test"}],
    }


class ContentCheckTests(unittest.TestCase):
    def scan_text(self, text: str, suffix: str = ".txt"):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / f"sample{suffix}"
            path.write_text(text, encoding="utf-8")
            return scan_file(path)

    def scan_card(self, card):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "site/src/content/videos/demo/web_card.json"
            path.parent.mkdir(parents=True)
            path.write_text(json.dumps(card), encoding="utf-8")
            return [reason for _, reason in scan_file(path)]

    def test_windows_backslash_path_is_rejected(self):
        self.assertTrue(self.scan_text("Found C:" + chr(92) + "Users" + chr(92) + "someone" + chr(92) + "file.txt"))

    def test_windows_slash_path_is_rejected(self):
        self.assertTrue(self.scan_text("Found D:" + "/private/file.txt"))

    def test_posix_user_path_is_rejected(self):
        self.assertTrue(self.scan_text("Found /" + "Users/someone/file.txt"))

    def test_raw_evidence_is_rejected(self):
        self.assertTrue(self.scan_text("raw_evidence"))

    def test_https_url_is_clean(self):
        self.assertEqual(self.scan_text("https://example.com/path"), [])

    def test_clean_file(self):
        self.assertEqual(self.scan_text("Ordinary content."), [])

    def test_node_modules_is_excluded(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            nested = root / "node_modules" / "package"
            nested.mkdir(parents=True)
            bad_file = nested / "bad.txt"
            bad_file.write_text("C:" + chr(92) + "private" + chr(92) + "file", encoding="utf-8")
            self.assertEqual(collect([root]), [])

    def test_yaml_file_with_windows_path_is_scanned(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "config.yml"
            path.write_text("path: C:" + chr(92) + "private" + chr(92) + "file", encoding="utf-8")
            self.assertIn(path, collect([Path(directory)]))
            self.assertTrue(scan_file(path))

    def test_extensionless_shebang_hook_is_scanned(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "pre-commit"
            path.write_text("#!/bin/sh\n" + "echo C:" + chr(92) + "private" + chr(92) + "file\n", encoding="utf-8")
            self.assertIn(path, collect([Path(directory)]))
            self.assertTrue(scan_file(path))

    def test_parcial_requires_published_description(self):
        card = valid_card()
        card["facts"][0]["evidence"] = [{"claim": "C01", "status": "PARCIAL"}]
        self.assertTrue(any("R-evid" in reason for reason in self.scan_card(card)))

    def test_http_source_is_rejected(self):
        card = valid_card()
        card["sources"][0]["url"] = "http://example.test"
        self.assertTrue(any("R-https" in reason for reason in self.scan_card(card)))

    def test_missing_source_citation_is_rejected(self):
        card = valid_card()
        card["facts"][0]["sources"] = ["S99"]
        self.assertTrue(any("R-src" in reason for reason in self.scan_card(card)))

    def test_card_rules_apply_outside_site_tree(self):
        card = valid_card()
        card["facts"][0]["evidence"] = [{"claim": "C01", "status": "PENDIENTE"}]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "episode" / "06_publish" / "web_card.json"
            path.parent.mkdir(parents=True)
            path.write_text(json.dumps(card), encoding="utf-8")
            self.assertTrue(any("R-evid" in reason for _, reason in scan_file(path)))

    def test_invalid_card_json_is_reported(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "web_card.json"
            path.write_text("{broken", encoding="utf-8")
            self.assertTrue(any("invalid JSON" in reason for _, reason in scan_file(path)))

    def test_missing_explicit_path_fails(self):
        with tempfile.TemporaryDirectory() as directory:
            missing = Path(directory) / "missing"
            self.assertEqual(main([str(missing)]), 1)

    def test_dist_option_scans_compiled_html_and_xml(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / "dist"
            dist.mkdir()
            (dist / "index.html").write_text("Clean output", encoding="utf-8")
            (dist / "feed.xml").write_text("raw_evidence", encoding="utf-8")
            self.assertEqual(main(["--dist", str(dist)]), 1)


if __name__ == "__main__":
    unittest.main()
