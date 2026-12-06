#!/usr/bin/env python3
"""Contact sheet from a video or a PNG folder: one tile every `every_s` seconds, `width` px per tile, timecode under each.
usage: contact_sheet.py <video.mp4|png_dir> <out.png> [every_s=0.5] [width=180] [cols=8] [fps=30]"""
import sys, os, subprocess, tempfile, glob
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]; every = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
TW = int(sys.argv[4]) if len(sys.argv) > 4 else 180; COLS = int(sys.argv[5]) if len(sys.argv) > 5 else 8; FPS = float(sys.argv[6]) if len(sys.argv) > 6 else 30
if os.path.isdir(src):
    files = sorted(glob.glob(os.path.join(src, '*.png'))); step = max(1, round(every * FPS)); picks = [(i / FPS, files[i]) for i in range(0, len(files), step)]
else:
    tmp = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps=1/{every}', os.path.join(tmp, '%05d.png')], check=True)
    picks = [(i * every, f) for i, f in enumerate(sorted(glob.glob(os.path.join(tmp, '*.png'))))]
ims = [Image.open(f).convert('RGB') for _, f in picks]; TH = round(TW * ims[0].height / ims[0].width); LH = 16
rows = (len(ims) + COLS - 1) // COLS; sheet = Image.new('RGB', (COLS * TW, rows * (TH + LH)), (30, 30, 34)); d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
except Exception: font = None
for k, ((t, _), im) in enumerate(zip(picks, ims)):
    x, y = (k % COLS) * TW, (k // COLS) * (TH + LH); sheet.paste(im.resize((TW, TH), Image.LANCZOS), (x, y))
    d.text((x + 4, y + TH + 2), f'{int(t // 60):02d}:{t % 60:05.2f}', fill=(230, 230, 230), font=font)
sheet.save(out); print(out, len(ims), 'tiles')
