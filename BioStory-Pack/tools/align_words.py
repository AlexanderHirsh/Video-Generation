#!/usr/bin/env python3
"""Forced alignment of script_spoken.txt to the voiceover with pocketsphinx (bundled en-us model).
usage: align_words.py <audio> <script_spoken.txt> <words.json out> [spoken.json overrides]
Writes words.json as [{"i","word","start","end"}] (seconds). Display words keep punctuation."""
import json, re, subprocess, sys, os
from pocketsphinx import Decoder, get_model_path
audio, txt, out = sys.argv[1:4]
over = json.load(open(sys.argv[4])) if len(sys.argv) > 4 and os.path.exists(sys.argv[4]) else {}
display = open(txt).read().split()
def norm(w): return re.sub(r"[^a-z']", '', w.lower().replace('’', "'")).strip("'")
toks = [norm(w) for w in display]
dic = {l.split()[0] for l in open(os.path.join(get_model_path(), 'en-us', 'cmudict-en-us.dict'))}
oov = sorted({t for t in toks if t not in dic and t not in over})
if oov: sys.exit(f'OOV words, add phones to spoken.json: {oov}')
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', audio, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
d = Decoder(samprate=16000, loglevel='ERROR')
for w, ph in over.items(): d.add_word(w, ph, True)
d.set_align_text(' '.join(toks))
d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
segs = [s for s in d.seg() if s.word not in ('<s>', '</s>', '<sil>', '(NULL)') and not s.word.startswith('[')]
segs = [s for s in segs]
if len(segs) != len(toks): sys.exit(f'alignment word count {len(segs)} != script {len(toks)}')
res = []
for i, (s, w) in enumerate(zip(segs, display)):
    assert re.sub(r'\(\d+\)$', '', s.word) == toks[i], (i, s.word, toks[i])
    res.append({'i': i, 'word': w, 'start': round(s.start_frame / 100, 3), 'end': round((s.end_frame + 1) / 100, 3)})
json.dump(res, open(out, 'w'), indent=0)
print(f'aligned {len(res)} words; first {res[0]}; last {res[-1]}')
