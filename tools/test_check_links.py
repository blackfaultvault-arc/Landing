import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError, URLError

import check_links


class FakeResponse:
    status = 206

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class CheckLinksTests(unittest.TestCase):
    def test_head_success(self):
        with patch("check_links.urllib.request.urlopen", return_value=FakeResponse()) as request:
            self.assertEqual(check_links.check_url("https://example.test"), (206, "OK"))
            self.assertEqual(request.call_args.kwargs["timeout"], 20)
            self.assertEqual(request.call_args.args[0].get_header("User-agent"), check_links.AGENT)

    def test_head_failure_uses_bounded_get(self):
        with patch("check_links.urllib.request.urlopen", side_effect=[URLError("no head"), FakeResponse()]) as request:
            self.assertEqual(check_links.check_url("https://example.test"), (206, "OK"))
            self.assertEqual(request.call_args.args[0].get_header("Range"), "bytes=0-1023")

    def test_missing_page_is_failure(self):
        error = HTTPError("https://example.test", 404, "missing", {}, None)
        with patch("check_links.urllib.request.urlopen", side_effect=[error, error]):
            self.assertEqual(check_links.check_url("https://example.test"), (404, "FAIL"))

    def test_temporary_http_failure_is_warning(self):
        error = HTTPError("https://example.test", 503, "temporary", {}, None)
        with patch("check_links.urllib.request.urlopen", side_effect=error):
            self.assertEqual(check_links.check_url("https://example.test"), (503, "WARN"))


if __name__ == "__main__":
    unittest.main()
