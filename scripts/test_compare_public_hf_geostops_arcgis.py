import unittest

from scripts.compare_public_hf_geostops_arcgis import (
    build_report,
    haversine_m,
    match_stop,
    normalize_name,
    point_features,
)


class PublicGeostopCrosswalkTests(unittest.TestCase):
    def setUp(self):
        self.ddd = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": {"type": "Point", "coordinates": [-17.4464755, 14.6780162]},
                    "properties": {"Nom_Arret": "Arret UCAD", "Nom_Ligne": "Ligne 18", "OBJECTID": 1},
                },
                {
                    "type": "Feature",
                    "geometry": {"type": "Point", "coordinates": [-17.4464755, 14.6780162]},
                    "properties": {"Nom_Arret": "Arret UCAD", "Nom_Ligne": "Ligne 23", "OBJECTID": 2},
                },
                {
                    "type": "Feature",
                    "geometry": {"type": "Point", "coordinates": [-17.4500, 14.6800]},
                    "properties": {"Nom_Arret": "Terminus Test", "Nom_Ligne": "Ligne 2", "OBJECTID": 3},
                },
            ],
        }

    def test_normalizes_accents_and_generic_stop_prefixes(self):
        self.assertEqual(normalize_name("Arrêt Marché Tilène"), "marche tilene")
        self.assertEqual(normalize_name("Terminus UCAD"), "ucad")

    def test_haversine_zero_for_same_point(self):
        self.assertAlmostEqual(haversine_m(14.678, -17.446, 14.678, -17.446), 0.0)

    def test_duplicate_route_features_at_one_physical_stop_are_one_cluster(self):
        row = {"arret": "UCAD", "lat": "14.6780162", "lon": "-17.4464755", "confiance": "bonne"}
        result = match_stop(row, point_features(self.ddd))
        self.assertEqual(result["matchStatus"], "high_confidence_physical_stop_candidate")
        self.assertEqual(set(result["candidateRoutes"]), {"Ligne 18", "Ligne 23"})

    def test_low_confidence_coordinate_is_never_promoted(self):
        row = {"arret": "UCAD", "lat": "14.6780162", "lon": "-17.4464755", "confiance": "estimée"}
        result = match_stop(row, point_features(self.ddd))
        self.assertEqual(result["matchStatus"], "not_eligible_low_or_missing_coordinate_confidence")
        self.assertEqual(result["candidates"], [])

    def test_far_candidate_is_not_matched(self):
        row = {"arret": "UCAD", "lat": "15.0", "lon": "-17.0", "confiance": "bonne"}
        result = match_stop(row, point_features(self.ddd))
        self.assertEqual(result["matchStatus"], "no_ddd_arcgis_stop_within_100m")

    def test_report_keeps_candidates_out_of_production(self):
        rows, summary = build_report(
            [{"arret": "UCAD", "lat": "14.6780162", "lon": "-17.4464755", "confiance": "bonne"}],
            self.ddd,
        )
        self.assertEqual(summary["highConfidencePhysicalStopCandidates"], 1)
        self.assertIn("No line assignment", summary["policy"])
        self.assertEqual(len(rows), 1)


if __name__ == "__main__":
    unittest.main()
