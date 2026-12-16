"""Synthetic summary checks only. No browser evidence is generated."""
import runpy
import unittest
from pathlib import Path

audit = runpy.run_path(str(Path(__file__).resolve().parents[1] / "scripts/browser-accessibility-audit.py"))

class Matrix(unittest.TestCase):
    def setUp(self):
        self.rows = [{"route": route, "mode": mode, "width": width, "pass": True,
                      "resizePass": True, "status": 200, "pageErrors": []}
                     for route in audit["ROUTES"] for mode in audit["MODES"] for width in audit["WIDTHS"]]
        self.actions = dict.fromkeys(audit["REQUIRED"], True)

    def status(self, version="fixture"):
        return audit["audit_summary"](self.rows, self.actions, None, version)["status"]

    def test_case_uniqueness(self):
        self.assertEqual(self.status(), "checks-passed")
        self.rows[-1] = self.rows[0]
        self.assertEqual(self.status(), "incomplete")

    def test_unrecognized_replacement(self):
        self.actions["unrelated"] = self.actions.pop("jumpFocus")
        self.assertEqual(self.status(), "incomplete")

    def test_missing_resize_after_interruption(self):
        del self.rows[-1]["resizePass"]
        self.assertEqual(self.status(), "incomplete")

    def test_missing_version_and_late_errors(self):
        self.assertEqual(self.status(None), "incomplete")
        self.rows[-1]["pageErrors"].append("resize error")
        self.assertEqual(self.status(), "incomplete")

if __name__ == "__main__":
    unittest.main()
