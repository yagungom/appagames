#!/usr/bin/env python3
"""'이렇게 놀아요' 설명을 읽는 목소리 만들기 → voice/guide/<게임>-<번호>.mp3 + voice/index.json

MeloTTS 한국어(MIT)로 만든다. js/guide-scenes.js 의 say 를 고치면 그 게임만 다시 돌리면 된다.
  python3 tools/guide-voice.py            (전부)
  python3 tools/guide-voice.py ting ttak  (고친 게임만)
필요: Python 3.11, MeloTTS(text/cleaner.py·__init__.py 를 KR 만 쓰게 고친 것), node, ffmpeg.
나중에 사람이 녹음한 파일로 바꾸려면 같은 이름으로 덮어쓰면 된다."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'voice' / 'guide'
DUMP = "import('./js/guide-scenes.js').then(({ GUIDE }) => console.log(JSON.stringify(Object.fromEntries(Object.entries(GUIDE).map(([k, v]) => [k, v.map((s) => s.say)])))))"
lines = json.loads(subprocess.run(['node', '--input-type=module', '-e', DUMP], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
only = sys.argv[1:] or list(lines)

from melo.api import TTS  # noqa: E402  (불러오는 데 오래 걸려서 대사부터 확인)

tts = TTS(language='KR', device='cpu')
OUT.mkdir(parents=True, exist_ok=True)
CLEAN = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,adelay=60:all=1,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5'
with tempfile.TemporaryDirectory() as tmp:
    for gid in only:
        for old in OUT.glob(f'{gid}-*.mp3'):
            old.unlink()
        for i, say in enumerate(lines[gid], 1):
            wav = f'{tmp}/a.wav'
            tts.tts_to_file(say, tts.hps.data.spk2id['KR'], wav, speed=1.0, quiet=True)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', CLEAN, '-ar', '44100', '-ac', '1', '-b:a', '64k', str(OUT / f'{gid}-{i}.mp3')], check=True)
        print(gid, len(lines[gid]), flush=True)

index = ROOT / 'voice' / 'index.json'
names = [n for n in json.loads(index.read_text()) if not n.startswith('guide/')]
index.write_text(json.dumps(names + sorted(f'guide/{p.stem}' for p in OUT.glob('*.mp3')), ensure_ascii=False) + '\n')
