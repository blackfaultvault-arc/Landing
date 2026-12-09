import tempfile
import unittest
from pathlib import Path

from check_content import collect, scan_file


class ContentCheckTests(unittest.TestCase):
    def scan_text(self, text: str, suffix: str = ".txt"):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / f"sample{suffix}"
            path.write_text(text, encoding="utf-8")
            return scan_file(path)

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


if __name__ == "__main__":
    unittest.main()
