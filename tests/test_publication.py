from fnmatch import fnmatch
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
# Entradas da raiz que fazem parte do site publicado ("es" e "fr" são as versões previstas).
SITE_ENTRIES = {
    "pt", "en", "es", "fr", "assets",
    "index.html", "404.html", "CNAME", "robots.txt", "sitemap.xml",
}
HINT = (
    "Entrada nova na raiz: se fizer parte do site, juntar a SITE_ENTRIES; "
    "se for interna, juntar à lista exclude de _config.yml."
)


def excluded_entries():
    lines = (ROOT / "_config.yml").read_text(encoding="utf-8").splitlines()
    entries = []
    for line in lines[lines.index("exclude:") + 1:]:
        if not line.startswith("  - "):
            break
        entries.append(line[4:].strip().strip('"'))
    return entries


class PublicationTests(unittest.TestCase):
    def test_every_internal_root_entry_is_excluded_from_the_published_site(self):
        excluded = excluded_entries()
        for entry in sorted(ROOT.iterdir()):
            name = entry.name
            # O Jekyll já ignora o que começa por ponto ou por sublinhado.
            if name in SITE_ENTRIES or name[0] in "._":
                continue
            with self.subTest(entry=name):
                if entry.is_dir():
                    self.assertIn(f"{name}/", excluded, HINT)
                else:
                    self.assertTrue(any(fnmatch(name, pattern) for pattern in excluded), HINT)

    def test_site_entries_are_never_excluded(self):
        excluded = excluded_entries()
        for name in sorted(SITE_ENTRIES):
            with self.subTest(entry=name):
                self.assertNotIn(f"{name}/", excluded)
                self.assertFalse(any(fnmatch(name, pattern) for pattern in excluded))

    def test_jekyll_stays_enabled_so_the_exclusion_list_applies(self):
        self.assertFalse((ROOT / ".nojekyll").exists())


if __name__ == "__main__":
    unittest.main()
