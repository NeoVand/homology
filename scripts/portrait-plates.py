#!/usr/bin/env python3
"""Draws two or three people as one plate, so that they match, and cuts it into portraits.
People who share a history box belong on one plate; the others go in any pairs.

    python3 scripts/portrait-plates.py sheet bott,hirzebruch,atiyah        # 1. the reference
    IMAGE_MODEL=... python3 scripts/portrait-plates.py draw bott,hirzebruch,atiyah ["a note"]
    python3 scripts/portrait-plates.py cut bott,hirzebruch,atiyah          # 3. after looking at it

1. `sheet` lays the present drawings from static/portraits side by side on black, with heads of the same
   height and level crowns (from the numbers in src/lib/content/portraits.ts).
2. `draw` has an image model engrave that sheet anew as a single plate: same faces, same places, one hand,
   one light, complete shoulders. The key is read from OPENAI_API_KEY, if the network does not add it.
   A note says what is special ("ancient marble busts, blank eyes"). Look at the plate beside the sheet:
   every face must still be that person's.
3. `cut` slices the plate into one square per person and saves them over static/portraits/<key>.webp.
   Their numbers in portraits.ts are then all [.100, .630, .500]; measure a head that came out smaller.

Work files go to .plates/ (not committed). Needs Pillow and curl.
"""
import base64, json, os, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
PORTRAITS = ROOT / 'static/portraits'
WORK = ROOT / '.plates'
CROWN, HEAD = 0.10, 0.53  # where every head is, in units of the plate's height
SIDE = {2: 768, 3: 640}  # height of a plate, and width of each person on it
SAVED = 640

PROMPT = """The input is a rough sheet with {n} separate gold line engravings of heads on black, drawn at different times. Re-engrave it as one finished plate by a single engraver.

Keep exactly: every face as it is - the same features, proportions, age, expression, direction of gaze, hair, beard and glasses - and every head at the same place and the same size as on the sheet: crown at 10% and chin at 63% of the plate's height. These are likenesses; do not beautify, rejuvenate, blend or exchange any features.

Make consistent across all {n} busts: fine curved hatching of the same line weight, the same warm pale gold ink, the same soft light with every face fully lit, the same amount of detail and contrast, and the same extent of the figure. Complete each bust with natural neck, collar and both shoulders in the clothes shown, down to mid-chest, where the lines thin out and dissolve into black well before the bottom edge. No cut-off edges, no straight borders, no sleeves cropped by a line. Show a hand only where one touches the face on the sheet.

The busts stay separate, side by side with black between them; they do not touch, overlap or interact. Pure black background, nothing else: no lettering, numbers, frame, ornament or scenery. {note}"""


def heads():
    src = (ROOT / 'src/lib/content/portraits.ts').read_text(encoding='utf8')
    return {k: tuple(map(float, v)) for k, *v in re.findall(r"'?([a-z-]+)'?: \[([\d.]+), ([\d.]+), ([\d.]+)\]", src)}


def sheet(keys, path):
    side, where = SIDE[len(keys)], heads()
    plate = Image.new('RGB', (side * len(keys), side))
    for i, k in enumerate(keys):
        crown, chin, middle = where[k]
        im = Image.open(PORTRAITS / f'{k}.webp').convert('RGB')
        s = HEAD * side / ((chin - crown) * im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        layer = Image.new('RGB', plate.size)
        layer.paste(im, (round(side * (i + 0.5) - middle * im.width), round(CROWN * side - crown * im.height)))
        plate = ImageChops.lighter(plate, layer)
    plate.save(path)


def draw(keys, source, path, note):
    side = SIDE[len(keys)]
    body = {
        'model': os.environ['IMAGE_MODEL'],
        'prompt': PROMPT.format(n={2: 'two', 3: 'three'}[len(keys)], note=note).strip(),
        'images': [{'image_url': 'data:image/png;base64,' + base64.b64encode(source.read_bytes()).decode()}],
        'size': f'{side * len(keys)}x{side}',
        'quality': 'high',
        'background': 'opaque',
        'output_format': 'png',
    }
    config = 'header = "Content-Type: application/json"\n'
    if key := os.environ.get('OPENAI_API_KEY'):
        config += f'header = "Authorization: Bearer {key}"\n'
    request = path.with_suffix('.json')
    request.write_text(json.dumps(body))
    cmd = ['curl', '-sS', '-m', '500', '-K', '-', '--data-binary', f'@{request}', 'https://api.openai.com/v1/images/edits']
    answer = json.loads(subprocess.run(cmd, input=config, capture_output=True, text=True, check=True).stdout)
    if 'data' not in answer:
        sys.exit(json.dumps(answer.get('error', answer), indent=2))
    path.write_bytes(base64.b64decode(answer['data'][0]['b64_json']))


def cut(keys, path):
    plate = Image.open(path).convert('RGB')
    side = plate.height
    for i in range(1, len(keys)):  # nobody may reach over a cut
        strip = plate.crop((side * i - 6, 0, side * i + 6, side))
        if max(hi for _, hi in strip.getextrema()) > 12:
            sys.exit(f'{keys[i - 1]} and {keys[i]} are not apart: draw the plate again')
    for i, k in enumerate(keys):
        one = plate.crop((side * i, 0, side * (i + 1), side)).resize((SAVED, SAVED), Image.LANCZOS)
        one.save(PORTRAITS / f'{k}.webp', quality=84, method=6)


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('sheet', 'draw', 'cut'):
        sys.exit(__doc__)
    step, keys = sys.argv[1], sys.argv[2].split(',')
    WORK.mkdir(exist_ok=True)
    ref, plate = WORK / f'{"_".join(keys)}.sheet.png', WORK / f'{"_".join(keys)}.plate.png'
    if step == 'sheet':
        sheet(keys, ref)
    elif step == 'draw':
        draw(keys, ref, plate, sys.argv[3] if len(sys.argv) > 3 else '')
    else:
        cut(keys, plate)
