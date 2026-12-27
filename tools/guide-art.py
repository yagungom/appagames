#!/usr/bin/env python3
"""게임 고르면 나오는 '이렇게 놀아요' 그림 묶음 만들기: python3 tools/guide-art.py <게임 저장소들이 있는 폴더>
 각 게임 저장소의 그림을 작게 줄여 guide/<id>.webp 한 장으로 모아요 (위: 배경 800x500, 아래: 240x240 칸에 그림들).
 칸 순서는 js/guide-scenes.js 의 ART 와 같아야 해요. 게임 그림이 바뀌면 다시 돌려요."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '..')
BW, BH, C = 800, 500, 240


def cell(path, i, cols=3, rows=2):
    """그림판(3x2)에서 i번째 칸"""
    return (path, i, cols, rows)


ART = {
    'wareureu': ('wareureu/assets/bg/farm.webp', [f'wareureu/assets/items/farm/{i}.webp' for i in (0, 1, 2, 3)]),
    'tongtong': (None, []),
    'ppeong': (None, []),
    'ttak': (None, [cell('ttak/assets/players/pitcher-kid.webp', 0), 'ttak/assets/props/mitt.webp']),
    'kkomjjak': ('kkomjjak/assets/bg/field.webp', [cell('kkomjjak/assets/sullae/doctor-owl.webp', i) for i in (3, 4, 5)]),
    'pongpong': ('pongpong/assets/bg/park.webp', [cell('pongpong/assets/balloon/balloons.webp', i) for i in (0, 1, 2)] + [cell('pongpong/assets/balloon/shapes.webp', i) for i in (1, 3)] + [cell('pongpong/assets/fx/fx.webp', 0)]),
    'wajang': ('wajang/assets/bg/town.webp', [cell('wajang/assets/block/blocks-a.webp', i) for i in range(6)] + [cell('wajang/assets/block/parts.webp', i) for i in (1, 2)]),
    'ting': ('ting/assets/space/moon.webp', [cell('ting/assets/meteor/meteors.webp', i) for i in (0, 1, 2)] + [cell('ting/assets/meteor/bigs.webp', 0), cell('ting/assets/fx/fx.webp', 0), cell('ting/assets/ship/ship.webp', 0), cell('ting/assets/friends/friends.webp', 0)]),
    'pudeok': ('pudeok/assets/sky/meadow.webp', [cell('pudeok/assets/bird/bird.webp', i) for i in (0, 1, 2)] + [cell('pudeok/assets/items/items.webp', i) for i in (0, 3, 4, 5)]),
    'kkakkung': ('kkakkung/assets/art/bg-spring.webp', [cell('kkakkung/assets/art/bushes.webp', 1), cell('kkakkung/assets/art/bushes.webp', 3), 'kkakkung/assets/photos/cat.webp', 'kkakkung/assets/photos/chick.webp'] + [cell('kkakkung/assets/art/leaves.webp', i) for i in (0, 1, 2)] + [cell('kkakkung/assets/art/bubbles.webp', 0)]),
    'ganada': ('ganada/assets/bg/meadow.webp', [cell('ganada/assets/pics/pics-01.webp', i) for i in (0, 4)]),
    'kokkok': ('kokkok/assets/bg/classroom.webp', [cell('kokkok/assets/parrot/kokko.webp', i) for i in (0, 1, 2)]),
    'ppodeuk': ('ppodeuk/assets/art/bath.webp', [cell('ppodeuk/assets/art/animals-1.webp', i) for i in (2, 5)] + ['ppodeuk/assets/art/mitt.webp', 'ppodeuk/assets/art/bucket.webp']),
    'tiktak': ('tiktak/assets/bg/village.webp', [cell('tiktak/assets/friends/friends-1.webp', i) for i in (1, 2, 3)]),
    'allok': (None, ['allok/assets/pages/apple.png', 'allok/assets/pages/trex.png']),
    'ppippo': ('ppippo/assets/bg/school.webp', [cell('ppippo/assets/sprites/cars.webp', i) for i in (0, 4)] + [cell('ppippo/assets/sprites/trucks.webp', 1)] + [cell('ppippo/assets/sprites/props.webp', i) for i in (0, 1, 2, 3)]),
    'bungeo': ('bungeo/assets/bg/noon.webp', [cell('bungeo/assets/bread/bread.webp', i) for i in (0, 4)] + [cell('bungeo/assets/fill/fill.webp', i) for i in (0, 5)] + [cell('bungeo/assets/people/people1.webp', i) for i in (1, 2)]),
}


ALLOK = (
    [((300, 700), (255, 77, 77)), ((760, 170), (92, 200, 80)), ((505, 690), (255, 160, 170)), ((478, 240), (150, 95, 50))],
    [((500, 600), (108, 205, 92)), ((700, 200), (108, 205, 92)), ((330, 860), (108, 205, 92)), ((560, 860), (108, 205, 92)), ((597, 563), (108, 205, 92)), ((760, 567), (108, 205, 92)), ((170, 640), (108, 205, 92)), ((250, 515), (255, 180, 60)), ((329, 446), (255, 180, 60)), ((439, 351), (255, 180, 60))],
)


def unwhite(im):
    """투명 칸이 없는 그림판은 바깥 흰 바탕만 지움 (그림 안의 흰색은 그대로)"""
    if im.getchannel('A').getextrema()[0] < 255:
        return im
    rgb = im.convert('RGB')
    for p in ((0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)):
        ImageDraw.floodfill(rgb, p, (255, 0, 255), thresh=24)
    a = rgb.split()
    mask = Image.new('L', im.size, 255)
    px, mk = rgb.load(), mask.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] == (255, 0, 255):
                mk[x, y] = 0
    im.putalpha(mask)
    return im


def load(item, gid):
    if isinstance(item, str):
        im = Image.open(SRC / item).convert('RGBA')
        if gid == 'allok' or 'photos' in item:
            return im.resize((C, C), Image.LANCZOS)
        return im
    path, i, cols, rows = item
    s = Image.open(SRC / path).convert('RGBA')
    w, h = s.width // cols, s.height // rows
    return unwhite(s.crop((i % cols * w, i // cols * h, i % cols * w + w, i // cols * h + h)))


only = sys.argv[2:]
for gid, (bg, items) in ART.items():
    if only and gid not in only:
        continue
    out = ROOT / 'guide' / f'{gid}.webp'
    if not bg and not items:
        continue
    top = BH if bg else 0
    n = len(items)
    sheet = Image.new('RGBA', (max(BW if bg else 0, 0) or C * n, top + C * -(-n // 3) if bg else C), (0, 0, 0, 0))
    if bg:
        im = Image.open(SRC / bg).convert('RGB')
        k = max(BW / im.width, BH / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        sheet.paste(im.crop((0, im.height - BH, BW, im.height)) if im.width == BW else im.crop(((im.width - BW) // 2, 0, (im.width - BW) // 2 + BW, BH)), (0, 0))
    for i, it in enumerate(items):
        im = load(it, gid)
        box = im.getbbox()
        # 표정·자세가 바뀌는 그림(술래·앵무새·새)은 칸 안 자리를 그대로 둬야 안 튐
        keep = isinstance(it, tuple) and any(k in it[0] for k in ('sullae', 'parrot', 'bird'))
        if box and not keep:
            im = im.crop(box)
        im.thumbnail((C - 8, C - 8), Image.LANCZOS) if im.size != (C, C) else None
        x, y = (i % 3 * C, top + i // 3 * C) if bg else (i * C, 0)
        sheet.paste(im, (x + (C - im.width) // 2, y + (C - im.height) // 2), im)
    if gid == 'allok':  # 다 칠한 모습 두 칸 더: 선 그림의 칸에 색을 부음
        done = Image.new('RGBA', (C * 4, C)); done.paste(sheet, (0, 0))
        for i, fills in enumerate(ALLOK):
            im = Image.open(SRC / items[i]).convert('RGB')
            for (px, py), color in fills:
                ImageDraw.floodfill(im, (px, py), color, thresh=90)
            done.paste(im.resize((C, C), Image.LANCZOS), ((2 + i) * C, 0))
        sheet = done
    out.parent.mkdir(exist_ok=True)
    sheet.save(out, quality=82, method=6)
    print(gid, sheet.size, f'{out.stat().st_size // 1024}KB')
