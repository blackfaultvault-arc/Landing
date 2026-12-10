import json
import os
import stat
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import validate_card


class ValidateCardTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.draft = self.root / "isolated-draft"
        self.draft_patch = patch.object(validate_card, "DRAFT", self.draft)
        self.draft_patch.start()
        self.card_path = self.root / "episode" / "06_publish" / "web_card.json"
        self.card_path.parent.mkdir(parents=True)
        self.image = self.root / "thumb.webp"
        self.image.write_bytes(b"image")
        self.card = {
            "id": "EP999", "slug": "ep999-test", "kind": "episode", "published": False,
            "title": "Test", "date": None, "youtube_id": None, "title_confirmed": False,
            "sources": [{"id": "S01", "url": "https://example.test"}],
            "hook": {"sources": ["S01"], "evidence": [{"status": "VERIFICADA"}]},
            "facts": [{"sources": ["S01"], "evidence": [{"status": "VERIFICADA"}]}],
            "hypotheses": [],
        }
        self.write_card()

    def tearDown(self):
        if self.draft.exists():
            validate_card._remove_tree(self.draft)
        self.draft_patch.stop()
        self.temp.cleanup()

    def write_card(self, raw=None):
        self.card_path.write_text(raw if raw is not None else json.dumps(self.card), encoding="utf-8")

    def test_valid_card(self):
        with patch.object(validate_card, "_compile", return_value=(True, "")):
            self.assertEqual(validate_card.validate(self.card_path, self.image), 0)

    def test_invalid_json_fails(self):
        self.write_card("{")
        self.assertEqual(validate_card.validate(self.card_path, self.image), 1)

    def test_published_true_fails(self):
        self.card["published"] = True
        self.write_card()
        self.assertEqual(validate_card.validate(self.card_path, self.image), 1)

    def test_todo_fails(self):
        self.card["summary"] = "TODO: finish"
        self.write_card()
        self.assertEqual(validate_card.validate(self.card_path, self.image), 1)

    def test_missing_source_citation_fails(self):
        self.card["facts"][0]["sources"] = ["S99"]
        self.write_card()
        self.assertEqual(validate_card.validate(self.card_path, self.image), 1)

    def test_duplicate_id_fails(self):
        self.card["id"] = "EP001"
        self.write_card()
        self.assertEqual(validate_card.validate(self.card_path, self.image), 1)

    def test_compilation_failure_cleans_draft_and_temporary_directory(self):
        with patch.object(validate_card.shutil, "which", return_value="npx"), \
             patch.object(validate_card.subprocess, "run", return_value=type("Result", (), {
                 "returncode": 1, "stdout": "build output", "stderr": "build error"
             })()):
            self.assertEqual(validate_card.validate(self.card_path, self.image), 1)
        self.assertFalse(validate_card.DRAFT.exists())

    def test_real_compile_flow_with_mocked_build_succeeds_and_cleans_draft(self):
        def fake_run(command, **kwargs):
            output = Path(command[command.index("--outDir") + 1])
            page = output / "videos" / self.card["slug"] / "index.html"
            page.parent.mkdir(parents=True)
            page.write_text("Clean output", encoding="utf-8")
            return type("Result", (), {"returncode": 0, "stdout": "", "stderr": ""})()

        with patch.object(validate_card.shutil, "which", return_value="npx"), \
             patch.object(validate_card.subprocess, "run", side_effect=fake_run):
            self.assertEqual(validate_card._compile(self.card_path, self.image, self.card), (True, ""))
        self.assertFalse(validate_card.DRAFT.exists())

    def test_remove_tree_retries_transient_errors(self):
        path = self.root / "transient"
        path.mkdir()
        real_rmtree = validate_card.shutil.rmtree
        attempts = 0

        def flaky_rmtree(target, **kwargs):
            nonlocal attempts
            attempts += 1
            if attempts < 3:
                raise PermissionError("temporarily locked")
            real_rmtree(target, **kwargs)

        with patch.object(validate_card.shutil, "rmtree", side_effect=flaky_rmtree), \
             patch.object(validate_card.time, "sleep") as sleep:
            self.assertTrue(validate_card._remove_tree(path))
        self.assertEqual(attempts, 3)
        self.assertEqual(sleep.call_count, 2)
        self.assertFalse(path.exists())

    def test_empty_existing_draft_is_reused_and_removed(self):
        validate_card.DRAFT.mkdir(parents=True, exist_ok=True)

        def fake_run(command, **kwargs):
            output = Path(command[command.index("--outDir") + 1])
            page = output / "videos" / self.card["slug"] / "index.html"
            page.parent.mkdir(parents=True)
            page.write_text("Clean output", encoding="utf-8")
            return type("Result", (), {"returncode": 0, "stdout": "", "stderr": ""})()

        try:
            with patch.object(validate_card.shutil, "which", return_value="npx"), \
                 patch.object(validate_card.subprocess, "run", side_effect=fake_run):
                self.assertEqual(validate_card._compile(self.card_path, self.image, self.card), (True, ""))
            self.assertFalse(validate_card.DRAFT.exists())
        finally:
            if validate_card.DRAFT.exists():
                validate_card._remove_tree(validate_card.DRAFT)

    @unittest.skipUnless(os.name == "nt", "ReadOnly directory attributes are Windows-specific")
    def test_remove_tree_clears_readonly_directory(self):
        readonly = self.root / "readonly"
        readonly.mkdir()
        (readonly / "card.txt").write_text("draft", encoding="utf-8")
        os.chmod(readonly, stat.S_IREAD)
        self.assertTrue(validate_card._remove_tree(readonly))
        self.assertFalse(readonly.exists())


if __name__ == "__main__":
    unittest.main()
