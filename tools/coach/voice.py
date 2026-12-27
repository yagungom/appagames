#!/usr/bin/env python3
"""따라 하기 말(js/learn.js 의 say)을 읽는 목소리 만들기 → 각 게임 assets/voice/coach/<단계 이름>.mp3

MeloTTS 한국어(MIT). 이 저장소와 나란히 놓인 게임 폴더의 js/learn.js 에서 id 와 say 를 짝지어 읽는다.
  python3 tools/coach/voice.py              (없는 것만 만들기)
  python3 tools/coach/voice.py ttak ppeong  (말을 고친 게임만 다시)
  python3 tools/coach/voice.py --list       (읽을 말만 보기)
필요한 것은 tools/guide-voice.py 와 같다. 사람이 녹음한 파일로 바꾸려면 같은 이름으로 덮어쓰면 된다."""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOP = HERE.parent.parent.parent
GAMES = re.findall(r"'(\w+)'", re.search(r'GAMES = \[(.*?)\]', (HERE / 'sync.mjs').read_text()).group(1))
COMMON = dict(re.findall(r"(\w+): '([^']+)'", re.search(r'const LINES = \{(.*?)\};', (HERE / 'coach.js').read_text()).group(1)))
ONE = r"'([^']+)'"
STEP = re.compile(rf"id: (?:\w+(?:\(\))? \? {ONE} : {ONE}|{ONE}), (?:\w+: true, )*say: (?:\w+(?:\(\))? \? {ONE} : {ONE}|{ONE})")
NUM = {'3': '삼'}  # 숫자는 한글로 읽게


def lines(game):
    src = (TOP / game / 'js/learn.js').read_text()
    out = {}
    for a, b, one, x, y, same in STEP.findall(src):
        for key, say in ([(a, x or same), (b, y or same)] if a else [(one, same or x)]):
            if out.setdefault(key, say) != say:
                sys.exit(f'{game}: 이름이 같은데 말이 달라요 → {key}')
    # 놀이가 스스로 말하는 게임(beside)은 '잘했어요' 같은 말을 안 씀
    return out if 'beside: true' in src else {**COMMON, **out}


args = [a for a in sys.argv[1:] if not a.startswith('--')]
jobs = []
for game in args or GAMES:
    out = TOP / game / 'assets/voice/coach'
    out.mkdir(parents=True, exist_ok=True)
    want = lines(game)
    for old in out.glob('*.mp3'):
        if old.stem not in want or args:
            old.unlink()
    if '--list' in sys.argv:
        print(game, want)
        continue
    # 아이폰에서 소리 통을 미리 여는 데 쓰는 조용한 소리
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', '0.1', '-b:a', '32k', str(out / 'silent.mp3')], check=True)
    jobs += [(say, out / f'{key}.mp3') for key, say in want.items() if not (out / f'{key}.mp3').exists()]

if jobs:
    from melo.api import TTS  # 불러오는 데 오래 걸려서 말부터 확인
    tts = TTS(language='KR', device='cpu')
    CLEAN = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,adelay=60:all=1,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5'
    made = {}
    with tempfile.TemporaryDirectory() as tmp:
        for say, path in jobs:
            if say not in made:
                wav, mp3 = f'{tmp}/a.wav', f'{tmp}/{len(made)}.mp3'
                tts.tts_to_file(''.join(NUM.get(c, c) for c in say), tts.hps.data.spk2id['KR'], wav, speed=1.0, quiet=True)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', CLEAN, '-ar', '44100', '-ac', '1', '-b:a', '64k', mp3], check=True)
                made[say] = Path(mp3).read_bytes()
            path.write_bytes(made[say])
    print(len(jobs), '개 만듦')
