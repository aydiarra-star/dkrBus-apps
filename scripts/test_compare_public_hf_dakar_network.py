import unittest

from scripts.compare_public_hf_dakar_network import (
    classify_termini,
    normalize,
    parse_line_code,
)


class PublicNetworkCrosswalkTests(unittest.TestCase):
    def test_normalize_removes_accents_and_punctuation(self):
        self.assertEqual(normalize("Boulevard du Président-Habib Bourguiba"), "boulevard du president habib bourguiba")

    def test_parse_line_code(self):
        self.assertEqual(parse_line_code("Ligne 16A"), "16A")
        self.assertEqual(parse_line_code("Ligne 502B"), "502B")

    def test_direct_terminus_match(self):
        self.assertEqual(classify_termini("Petersen", "Ouakam", [("Petersen", "Ouakam")]), "direct")

    def test_reversed_terminus_match(self):
        self.assertEqual(classify_termini("Petersen", "Ouakam", [("Ouakam", "Petersen")]), "reversed")

    def test_code_only_when_termini_do_not_match(self):
        self.assertEqual(classify_termini("Petersen", "Ouakam", [("Petersen", "Rufisque")]), "code_only")

    def test_no_candidate(self):
        self.assertEqual(classify_termini("Petersen", "Ouakam", []), "no_code_match")


if __name__ == "__main__":
    unittest.main()
