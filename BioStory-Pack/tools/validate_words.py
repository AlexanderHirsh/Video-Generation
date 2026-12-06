#!/usr/bin/env python3
"""Validate words.json against pauses.json (silence map). usage: validate_words.py words.json pauses.json [report.json]
For every pause: the boundary word_end(k)/word_start(k+1) closest to it; drift = |end-pause.start| and |start-pause.end|.
Every sentence end (. ? !) must be followed by a detected pause; reports those that are not."""
import json, sys
W = json.load(open(sys.argv[1])); P = json.load(open(sys.argv[2]))['pauses']
rows = []
for p in P:
    mid = (p['start'] + p['end']) / 2
    k = min(range(len(W) - 1), key=lambda k: abs((W[k]['end'] + W[k + 1]['start']) / 2 - mid))
    rows.append({'pause': [p['start'], p['end']], 'after_word': k, 'w_end': W[k]['word'], 'w_next': W[k + 1]['word'],
                 'drift_end': round(abs(W[k]['end'] - p['start']), 3), 'drift_start': round(abs(W[k + 1]['start'] - p['end']), 3),
                 'sentence_end': W[k]['word'][-1] in '.?!'})
sent_ends = [w['i'] for w in W[:-1] if w['word'][-1] in '.?!']
matched = {r['after_word'] for r in rows}
unmatched_sent = [i for i in sent_ends if i not in matched]
dup = len(matched) != len(rows)
mx = max(max(r['drift_end'], r['drift_start']) for r in rows)
mono = all(W[i]['start'] < W[i]['end'] <= W[i + 1]['start'] + 1e-6 for i in range(len(W) - 1))
summ = {'words': len(W), 'pauses': len(P), 'max_drift_s': mx,
        'mean_drift_s': round(sum(r['drift_end'] + r['drift_start'] for r in rows) / (2 * len(rows)), 3),
        'pauses_over_0.25s_drift': [r for r in rows if max(r['drift_end'], r['drift_start']) > 0.25],
        'pauses_at_sentence_end': sum(r['sentence_end'] for r in rows), 'sentence_ends': len(sent_ends),
        'sentence_ends_without_pause': [(i, W[i]['word'], W[i]['end']) for i in unmatched_sent],
        'two_pauses_on_one_boundary': dup, 'monotonic': mono}
print(json.dumps({k: v for k, v in summ.items()}, indent=1))
for r in rows: print(f"{r['pause'][0]:7.2f}-{r['pause'][1]:6.2f}  after #{r['after_word']:3d} {r['w_end']:>14s} | {r['w_next']:<12s} drift end {r['drift_end']:.3f} start {r['drift_start']:.3f}")
if len(sys.argv) > 3: json.dump({'summary': summ, 'pauses': rows}, open(sys.argv[3], 'w'), indent=1)
