"""Structural comparison of expired bus archives; no network or operator feed required."""
import io
from pathlib import Path
import tempfile
import unittest
import zipfile
from unittest.mock import patch
import hashlib

from scripts.compare_bus_occurrences import alignment, compare, geometry_visitor, patterns, shared_blocks


def fixture():
    payload = io.BytesIO()
    with zipfile.ZipFile(payload, 'w') as z:
        z.writestr('routes.txt', 'route_id,agency_id\nDDD_01,DDD\nDDD_015A,DDD\n')
        z.writestr('stops.txt', 'stop_id,stop_name\na,A\nb,B\nc,A\n')
        z.writestr('shapes.txt', 'shape_id\nx\nx\ny\n')
        z.writestr('calendar.txt', 'end_date\n20231231\n')
        z.writestr('trips.txt', 'trip_id,route_id,shape_id,direction_id\nempty,DDD_01,x,1\nt1,DDD_01,x,0\nt2,DDD_01,x,0\nt3,DDD_01,x,0\nt4,DDD_01,y,1\nt5,DDD_015A,y,1\n')
        z.writestr('stop_times.txt', 'trip_id,stop_sequence,stop_id\nt1,2,b\nt1,1,a\nt1,3,c\nt1,4,a\nt2,1,a\nt2,2,b\nt2,3,c\nt2,4,a\nt3,1,a\nt3,2,c\nt4,7,b\nt4,7,a\nt5,1,b\nt5,2,a\nmissing_trip,1,b\n')
    return payload.getvalue()


class BusOccurrenceTests(unittest.TestCase):
    def test_visits_every_trip_and_alternative_even_if_first_is_empty(self):
        with zipfile.ZipFile(io.BytesIO(fixture())) as z:
            groups, stats = patterns(z, 'ddd')
        self.assertEqual(stats['trips'], 6)
        self.assertEqual(len(stats['variants']), 4)
        self.assertEqual(stats['validOrderGroups'], 3)
        self.assertEqual(stats['tripsWithoutCalls'][0]['trips'], 1)
        self.assertEqual(stats['orphanCalls'], 1)
        self.assertEqual(stats['lastCalendarEnd'], '20231231')
        self.assertEqual(set(groups), {'1', '15A'})
        first, names = next((g, n) for g, n in groups['1'] if g['trips'] == 2)
        self.assertEqual((names, first['distinctStopIds'], first['distinctLabels']), (['A','B','A','A'], 3, 2))
        tied, names = next((g, n) for g, n in groups['1'] if g['issues'])
        self.assertEqual((names, tied['rankTies']), (['B','A'], [7]))

    def test_archive_only_routes_and_tata_remain_separate(self):
        rows = [{'network': n, 'code': '1', 'evidence': [{'kind': 'owner-sequence', 'source': 'fixture', 'side': 'outbound', 'labels': ['B','A']}]} for n in ('ddd','tata')]
        with tempfile.TemporaryDirectory() as directory:
            z = Path(directory, 'tiny.zip')
            z.write_bytes(fixture())
            with self.assertRaisesRegex(ValueError, 'fingerprint'):
                compare({'lines': rows}, {'ddd': z})
            with patch.dict('scripts.compare_bus_occurrences.DIGEST', {'ddd': hashlib.sha256(z.read_bytes()).hexdigest()}):
                r = compare({'lines': rows}, {'ddd': z})
        self.assertEqual(r['archives']['ddd']['archiveOnlyCodes'], ['15A'])
        comparisons = r['lines'][0]['sequences'][0]['comparisons']
        tied = next(c for c in comparisons if c['issues'])
        self.assertIs(tied['sameLabelsInFileOrder'], True)
        self.assertNotIn('exactOrder', tied)
        self.assertEqual(r['lines'][1]['sequences'][0]['comparisons'], [])

    def test_alignment_keeps_suffixes_order_and_repetitions(self):
        self.assertTrue(alignment(['Nié (Départ)','A','A'], ['nie','A','A'])['exactOrder'])
        for a in (['A','Nié','A'], ['Nié','A'], ['Nié','A 2','A']):
            self.assertFalse(alignment(['Nié','A','A'], a)['exactOrder'])

    def test_unmatched_ranks_and_shape_checks_are_directional_not_a_geocoder(self):
        diff = alignment(['A', 'A', 'C', 'D'], ['A', 'Q', 'C', 'D'])
        self.assertEqual(diff['unmatchedSourceRanks'], [2])
        self.assertEqual(diff['unmatchedArchiveRanks'], [2])
        payload = io.BytesIO()
        with zipfile.ZipFile(payload, 'w') as z:
            z.writestr('stops.txt', 'stop_id,stop_lon,stop_lat\na,-17.4,14.7\nb,-17.401,14.7\nc,-17.402,14.7\nd,-17.4,14.71\ne,-17.4,nan\n')
            z.writestr('shapes.txt', 'shape_id,shape_pt_sequence,shape_pt_lon,shape_pt_lat\nx,2,-17.402,14.7\nx,1,-17.4,14.7\ny,1,-17.4,14.7\ny,1,-17.402,14.7\n')
        with zipfile.ZipFile(io.BytesIO(payload.getvalue())) as z:
            visit = geometry_visitor(z)

        def check(seq, shape='x', issues=()):
            meta = {'shapeId': shape, 'issues': issues}
            visit(meta, seq)
            return meta['historicalShape20m']

        self.assertTrue(check('abc')['fit'])
        self.assertFalse(check('abc')['callPolyline'])
        self.assertTrue(check('ac')['callPolyline'])
        self.assertFalse(check('cba')['fit'])
        self.assertFalse(check('abc', issues=['DUPLICATE_RANK'])['fit'])
        self.assertEqual(check('abbc')['noProgress'], [3])
        self.assertEqual(check('adec')['outside'], [2])
        self.assertEqual(check('adec')['missing'], [3])
        self.assertTrue(check('abc', shape='y')['invalidShape'])

    def test_shared_block_is_directional_exact_and_keeps_all_ranks_and_anomalies(self):
        def variant(shape, ids, tied=False):
            return ({'shapeId': shape, 'issues': ['DUPLICATE_RANK'] if tied else [], 'directionId': '1',
                     'rankTies': [4] if tied else [], 'code': '12', 'sequenceHash': 'fixture'}, tuple(ids))
        seq = [variant('seed', 'abc'), variant('other', 'abdab'), variant('opposite', 'cba'), variant('tied', 'aabc', True)]
        seed = [('area', 'seed', 1, 2)]
        row, = shared_blocks(seq, seed)
        self.assertEqual([(m['shapeId'], m['first'], m['last']) for m in row['matches']],
                         [('seed', 1, 2), ('other', 1, 2), ('other', 4, 5), ('tied', 2, 3)])
        self.assertEqual(row['matches'][-1]['issues'], ['DUPLICATE_RANK'])
        for invalid in [seq[1:], [*seq, variant('seed', 'acb')], [variant('seed', 'ab', True)]]:
            self.assertEqual(shared_blocks(invalid, seed)[0]['status'], 'SEED_MISSING_OR_AMBIGUOUS')
