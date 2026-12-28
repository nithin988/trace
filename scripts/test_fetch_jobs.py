"""Offline checks for the scanner, so a broken edit fails CI instead of the daily run.
Run: python -m unittest discover -s scripts"""
import unittest

import fetch_jobs as f


class Experience(unittest.TestCase):
    def test_reads_common_wordings(self):
        for text, years in [
            ("You have 3+ years of professional experience", 3),
            ("0-2 years of experience in backend", 0),
            ("4+ years running production databases", 4),
            ("Between 1-3 years experience", 1),
            ("Freshers welcome", 0),
        ]:
            self.assertEqual(f.posting_experience(text)[0], years, text)
        self.assertEqual(f.posting_experience("About us: a great team"), (None, ""))

    def test_amazon_takes_the_highest_required_floor(self):
        text = "- 1+ years of automation experience\n- 2+ years of testing experience"
        self.assertEqual(f.min_years_required(text), 2)
        self.assertIn("testing", f.required_line(text, 2))


class Matching(unittest.TestCase):
    def job(self, title, **extra):
        return {"title": title, "location": "Bengaluru, India", **extra}

    def test_profiles(self):
        self.assertTrue(f.matches_entry_level(self.job("Software Engineer I"), "X"))
        self.assertFalse(f.matches_entry_level(self.job("Senior Software Engineer"), "X"))
        self.assertTrue(f.matches_sde2(self.job("Software Engineer II"), "X"))


class MainRuns(unittest.TestCase):
    def test_whole_run_on_fake_companies(self):
        """Drives main() end to end without the network: any missing name anywhere in it fails here."""
        import json, tempfile
        from pathlib import Path
        from unittest import mock

        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            (tmp / "companies.json").write_text(json.dumps({"companies": [{"name": "Acme", "type": "workday", "tenant": "a", "wdHost": "wd1", "site": "s"}]}), encoding="utf-8")
            jobs = [{"raw_id": "/1", "title": "Software Engineer I", "location": "Pune, India", "url": "https://example.com/1"}]
            with mock.patch.object(f, "CONFIG_PATH", tmp / "companies.json"), mock.patch.object(f, "SEEN_PATH", tmp / "seen.json"), \
                 mock.patch.object(f, "DATA_DIR", tmp), mock.patch.dict(f.FETCHERS, {"workday": lambda cfg: jobs}), \
                 mock.patch.object(f, "describe", lambda cfg, job: "1+ years of experience with Java"), mock.patch.object(f.time, "sleep"):
                f.main()
            pool = json.loads((tmp / "pool.json").read_text(encoding="utf-8"))["jobs"]
            self.assertEqual(pool[0]["min_years"], 1)


if __name__ == "__main__":
    unittest.main()
