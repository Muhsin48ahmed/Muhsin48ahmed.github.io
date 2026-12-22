"""Run with the capstone virtualenv and the path to a trusted local checkout.
Only synthetic trips are scored. No ride records are read or exported."""
import ast
import json
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import joblib
import numpy as np
import pandas as pd

root = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(root))
from src.config import ColumnMap, ModelingConfig
from src.data import preprocess_trips_df, add_weather_interaction_features

# Reuse the app's exact inference function and place coordinates without starting Streamlit.
app = root / 'app/app.py'
nodes = ast.parse(app.read_text()).body
places = next(ast.literal_eval(n.value) for n in nodes if isinstance(n, ast.AnnAssign) and n.target.id == 'NAIROBI_PLACES')
fn = next(n for n in nodes if isinstance(n, ast.FunctionDef) and n.name == 'build_inference_row')
exec(compile(ast.Module([fn], type_ignores=[]), str(app), 'exec'))
folder = root / 'outputs/models'
schema = json.loads((folder / 'feature_schema.json').read_text())
clf = joblib.load(folder / 'clf_best.joblib')
results = {}
for zone, name in [('cbd','CBD (Kencom / Kenyatta Ave)'),('inner','Westlands (Sarit Centre)'),('outer','Karen (The Hub)')]:
    rows = []
    for rain in [0,1]:
        for hour in range(24):
            lat,lon = places[name]
            dest = places['JKIA Airport']
            rows.append(build_inference_row(dt_local=datetime(2024,6,19,hour,tzinfo=ZoneInfo('Africa/Nairobi')),
                p_lat=lat,p_lon=lon,d_lat=dest[0],d_lon=dest[1],rain_flag=rain,service_type_id='',feature_schema=schema))
    scores = clf.predict_proba(pd.concat(rows,ignore_index=True))[:,1]
    assert np.isfinite(scores).all() and ((scores>=0)&(scores<=1)).all()
    results[zone] = [round(float(x),5) for x in scores]
    print(zone, scores.min(),scores.max(),scores[0],scores[47])
Path('src/world/rideScores.json').write_text(json.dumps(results,indent=2)+'\n')
