#!/usr/bin/env python3
"""Unit tests for .github/scripts/pr_review_assistant.py."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / ".github" / "scripts"))
import pr_review_assistant as pra  # noqa: E402


SAMPLE_DIFF = """diff --git a/web/src/App.tsx b/web/src/App.tsx
--- a/web/src/App.tsx
+++ b/web/src/App.tsx
@@ -10,0 +11,3 @@
+console.log('debug');
+// TODO: remove before release
+const x = 1;
"""


class TestPrReviewAssistant(unittest.TestCase):
    def test_detects_hygiene_and_missing_tests(self) -> None:
        report = pra.analyze_diff_text(SAMPLE_DIFF)
        self.assertEqual(report.files_changed, ["web/src/App.tsx"])
        self.assertEqual(report.added_lines, 3)
        self.assertEqual(report.size_label, "XS")
        self.assertIn("Web UI", report.modules)
        self.assertTrue(any("Debug statement" in f for f in report.hygiene_findings))
        self.assertTrue(any("TODO/FIXME" in f for f in report.hygiene_findings))
        self.assertTrue(any("without accompanying test changes" in f for f in report.hygiene_findings))

    def test_detects_secret_and_high_risk(self) -> None:
        secret_diff = """+++ b/web/src/config.ts
+const token = "AIzaSyD-12345678901234567890123456789012345";
"""
        report = pra.analyze_diff_text(secret_diff)
        self.assertEqual(report.risk_level, "HIGH")
        self.assertTrue(any("Google API Key" in f for f in report.security_findings))

    def test_renders_markdown_with_marker(self) -> None:
        report = pra.analyze_diff_text(SAMPLE_DIFF)
        md = pra.render_markdown(report, "main", "feat/test")
        self.assertIn(pra.COMMENT_MARKER, md)
        self.assertIn("PR & Code Review Assistant", md)
        self.assertIn("`Web UI` (1)", md)


if __name__ == "__main__":
    unittest.main()
