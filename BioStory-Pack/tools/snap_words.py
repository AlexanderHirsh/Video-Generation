#!/usr/bin/env python3
"""Snap word boundaries to the energy-based silence map (ground truth for where speech stops/starts).
usage: snap_words.py words.json pauses.json audio.mp3   (rewrites words.json in place; keeps raw copy as words.raw.json)"""
import json, sys, subprocess, re, shutil
wf, pf, audio = sys.argv[1:4]
W = json.load(open(wf)); P = json.load(open(pf))
shutil.copy(wf, wf.replace('.json', '.raw.json'))
moved = 0
for p in P['pauses']:
    mid = (p['start'] + p['end']) / 2
    k = min(range(len(W) - 1), key=lambda k: abs((W[k]['end'] + W[k + 1]['start']) / 2 - mid))
    if abs(W[k]['end'] - p['start']) > 0.005: W[k]['end'] = p['start']; moved += 1
    if abs(W[k + 1]['start'] - p['end']) > 0.005: W[k + 1]['start'] = p['end']; moved += 1
# leading / trailing silence of the file
log = subprocess.run(['ffmpeg', '-i', audio, '-af', f"silencedetect=n={P['noise_db']}dB:d=0.05", '-f', 'null', '-'], capture_output=True, text=True).stderr
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]; starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
if starts and starts[0] == 0 and ends and ends[0] < W[0]['end']: W[0]['start'] = round(ends[0], 3); moved += 1
if starts and starts[-1] > W[-1]['start'] and starts[-1] < W[-1]['end']: W[-1]['end'] = round(starts[-1], 3); moved += 1
assert all(w['start'] < w['end'] for w in W) and all(W[i]['end'] <= W[i + 1]['start'] + 1e-6 for i in range(len(W) - 1))
json.dump(W, open(wf, 'w'), indent=0)
print(f'snapped {moved} boundaries; first word starts {W[0]["start"]}, last ends {W[-1]["end"]}')
