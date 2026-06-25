import json
from pathlib import Path

for f in ['weekly_2026-06-16.json', 'weekly_2026-06-17.json', 'weekly_2026-06-18.json', 'weekly_2026-06-19.json']:
    p = Path('app/ml/snapshots') / f
    if p.exists():
        with open(p) as fh:
            d = json.load(fh)
        print(f, '-> date field:', repr(d.get('date')))
    else:
        print(f, '-> FILE DOES NOT EXIST')