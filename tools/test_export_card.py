import unittest
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory

from export_card import build_draft


class ExportCardTests(unittest.TestCase):
    def test_exports_safe_incomplete_draft(self):
        source = Path(__file__).parent / "fixtures" / "episode_demo"
        with TemporaryDirectory() as temporary:
            folder = Path(temporary) / "EP999_demo"
            copytree(source / "06_publish", folder / "06_publish")
            card = build_draft(folder)
        self.assertEqual(card["id"], "EP999")
        self.assertEqual(card["slug"], "ep999-demo")
        self.assertEqual(card["title"], "A Tiny Example That Shows Three Steps")
        self.assertFalse(card["title_confirmed"])
        self.assertEqual(card["chapters"][0], {"t": "0:00", "title": "Introduction"})
        self.assertIn("CVE-2026-12345", card["summary"])
        self.assertEqual(card["sources"][0]["publisher"], "TODO")
        self.assertIsNone(card["sources"][0]["primary"])
        self.assertEqual(card["credits"], ["Music: Example track, CC0.", "Diagrams: Original."])
        self.assertEqual(card["facts"], [])
        self.assertIn("curate facts against sources.md", card["_todo"])
        self.assertNotRegex(str(card), r"\b[A-Za-z]:[\\/]|/Users/|/home/")

    def test_exports_recommended_title_from_list_format(self):
        source = Path(__file__).parent / "fixtures" / "episode_demo"
        with TemporaryDirectory() as temporary:
            folder = Path(temporary) / "EP999_demo"
            copytree(source / "06_publish", folder / "06_publish")
            (folder / "06_publish" / "title.md").write_text(
                "# Titles\n\n- One option\n- Recommended: A List Format Example\n",
                encoding="utf-8",
            )
            card = build_draft(folder)
        self.assertEqual(card["title"], "A List Format Example")


if __name__ == "__main__":
    unittest.main()
