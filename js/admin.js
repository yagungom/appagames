// 무료 코드 관리 화면 (/admin.html). 아빠 비밀 문구는 이 기기에만 기억해 둠
const KEY = 'appagames:admin';
const $ = (id) => document.getElementById(id);
let pw = localStorage.getItem(KEY) || '';

async function call(action, extra = {}) {
  const r = await fetch('/api/admin', {
    method: 'POST', cache: 'no-store', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ admin: pw, action, ...extra }),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, ...j };
}

const when = (t) => (t ? new Date(t).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) : '');

async function load() {
  const r = await call('list');
  if (r.status === 403 || r.status === 429) {
    show(false); localStorage.removeItem(KEY);
    $('login-msg').textContent = r.status === 429 ? '너무 많이 틀렸어요. 15분 뒤에 다시 해 주세요.' : '비밀 문구가 맞지 않아요.';
    return;
  }
  if (!r.ok) { $('login-msg').textContent = '잠시 뒤 다시 해 주세요.'; return; }
  show(true);
  const list = $('list'); list.textContent = '';
  for (const c of r.codes || []) {
    const li = document.createElement('li');
    const who = document.createElement('span'); who.className = 'who'; who.textContent = c.name;
    const sm = document.createElement('small');
    const uses = c.uses ?? 0;
    sm.textContent = `만든 날 ${when(c.created_at)} · ${uses}/3번 씀` + (c.last_used ? ` (마지막 ${when(c.last_used)})` : '');
    who.append(sm);
    const code = document.createElement('span'); code.className = 'code'; code.textContent = c.code;
    const del = document.createElement('button'); del.type = 'button'; del.textContent = '지우기';
    del.addEventListener('click', async () => {
      if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = '정말?'; return; }
      await call('delete', { code: c.code }); load();
    });
    li.append(who, code, del);
    list.append(li);
  }
}

function show(on) { $('panel').hidden = !on; $('login').hidden = on; }

$('login').addEventListener('submit', (e) => {
  e.preventDefault(); pw = $('pw').value.trim(); $('login-msg').textContent = '';
  localStorage.setItem(KEY, pw); load();
});
$('make').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('name').value.trim();
  const r = await call('new', { name });
  const box = $('new'); box.hidden = false; box.textContent = '';
  if (r.code) {
    box.append(`${name} 님 코드`); const b = document.createElement('b'); b.textContent = r.code; box.append(b);
    $('name').value = ''; load();
  } else box.textContent = '못 만들었어요. 잠시 뒤 다시 해 주세요.';
});
$('unlock').addEventListener('click', async () => {
  const r = await call('unlock');
  $('unlock').textContent = r.ok ? '열렸어요!' : '실패했어요';
});
$('logout').addEventListener('click', () => { localStorage.removeItem(KEY); pw = ''; show(false); });

if (pw) load(); else show(false);
