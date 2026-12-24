import copy
import io
import json
import tempfile
import unittest
from pathlib import Path
from contextlib import redirect_stdout
from scripts import editions as archive

def saved():
    status=json.loads((archive.DATA/'status.json').read_bytes())
    last=status['editions'][-1]
    return json.loads((archive.DATA/last['file']).read_bytes())

class ArchiveTests(unittest.TestCase):
    def test_fingerprints(self):
        status=json.loads((archive.DATA/'status.json').read_bytes())
        self.assertEqual(status['sha256'],status['editions'][-1]['sha256'])
        for entry in status['editions']:
            data=(archive.DATA/entry['file']).read_bytes()
            self.assertEqual(archive.hashof(data),entry['sha256'])
            self.assertEqual(json.loads(data)['asof'],entry['asof'])

    def test_revision_and_shortcuts(self):
        payload=saved()
        keys=payload['shortcuts']
        with tempfile.TemporaryDirectory() as td, redirect_stdout(io.StringIO()):
            folder=Path(td)
            archive.publish(payload,{},keys,folder)
            archive.publish(payload,{},keys,folder)
            new=next(r for r in payload['regions'] if r not in keys)
            archive.publish(payload,{},keys+[new],folder)
            index=folder/'status.json'
            entries=json.loads(index.read_bytes())['editions']
            self.assertEqual(len(entries),2)
            self.assertEqual(json.loads((folder/entries[0]['file']).read_bytes()),payload)
            before=index.read_bytes()
            with self.assertRaises(ValueError):
                archive.publish(dict(payload,asof='1990-01-01'),{},keys,folder)
            with self.assertRaises(ValueError):
                archive.publish(dict(payload,regions=payload['regions'][:-1]),{},keys,folder)
            with self.assertRaises(ValueError):
                archive.publish(payload,{},['bad region'],folder)
            self.assertEqual(index.read_bytes(),before)

from scripts.refresh import parse, number

class SourceTests(unittest.TestCase):
    def test_matched_rates(self):
        d=saved()
        for year in d['matched']:
            period=d['periods'][year]
            for axis in ('ages','regions'):
                group=period[axis]
                for name in group['members']:
                    self.assertLessEqual(group['used'][name],group['members'][name])
                self.assertEqual(set(group['members']),set(group['used']))
                for field in ('members','used'):
                    self.assertEqual(sum(group[field].values()),2*group[field]['Canada'])
            self.assertEqual(period['ages']['used']['Canada'],period['regions']['used']['Canada'])
    def test_count_validation(self):
        self.assertEqual(number('10,050'),10050)
        for x in ['2,,000','−3','<10','N/A','']:
            with self.assertRaises(ValueError):number(x)
        with self.assertRaises(ValueError):parse(b'<main>No edition</main>')
