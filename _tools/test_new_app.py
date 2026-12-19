"""Tests for new_app.py. Run: python3 -m unittest _tools/test_new_app.py  (uses a temp copy, never the real site)."""
import json
import os
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import new_app  # noqa: E402

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NewAppTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        for item in ("_template", "assets", "sitemap.xml"):
            src = os.path.join(REPO, item)
            dst = os.path.join(self.tmp, item)
            shutil.copytree(src, dst) if os.path.isdir(src) else shutil.copy(src, dst)
        self.apps_js = os.path.join(self.tmp, "assets", "apps.js")
        self.read = lambda p: open(p, encoding="utf-8").read()

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_creates_everything_and_keeps_json_valid(self):
        before = new_app.parse_forge(self.read(self.apps_js))
        new_app.add_app(self.tmp, "demo-app", 'Demo "App" <b>', "A demo & more.")
        after = new_app.parse_forge(self.read(self.apps_js))
        self.assertEqual(len(after["apps"]), len(before["apps"]) + 1)
        self.assertEqual(after["apps"][0]["slug"], "demo-app")
        self.assertEqual(after["apps"][0]["name"], 'Demo "App" <b>')
        self.assertEqual(after["faq"], before["faq"])  # untouched
        for page in ("", "privacy", "terms", "delete-account"):
            self.assertTrue(os.path.exists(os.path.join(self.tmp, "demo-app", page, "index.html")))
        page = self.read(os.path.join(self.tmp, "demo-app", "index.html"))
        self.assertNotIn("{{", page)
        self.assertNotIn("<b>", page.split("<title>")[1].split("</title>")[0])  # escaped
        sm = self.read(os.path.join(self.tmp, "sitemap.xml"))
        for p in ("", "privacy/", "terms/", "delete-account/"):
            self.assertEqual(sm.count(f"<loc>https://forgeapps.in/demo-app/{p}</loc>"), 1)

    def test_duplicate_slug_in_data_and_folder(self):
        new_app.add_app(self.tmp, "demo-app", "Demo", "One.")
        with self.assertRaises(new_app.UserError):
            new_app.add_app(self.tmp, "demo-app", "Demo", "One.")
        os.makedirs(os.path.join(self.tmp, "orphan"))
        with self.assertRaises(new_app.UserError):
            new_app.add_app(self.tmp, "orphan", "Orphan", "One.")
        data = new_app.parse_forge(self.read(self.apps_js))
        self.assertEqual([a["slug"] for a in data["apps"]].count("demo-app"), 1)

    def test_existing_slug_in_apps_js_without_folder(self):
        slug = new_app.parse_forge(self.read(self.apps_js))["apps"][0]["slug"]
        with self.assertRaises(new_app.UserError):
            new_app.add_app(self.tmp, slug, "X", "Y")
        self.assertFalse(os.path.exists(os.path.join(self.tmp, slug)))

    def test_invalid_and_reserved_slugs(self):
        for bad in ("Bad Slug", "-x", "x-", "a--b", "../evil", "assets", "admin", "_tools", ""):
            with self.assertRaises(new_app.UserError, msg=bad):
                new_app.add_app(self.tmp, bad, "N", "T")

    def test_failure_rolls_back(self):
        with open(self.apps_js, "a", encoding="utf-8") as fh:
            fh.write("\n")
        original = self.read(self.apps_js)
        real = new_app.add_sitemap_urls
        new_app.add_sitemap_urls = lambda xml, slug: (_ for _ in ()).throw(RuntimeError("boom"))
        try:
            with self.assertRaises(RuntimeError):  # raised before any write: nothing to roll back
                new_app.add_app(self.tmp, "rb", "R", "B")
        finally:
            new_app.add_sitemap_urls = real
        self.assertEqual(self.read(self.apps_js), original)
        self.assertFalse(os.path.exists(os.path.join(self.tmp, "rb")))

    def test_write_failure_rolls_back(self):
        original = self.read(self.apps_js)
        real = new_app.write_text
        calls = {"n": 0}

        def flaky(path, text):
            if path.endswith("sitemap.xml") and not calls["n"]:
                calls["n"] += 1  # fail the first sitemap write only; the rollback write must succeed
                raise OSError("disk full")
            return real(path, text)
        new_app.write_text = flaky
        try:
            with self.assertRaises(new_app.UserError):
                new_app.add_app(self.tmp, "rb2", "R", "B")
        finally:
            new_app.write_text = real
        self.assertEqual(self.read(self.apps_js), original)
        self.assertFalse(os.path.exists(os.path.join(self.tmp, "rb2")))

    def test_non_json_apps_js_is_reported(self):
        with open(self.apps_js, "w", encoding="utf-8") as fh:
            fh.write("window.FORGE = { apps: [ ] };")
        with self.assertRaises(new_app.UserError):
            new_app.add_app(self.tmp, "x1", "X", "Y")
        self.assertFalse(os.path.exists(os.path.join(self.tmp, "x1")))

    def test_empty_apps_list(self):
        with open(self.apps_js, "w", encoding="utf-8") as fh:
            fh.write('window.FORGE = {\n  "apps": []\n};\n')
        new_app.add_app(self.tmp, "first", "First", "Only one.")
        data = json.loads(self.read(self.apps_js).split("=", 1)[1].rstrip().rstrip(";"))
        self.assertEqual([a["slug"] for a in data["apps"]], ["first"])


if __name__ == "__main__":
    unittest.main()
