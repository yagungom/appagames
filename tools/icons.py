# 아이콘 만드는 스크립트: python3 tools/icons.py icons
import sys, os
OUT = sys.argv[1]

def frame(c1, c2, c3, dark, body, deco=''):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
<defs>
<radialGradient id="bg" cx="28%" cy="18%" r="100%"><stop offset="0" stop-color="{c1}"/><stop offset=".55" stop-color="{c2}"/><stop offset="1" stop-color="{c3}"/></radialGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.5" stdDeviation="1.8" flood-color="{dark}" flood-opacity=".38"/></filter>
<clipPath id="card"><rect width="120" height="120" rx="28"/></clipPath>
{DEFS.pop() if DEFS else ''}
</defs>
<rect width="120" height="120" rx="28" fill="url(#bg)"/>
<g clip-path="url(#card)">{deco}</g>
<g filter="url(#sh)">{body}</g>
<path d="M10 30 Q10 8 32 8 H88 Q110 8 110 30 Q60 44 10 30 Z" fill="url(#gloss)" opacity=".7"/>
<rect x="1.5" y="1.5" width="117" height="117" rx="26.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
</svg>
'''
DEFS = []

def face(cx, cy, s=1.0, ink='#2b1a2f', blush='#ff7aa2', mouth='smile'):
    e = 5.2*s
    out = ''
    for dx in (-e, e):
        out += f'<ellipse cx="{cx+dx:.1f}" cy="{cy:.1f}" rx="{2.1*s:.1f}" ry="{2.6*s:.1f}" fill="{ink}"/>'
        out += f'<circle cx="{cx+dx+0.7*s:.1f}" cy="{cy-1*s:.1f}" r="{0.8*s:.1f}" fill="#fff"/>'
    for dx in (-8.6*s, 8.6*s):
        out += f'<ellipse cx="{cx+dx:.1f}" cy="{cy+3.6*s:.1f}" rx="{2.6*s:.1f}" ry="{1.6*s:.1f}" fill="{blush}" opacity=".7"/>'
    if mouth == 'smile':
        out += f'<path d="M{cx-2.6*s:.1f} {cy+3*s:.1f} Q{cx:.1f} {cy+6*s:.1f} {cx+2.6*s:.1f} {cy+3*s:.1f}" fill="none" stroke="{ink}" stroke-width="{1.4*s:.1f}" stroke-linecap="round"/>'
    elif mouth == 'open':
        out += f'<path d="M{cx-3*s:.1f} {cy+2.8*s:.1f} Q{cx:.1f} {cy+9*s:.1f} {cx+3*s:.1f} {cy+2.8*s:.1f} Z" fill="#c9184a" stroke="{ink}" stroke-width="{1.1*s:.1f}" stroke-linejoin="round"/>'
    return out

def sparkle(x, y, r, col='#fff', op=1):
    return f'<path d="M{x} {y-r} Q{x+r*0.18} {y-r*0.18} {x+r} {y} Q{x+r*0.18} {y+r*0.18} {x} {y+r} Q{x-r*0.18} {y+r*0.18} {x-r} {y} Q{x-r*0.18} {y-r*0.18} {x} {y-r} Z" fill="{col}" opacity="{op}"/>'

icons = {}

# 1 와르르 캐치: 바구니로 떨어지는 친구들
DEFS.append('''<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a25a"/><stop offset="1" stop-color="#a0551a"/></linearGradient>
<radialGradient id="pk" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd6e5"/><stop offset="1" stop-color="#ff6f9c"/></radialGradient>
<radialGradient id="bl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#d7f1ff"/><stop offset="1" stop-color="#4cb3ff"/></radialGradient>
<radialGradient id="gr" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#e5ffd0"/><stop offset="1" stop-color="#6fcf3c"/></radialGradient>''')
body = ''
body += '<ellipse cx="60" cy="79" rx="38" ry="8.5" fill="#6b3410"/>'
# 친구들
body += '<g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M63 8 V16 M70 10 V15 M33 30 V37 M88 34 V40"/></g>'
body += '<path d="M55 19 Q57 12 61 15" fill="none" stroke="#2b6cb0" stroke-width="2.4" stroke-linecap="round"/>'
body += '<circle cx="64" cy="31" r="12" fill="url(#bl)"/>' + face(64, 31, 0.8)
body += '<path d="M78 46 l3 -6 l3 6" fill="#6fcf3c"/><path d="M89 46 l3 -6 l3 6" fill="#6fcf3c"/>'
body += '<circle cx="86" cy="56" r="12.5" fill="url(#gr)"/>' + face(86, 56, 0.82, mouth='open')
body += '<ellipse cx="30" cy="48" rx="4" ry="6" fill="#ff6f9c" transform="rotate(-25 30 48)"/>'
body += '<circle cx="40" cy="62" r="14" fill="url(#pk)"/>' + face(40, 62, 0.9)
# 바구니 앞
body += '<path d="M22 79 Q22 106 60 106 Q98 106 98 79 Q60 90 22 79 Z" fill="url(#bk)"/>'
body += '<g fill="none" stroke="#7a3b0c" stroke-width="1.6" opacity=".55"><path d="M26 88 Q60 99 94 88"/><path d="M31 97 Q60 106 89 97"/><path d="M40 85 L42 104 M52 87 L53 106 M64 87 L64 106 M76 86 L75 105 M86 84 L83 101"/></g>'
body += '<path d="M22 79 Q60 90 98 79" fill="none" stroke="#ffcf8a" stroke-width="3.5" stroke-linecap="round"/>'
icons['wareureu'] = frame('#fff7c2', '#ffcf3d', '#f08c00', '#8a4b00', body,
    sparkle(16, 20, 5) + sparkle(104, 24, 4) + sparkle(102, 70, 3, op=.8))

# 2 통통 테니스: 라켓 + 얼굴 있는 공
DEFS.append('''<linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a8a"/><stop offset="1" stop-color="#d62839"/></linearGradient>
<radialGradient id="tb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fbffb0"/><stop offset="1" stop-color="#b8e000"/></radialGradient>
<clipPath id="hd"><ellipse cx="0" cy="0" rx="20" ry="25"/></clipPath>''')
deco = '<g stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none"><path d="M-10 100 L130 70"/><path d="M20 130 L50 -10"/></g>'
body = '<g transform="translate(48 50) rotate(-38)">'
body += '<ellipse rx="20" ry="25" fill="#fff" opacity=".35"/>'
body += '<g clip-path="url(#hd)" stroke="#fff" stroke-width="1.6"><path d="M-20 -16 H20 M-20 -8 H20 M-20 0 H20 M-20 8 H20 M-20 16 H20 M-12 -25 V25 M-4 -25 V25 M4 -25 V25 M12 -25 V25"/></g>'
body += '<ellipse rx="20" ry="25" fill="none" stroke="url(#fr)" stroke-width="6.5"/>'
body += '<path d="M-5 24 L-3.5 32 H3.5 L5 24" fill="#d62839"/>'
body += '<rect x="-4.5" y="31" width="9" height="28" rx="4.5" fill="#3a3a5a"/>'
body += '<g stroke="#fff" stroke-opacity=".55" stroke-width="1.6"><path d="M-4.5 37 L4.5 40 M-4.5 44 L4.5 47 M-4.5 51 L4.5 54"/></g>'
body += '</g>'
body += '<g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85" fill="none"><path d="M62 92 Q70 88 74 82"/><path d="M58 84 Q64 81 67 76"/></g>'
body += '<circle cx="86" cy="80" r="17" fill="url(#tb)"/>'
body += '<path d="M71 72 Q86 82 101 72 M71 89 Q86 79 101 89" fill="none" stroke="#fff" stroke-width="2.6" opacity=".95"/>'
body += face(86, 80, 0.85, mouth='open')
icons['tongtong'] = frame('#e3fbe8', '#5fcf8c', '#1b6e46', '#0b3d25', body, deco + sparkle(100, 22, 5) + sparkle(20, 100, 3.5, op=.8))

# 3 뻥! 승부차기: 골망을 흔드는 공
DEFS.append('''<radialGradient id="ball" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd8e3"/></radialGradient>
<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ce99a"/><stop offset="1" stop-color="#2f9e44"/></linearGradient>''')
deco = '<rect x="0" y="88" width="120" height="32" fill="url(#grass)"/>'
deco += '<g fill="#fff" opacity=".18"><rect x="0" y="88" width="20" height="32"/><rect x="40" y="88" width="20" height="32"/><rect x="80" y="88" width="20" height="32"/></g>'
body = ''
# 골대(살짝 원근)
net = '<g stroke="#fff" stroke-width="1.1" opacity=".75" fill="none">'
for i in range(1, 9):
    x = 16 + i*10.5
    net += f'<path d="M{x:.1f} 30 Q{x+(x-60)*0.05:.1f} 62 {x:.1f} 90"/>'
for j in range(1, 6):
    y = 30 + j*10
    net += f'<path d="M16 {y} Q60 {y+6} 104 {y}"/>'
net += '</g>'
body += '<path d="M16 30 H104" stroke="#e9ecef" stroke-width="2"/>' + net
body += '<path d="M14 92 V28 H106 V92" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'
body += '<path d="M14 92 V28 H106 V92" fill="none" stroke="#adb5bd" stroke-width="1.4" stroke-dasharray="0 6 4 2" opacity=".6"/>'
# 공
body += '<g transform="translate(80 52)"><circle r="16" fill="url(#ball)" stroke="#1d3557" stroke-width="2.2"/>'
body += '<path d="M0 -6 L5.7 -1.9 L3.5 4.9 L-3.5 4.9 L-5.7 -1.9 Z" fill="#1d3557"/>'
body += '<g stroke="#1d3557" stroke-width="2" stroke-linecap="round"><path d="M0 -6 V-15 M5.7 -1.9 L14 -5 M3.5 4.9 L9 12.5 M-3.5 4.9 L-9 12.5 M-5.7 -1.9 L-14 -5"/></g>'
body += '<path d="M-10 -11 Q-6 -14 -2 -14" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>'
body += '<g stroke-linecap="round"><g stroke="#0565a8" stroke-width="6.5"><path d="M30 70 L56 60"/><path d="M26 56 L52 52"/><path d="M34 82 L58 68"/></g><g stroke="#fff" stroke-width="3.5"><path d="M30 70 L56 60"/><path d="M26 56 L52 52"/><path d="M34 82 L58 68"/></g></g>'
icons['ppeong'] = frame('#e2f8ff', '#4cc3f0', '#0565a8', '#02335a', body, deco + sparkle(98, 14, 4))

# 4 딱! 홈런: 방망이와 번쩍
DEFS.append('''<linearGradient id="bat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7d08a"/><stop offset=".5" stop-color="#e0a458"/><stop offset="1" stop-color="#a56322"/></linearGradient>
<radialGradient id="bb" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e3e3e3"/></radialGradient>''')
burst = 'M84 38 L90 22 L94 36 L108 30 L100 42 L114 48 L99 52 L106 64 L93 58 L90 72 L84 59 L74 66 L76 53 L64 50 L76 44 L70 32 Z'
body = f'<path d="{burst}" fill="#ffe066" stroke="#ff9f1c" stroke-width="2.5" stroke-linejoin="round"/>'
body += '<g transform="rotate(42 54 66)"><path d="M49 22 Q54 16 59 22 L57 92 H51 Z" fill="url(#bat)" stroke="#7a3d00" stroke-width="2.2" stroke-linejoin="round"/>'
body += '<rect x="48.5" y="76" width="11" height="16" rx="2" fill="#3d2c5e"/><g stroke="#fff" stroke-opacity=".5" stroke-width="1.4"><path d="M49 80 L59 82 M49 85 L59 87"/></g>'
body += '<ellipse cx="54" cy="94" rx="7" ry="3.5" fill="#7a3d00"/></g>'
body += '<circle cx="88" cy="46" r="13" fill="url(#bb)" stroke="#9d0208" stroke-width="1.8"/>'
body += '<path d="M78 37 Q84 46 78 55 M98 37 Q92 46 98 55" fill="none" stroke="#e5383b" stroke-width="2" stroke-dasharray="2.5 2"/>'
body += face(88, 46, 0.62, mouth='open')
body += '<g stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M104 22 L110 14"/><path d="M112 38 L118 36"/></g>'
icons['ttak'] = frame('#ffe0e6', '#ff5c7a', '#a3122f', '#5c0018', body, sparkle(20, 22, 5) + sparkle(24, 104, 3.5, op=.8) + sparkle(104, 100, 4.5))

# 5 꼼짝! 무궁화
DEFS.append('''<radialGradient id="pt" cx="50%" cy="100%" r="110%"><stop offset="0" stop-color="#d6246e"/><stop offset=".3" stop-color="#ff8fbf"/><stop offset=".75" stop-color="#ffe3f0"/><stop offset="1" stop-color="#fff7fb"/></radialGradient>
<linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be15d"/><stop offset="1" stop-color="#2b9348"/></linearGradient>''')
body = '<path d="M60 64 Q30 92 18 104 Q42 104 58 72 Z" fill="url(#lf)"/><path d="M62 64 Q94 88 104 106 Q78 104 62 72 Z" fill="url(#lf)"/>'
body += '<g transform="translate(60 60)">'
petal = 'M0 0 C-20 -8 -22 -34 -8 -40 Q0 -36 0 -36 Q0 -36 8 -40 C22 -34 20 -8 0 0 Z'
for a in (0, 72, 144, 216, 288):
    body += f'<path d="{petal}" transform="rotate({a})" fill="url(#pt)" stroke="#e0457b" stroke-width="1.3"/>'
for a in range(0, 360, 24):
    body += f'<path d="M0 0 L0 -18" transform="rotate({a})" stroke="#c2185b" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>'
body += '<circle r="9" fill="#c2185b"/>'
body += '<path d="M0 0 L5 -16" stroke="#fff3bf" stroke-width="3" stroke-linecap="round"/><circle cx="5.5" cy="-17" r="3.4" fill="#ffd43b" stroke="#f08c00" stroke-width="1"/>'
body += '</g>'
icons['kkomjjak'] = frame('#fff0f5', '#ff8ab0', '#b5174f', '#6a0b2e', body, sparkle(18, 20, 5) + sparkle(104, 26, 3.5) + sparkle(100, 92, 4, op=.8))

# 6 새가 되어: 펄럭이는 새
DEFS.append('''<radialGradient id="bd" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3bf"/><stop offset="1" stop-color="#ffb703"/></radialGradient>
<linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe8ff"/></linearGradient>''')
deco = '<g fill="#fff" opacity=".85"><circle cx="14" cy="94" r="10"/><circle cx="28" cy="98" r="12"/><circle cx="42" cy="100" r="8"/><rect x="4" y="98" width="44" height="14" rx="7"/></g>'
deco += '<g fill="#fff" opacity=".6"><circle cx="92" cy="104" r="8"/><circle cx="104" cy="100" r="10"/><rect x="84" y="102" width="36" height="12" rx="6"/></g>'
body = '<path d="M48 62 Q40 28 12 26 Q6 32 14 36 Q6 40 15 45 Q9 50 20 53 Q16 58 28 59 Q36 64 44 68 Z" fill="url(#wg)" stroke="#5c7fa3" stroke-width="2" stroke-linejoin="round"/>'
body += '<path d="M72 62 Q80 28 108 26 Q114 32 106 36 Q114 40 105 45 Q111 50 100 53 Q104 58 92 59 Q84 64 76 68 Z" fill="url(#wg)" stroke="#5c7fa3" stroke-width="2" stroke-linejoin="round"/>'
body += '<g stroke="#5c7fa3" stroke-width="1.4" fill="none" opacity=".6"><path d="M16 37 Q30 40 42 60 M104 37 Q90 40 78 60"/></g>'
body += '<path d="M54 82 L48 92 L58 86 Z M66 82 L72 92 L62 86 Z" fill="#ff9f1c"/>'
body += '<ellipse cx="60" cy="66" rx="20" ry="19" fill="url(#bd)"/>'
body += '<ellipse cx="60" cy="73" rx="12" ry="9" fill="#fff8e1" opacity=".9"/>'
body += '<path d="M58 47 Q55 40 60 41 Q60 36 64 40" fill="none" stroke="#f48c06" stroke-width="2.4" stroke-linecap="round"/>'
body += face(60, 62, 0.95)
body += '<path d="M56.5 66 L60 70.5 L63.5 66 Z" fill="#ff7b00" stroke="#9c4a00" stroke-width="1" stroke-linejoin="round"/>'
body += '<g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M6 20 L12 24 M114 20 L108 24"/></g>'
icons['pudeok'] = frame('#f0fbff', '#8fd3ff', '#3a7bd5', '#173f73', body, deco + sparkle(96, 14, 4))

# 7 글자 잡기: 가나다 블록
def block(x, y, s, front, top, side, letter, rot=0):
    d = s*0.22
    g = f'<g transform="rotate({rot} {x+s/2} {y+s/2})">'
    g += f'<path d="M{x} {y} L{x+d} {y-d} H{x+s+d} L{x+s} {y} Z" fill="{top}"/>'
    g += f'<path d="M{x+s} {y} L{x+s+d} {y-d} V{y+s-d} L{x+s} {y+s} Z" fill="{side}"/>'
    g += f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="5" fill="{front}"/>'
    g += f'<rect x="{x+3}" y="{y+3}" width="{s-6}" height="{s-6}" rx="4" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>'
    g += f'<text x="{x+s/2}" y="{y+s*0.72}" font-family="\'Noto Sans KR\',\'Apple SD Gothic Neo\',\'Malgun Gothic\',sans-serif" font-size="{s*0.62:.0f}" font-weight="900" text-anchor="middle" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1.2" paint-order="stroke">{letter}</text>'
    return g + '</g>'
body = block(16, 64, 40, '#ff6b6b', '#ffa8a8', '#c92a2a', '가', -4)
body += block(60, 66, 38, '#4dabf7', '#a5d8ff', '#1971c2', '나', 5)
body += block(38, 24, 38, '#51cf66', '#b2f2bb', '#2b8a3e', '다', -2)
icons['ganada'] = frame('#fff4e6', '#ffa94d', '#d9480f', '#7a2a00', body, sparkle(100, 22, 6) + sparkle(18, 24, 4) + sparkle(106, 104, 3.5, op=.8))

# 8 영어 몸짚기: 코를 콕
DEFS.append('''<radialGradient id="sk" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fff1e6"/><stop offset="1" stop-color="#f7c59f"/></radialGradient>''')
body = '<circle cx="50" cy="66" r="32" fill="url(#sk)"/>'
body += '<path d="M18 62 Q18 32 50 32 Q82 32 82 62 Q74 50 60 48 Q62 42 56 40 Q52 48 34 50 Q24 52 18 62 Z" fill="#5a3825"/>'
body += '<ellipse cx="17" cy="70" rx="5" ry="7" fill="#f7c59f"/><ellipse cx="83" cy="70" rx="5" ry="7" fill="#f7c59f"/>'
body += face(50, 66, 1.15, mouth='open')
body += '<ellipse cx="50" cy="73" rx="3.4" ry="2.6" fill="#f4a37c"/>'
# 손가락
body += '<g transform="translate(70 96) rotate(-40)"><rect x="-3.5" y="-26" width="7" height="22" rx="3.5" fill="#ffd8b8" stroke="#c97b4a" stroke-width="1.6"/><rect x="-9" y="-8" width="18" height="16" rx="7" fill="#ffd8b8" stroke="#c97b4a" stroke-width="1.6"/></g>'
body += '<g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M44 80 L40 84 M50 82 V87 M56 80 L60 84" opacity="0"/></g>'
# 말풍선
body += '<path d="M76 12 H108 Q114 12 114 18 V34 Q114 40 108 40 H90 L82 48 L84 40 H76 Q70 40 70 34 V18 Q70 12 76 12 Z" fill="#ffe066" stroke="#7048e8" stroke-width="2.2" stroke-linejoin="round"/>'
body += '<text x="92" y="31.5" font-family="\'Arial Rounded MT Bold\',\'Nunito\',sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#5f3dc4">Nose!</text>'
icons['kokkok'] = frame('#f6efff', '#b98cff', '#5f2eb8', '#2e1260', body, sparkle(16, 18, 4) + sparkle(106, 94, 5) + sparkle(102, 62, 3, op=.8))

# 9 시계탑
DEFS.append('''<linearGradient id="tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4d6"/><stop offset=".7" stop-color="#f3d9a4"/><stop offset="1" stop-color="#d9b26f"/></linearGradient>
<linearGradient id="rf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8787"/><stop offset="1" stop-color="#c92a2a"/></linearGradient>
<radialGradient id="cf" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e7f5ff"/></radialGradient>''')
deco = sparkle(100, 20, 6) + sparkle(88, 32, 3, op=.8)
body = '<path d="M60 4 V14" stroke="#5c3d2e" stroke-width="2"/><path d="M60 5 L72 8 L60 11 Z" fill="#ffd43b"/>'
body += '<path d="M60 12 L88 40 H32 Z" fill="url(#rf)" stroke="#8a1c1c" stroke-width="2" stroke-linejoin="round"/>'
body += '<rect x="34" y="40" width="52" height="74" rx="3" fill="url(#tw)" stroke="#8a6230" stroke-width="2"/>'
body += '<g stroke="#c9a06a" stroke-width="1.2" opacity=".7"><path d="M34 90 H86 M34 100 H86 M48 90 V100 M72 90 V100 M60 100 V114"/></g>'
body += '<circle cx="60" cy="64" r="19" fill="#8a6230"/><circle cx="60" cy="64" r="16.5" fill="url(#cf)"/>'
body += '<g font-family="sans-serif" font-size="6.5" font-weight="900" fill="#264653" text-anchor="middle"><text x="60" y="53.5">12</text><text x="72" y="66.3">3</text><text x="60" y="78.5">6</text><text x="48" y="66.3">9</text></g>'
body += '<path d="M60 64 L53 57" stroke="#264653" stroke-width="2.8" stroke-linecap="round"/><path d="M60 64 L69 55" stroke="#e63946" stroke-width="2.2" stroke-linecap="round"/><circle cx="60" cy="64" r="2.3" fill="#264653"/>'
body += '<path d="M51 114 V100 Q60 90 69 100 V114 Z" fill="#7f4f24" stroke="#5c3d2e" stroke-width="1.6"/>'
body += '<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M24 54 Q20 64 24 74"/><path d="M17 50 Q11 64 17 78"/><path d="M96 54 Q100 64 96 74"/><path d="M103 50 Q109 64 103 78"/></g>'
icons['tiktak'] = frame('#e6fff6', '#5fd9b0', '#0b7a5c', '#063d2e', body, deco + sparkle(16, 22, 4) + sparkle(22, 104, 3, op=.8))

# 포털 아이콘
body = '<rect x="14" y="38" width="92" height="52" rx="26" fill="#fff"/>'
body += '<path d="M34 54 V74 M24 64 H44" stroke="#3d1a4a" stroke-width="7" stroke-linecap="round"/>'
body += '<circle cx="80" cy="56" r="6.5" fill="#ff5c8a"/><circle cx="93" cy="68" r="6.5" fill="#20c997"/><circle cx="67" cy="68" r="6.5" fill="#4dabf7"/><circle cx="80" cy="80" r="6.5" fill="#ffd43b"/>'
icons['portal'] = frame('#fff3c4', '#ff9eb5', '#7b3fb0', '#3d1a4a', body, sparkle(24, 22, 5) + sparkle(98, 104, 4))

for k, v in icons.items():
    with open(os.path.join(OUT, k + '.svg'), 'w') as f:
        f.write(v)
print('ok', len(icons))
