/* 보호자 계정·진도 이어 하기 (webbuilder-kidsgame, 설계: docs/superpowers/specs/2026-12-28-account-design.md)
   게임 쪽 연결: window.Account = { init(S, save), onSave(S), isAdmin(), isPaid(), open(), hit(name, place), notify(place), report(), moment(kind), wall.* } · 게임이 읽는 값 S.qa · S.paid
   - 계정이 없거나 오프라인이어도 게임은 그대로 돈다. 여기서 나는 오류는 전부 삼킨다.
   - 기기 저장: localStorage 'kidsgame.acct' = { token, email, admin, pid, nick }. 진도는 지금처럼 'kidsgame.v1'.g02
   - 슈퍼 어드민은 서버가 로그인 계정으로 판정한 값만 믿는다(S.qa). 올리는 진도·받은 진도에서 qa 는 뺀다. */
(() => {
  const API = window.ACCOUNT_API || 'https://block-adventure-api.migkjy.workers.dev';
  const AK = 'kidsgame.acct', GK = 'kidsgame.v1', OK = 'kidsgame.owner', MK = 'kidsgame.min', WAIT = 60000; // 진도는 1분에 한 번까지 + 화면 떠날 때(회장 12/30 쓰기 줄이기)
  let S0 = null, save0 = () => {}, timer = 0, lastSent = '', lastMin = '', act = 0, ticking = false, swapping = false, reloading = false;
  const rd = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let st = rd(AK);
  const keep = () => wr(AK, st);
  const authed = () => !!st.token;
  // 이 기기 진도가 어느 아이 것인지(로그아웃·세션 만료 뒤에도 남긴다 — 형제 진도 덮어쓰기 방지)
  const owner = () => { try { return localStorage.getItem(OK) || null; } catch (e) { return null; } };
  const setOwner = id => { try { id ? localStorage.setItem(OK, id) : localStorage.removeItem(OK); } catch (e) {} };

  async function req(method, path, json, opt = {}) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
    const headers = {};
    if (st.token) headers.authorization = 'Bearer ' + st.token;
    if (json !== undefined) headers['content-type'] = 'application/json';
    try {
      const r = await fetch(API + path, { method, headers, body: json === undefined ? undefined : JSON.stringify(json), signal: ac.signal, keepalive: !!opt.keepalive });
      let body = null; try { body = await r.json(); } catch (e) {}
      if (r.status === 401 && st.token && body && body.error === 'no_session') dropLocal(); // 세션이 끝났으면 로그아웃 상태로
      return { status: r.status, body: body || {} };
    } finally { clearTimeout(t); }
  }

  const clean = s => { const c = JSON.parse(JSON.stringify(s || {})); delete c.qa; delete c.paid; return c; }; // 열림 값은 서버 판정만
  const fpOf = d => (d && +d.fp) || 0;
  // S.qa(검수)·S.paid(정식판)는 서버가 판정한 계정 값으로만 켠다. 오프라인이면 마지막 판정(st)을 쓴다
  function setQa() {
    if (!S0) return false;
    const qa = authed() && st.admin ? 1 : 0, paid = authed() && (st.paid || st.admin) ? 1 : 0;
    if ((S0.qa ? 1 : 0) === qa && (S0.paid ? 1 : 0) === paid) return false;
    S0.qa = qa; S0.paid = paid; try { save0(); } catch (e) {}
    return true;
  }
  function dropLocal() { st = {}; keep(); lastSent = ''; setQa(); }

  // 기기 진도를 바꿔 끼운다: 지금 것은 g02.bak 로 한 번 남기고 새로 고침
  function swapIn(data) {
    try { dv = rd(DK); tally(); } catch (e) {} // 바꿔 끼우기 전 한 번 정산(그 뒤는 새로 고침·새 기준선)
    swapping = true; clearTimeout(timer);
    if (st.reloadAfter) { delete st.reloadAfter; keep(); } // 어차피 새로 고친다
    const o = rd(GK);
    if (o.g02) { o['g02.bak'] = o.g02; const ow = owner(); if (ow) o['g02.bak.' + ow] = o.g02; } // 아이별 칸에도 남겨 다음 바꿔 끼우기에 덮이지 않게
    o.g02 = Object.assign(clean(data), authed() && st.admin ? { qa: 1 } : {}, authed() && (st.paid || st.admin) ? { paid: 1 } : {});
    wr(GK, o); setOwner(st.pid);
    try { sessionStorage.setItem('ka.swap', String(Date.now())); } catch (e) {}
    location.reload();
  }

  // 플레이 분: 화면이 보이고 1분 안에 조작이 있던 시간만 15초 단위로 센다. 아이·날짜(KST)별, 날짜가 바뀌면 0부터
  const kday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const todayMin = () => { const m = rd(MK); return m.day === kday() ? Math.floor(((m.by || {})[st.pid] || 0) / 60) : 0; };
  function tick() {
    if (!authed() || !st.pid || document.visibilityState !== 'visible' || Date.now() - act > 60000) return;
    const m = rd(MK), d = kday();
    if (m.day !== d) { m.day = d; m.by = {}; }
    m.by = m.by || {}; m.by[st.pid] = (m.by[st.pid] || 0) + 15; wr(MK, m);
  }

  // 방문→첫 판 익명 횟수: 이름·들어온 경로·장소만(쿠키·기기 식별값 없음). sendBeacon = 미리 묻기 없는 요청 1건, 실패는 버린다
  let visited = false, started = false, ntfPlace = ''; // ntfPlace = 알림을 부른 게임 화면 자리(서버가 boss·lock·floor·parent 만 받는다)
  const hitSrc = () => { try { const t = srcTag(); if (t) sessionStorage.setItem('ka.src', t); return t || sessionStorage.getItem('ka.src') || ''; } catch (e) { return ''; } };
  // 시험에서는 보내지 않는다: 자동 브라우저(navigator.webdriver) · 로컬 주소인데 시험 서버(ACCOUNT_API)를 안 준 경우. 앱판(appassets)은 보낸다 — kids-game 12/30
  const testRun = () => { try { return !!navigator.webdriver || (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !window.ACCOUNT_API); } catch (e) { return true; } };
  const gameLang = () => { try { const m = /[?&]lang=(en|ko)/.exec(location.search); return m ? m[1] : (localStorage.getItem('kidsgame.lang') === 'en' ? 'en' : 'ko'); } catch (e) { return 'ko'; } };
  function hit(name, place) {
    if (testRun() || (authed() && st.admin)) return; /* 어드민으로 로그인한 기기는 기기 집계(devSend)처럼 횟수에서도 뺀다(리더 1/2) */
    try {
      const b = JSON.stringify({ name, src: hitSrc(), place: typeof place === 'string' ? place.slice(0, 40) : '', lang: (name === 'visit' || name === 'start') ? gameLang() : undefined }); // lang = 게임 언어(서버 0009, ko·en 만 셈)
      if (!(navigator.sendBeacon && navigator.sendBeacon(API + '/hit', new Blob([b], { type: 'text/plain' })))) fetch(API + '/hit', { method: 'POST', body: b, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(() => {});
    } catch (e) {}
  }

  /* 기기별 플레이(0007, kids-game 12/31): 이 기기 무작위 ID 로 날짜별 플레이 분·가장 긴 연속 분·도달·연 날·들어온 경로만.
     이름·연락처 없음, 로그인과 무관(어드민 로그인 기기는 안 보냄). 열 때 1번 · 보이는 동안 5분마다(바뀐 것만) · 화면을 떠날 때. */
  const DK = 'kidsgame.dev', RUN_GAP = 300000;
  let dv = rd(DK), devSent = '', reportFlag = 0, dayOk = null; const dayP = new Promise(ok => { dayOk = ok; setTimeout(() => ok(null), 4000); }); /* 하루 무료 범위: day 가 든 첫 /dev 답(4초 안에 못 받으면 null) */
  const devId = () => { if (!/^[0-9a-f]{32}$/.test(dv.id || '')) { const a = new Uint8Array(16); crypto.getRandomValues(a); dv.id = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); wr(DK, dv); } return dv.id; };
  function devDay() { // 날짜가 바뀌면 어제 것을 마지막으로 한 번 보내고(서버는 오늘·어제만 받는다) 0 부터
    const d = kday(); if (dv.day === d) return;
    if (dv.day && dv.sec && !testRun() && !(authed() && st.admin)) try { fetch(API + '/dev', { method: 'POST', body: JSON.stringify({ d: devId(), day: dv.day, min: Math.floor(dv.sec / 60), run: Math.floor((dv.max || 0) / 60), src: hitSrc() || 'direct', lang: gameLang(), ...reach() }), keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(() => {}); } catch (e) {}
    dv.day = d; dv.sec = 0; dv.run = 0; dv.max = 0; dv.days = (dv.days || 0) + 1; wr(DK, dv);
  }
  function devTick() { // 15초마다: 화면이 보이고 1분 안에 조작이 있었으면 15초 더함. 5분 넘게 쉬었으면 연속이 끊긴다
    if (document.visibilityState !== 'visible' || Date.now() - act > 60000) return;
    dv = rd(DK); devDay();
    const t = Date.now(); if (t - (dv.last || 0) < 14000) return; // 다른 탭이 방금 셌다(두 탭이 보여도 한 번만)
    if (t - (dv.last || 0) > RUN_GAP) dv.run = 0;
    dv.sec = (dv.sec || 0) + 15; dv.run = (dv.run || 0) + 15; dv.max = Math.max(dv.max || 0, dv.run); dv.last = t; wr(DK, dv);
  }
  function reach() { // 가장 멀리 간 팩: 단계 → 깬 레벨 수 순
    let best = { pack: '', lvl: 0, tier: 0 }; const cl = (S0 && S0.cl) || {}, tm = (S0 && S0.tmax) || {};
    for (const id of new Set([...Object.keys(cl), ...Object.keys(tm)])) {
      const lvl = Object.keys(cl[id] || {}).length, tier = Math.min(3, Math.max(0, Math.floor(+tm[id] || 0)));
      if (tier * 1000 + lvl > best.tier * 1000 + best.lvl) best = { pack: id, lvl, tier };
    }
    return { ...best, ...tally() };
  }
  // 이 기기에서 끝낸 방·얼린 몬스터 누적(주간 메일 '이번 주 해낸 것' 그림, kids-game 1/2 · dbbuilder 0013 조건 ①②).
  // 기준선은 저장하지 않는다 — 화면을 연 때(Account.init 첫 호출) 값을 메모리에만 두고, 보낼 때마다 늘어난 만큼 dv 누적에 더한 뒤 기준선을 지금 값으로 옮긴다.
  // 아이 바꾸기(KIDS.go)·진도 받기(swapIn)는 새로 고침이라 새 기준선에서 시작한다 → 받기만 한 기기·로그인 풀림·형제 오가기에서 같은 진도를 다시 세지 않는다.
  // 방 = S.floor(방 하나 끝낼 때마다 +1) · 얼린 수 = 도감 dex + 잠든 카드 lost. 저장·보내는 이름은 rn·mn / room_n·mon_n(옛 rc·mc·rooms·mons 는 부푼 값일 수 있어 버린다).
  let tBase = null;
  const tNow = () => { const sum = o => Object.values(o || {}).reduce((a, v) => a + (+v > 0 ? Math.floor(+v) : 0), 0); return { r: Math.max(0, Math.floor(+S0.floor || 0)), m: sum(S0.dex) + sum(S0.lost), g: Object.values(S0.tmax || {}).filter(v => +v >= 1).length }; }; /* g = 보통을 졸업한 장소 수(졸업하면 게임이 tmax=1, 0015) */
  function tally() {
    if ('rc' in dv || 'mc' in dv || 'seen' in dv) { delete dv.rc; delete dv.mc; delete dv.seen; wr(DK, dv); }
    if (S0 && !swapping && tBase) {
      const c = tNow(), dr = Math.max(0, c.r - tBase.r), dm = Math.max(0, c.m - tBase.m), dg = Math.max(0, c.g - (tBase.g || 0));
      if (dr || dm || dg) { dv.rn = (dv.rn || 0) + dr; dv.mn = (dv.mn || 0) + dm; dv.gn = (dv.gn || 0) + dg; wr(DK, dv); }
      tBase = c;
    }
    return { room_n: dv.rn || 0, mon_n: dv.mn || 0, grad_n: dv.gn || 0 };
  }
  /* 결제를 시작한 기기의 값(0019): 서버가 기기 번호로 처음 들어온 길·언어·나라를 찾아 주문에 적고 번호는 버린다. from = 구매 안내를 연 자리 */
  const origin = from => ({ d: devId(), src: hitSrc() || 'direct', lang: gameLang(), place: typeof from === 'string' ? from : '' });
  const askReport = from => { ntfPlace = from; hit('apply', from); return ui('report'); }; /* 게임 밖 자리(카드·보호자 칸)에서 리포트 신청 누름 */
  function devSend(force, isCard) {
    if (testRun() || (authed() && st.admin)) return;
    try {
      dv = rd(DK); devDay(); // 다른 탭이 쓴 최신 값으로
      const b = { d: devId(), day: dv.day, min: Math.floor((dv.sec || 0) / 60), run: Math.floor((dv.max || 0) / 60), src: hitSrc() || 'direct', lang: gameLang(), ...reach() };
      const k = JSON.stringify(b); if (!force && !isCard && k === devSent) return; devSent = k;
      if (isCard) b.card = 1;
      fetch(API + '/dev', { method: 'POST', body: JSON.stringify(b), keepalive: true, headers: { 'content-type': 'text/plain' } })
        .then(r => r.json()).then(j => { if (j && j.day && typeof j.day.on === 'number') dayOk({ on: j.day.on, n: j.day.n, first: j.day.first }); const was = reportFlag; reportFlag = j && j.report ? 1 : 0; if (!was && reportFlag && (dv.days || 0) >= 3) setTimeout(() => { try { card('day3'); } catch (e) {} }, 1500); }).catch(() => {}); // 사흘째 연 날: 열고 조금 뒤 카드
    } catch (e) {}
  }

  async function push(keepalive) {
    if (!authed() || !st.pid || !S0 || swapping) return null;
    if (owner() && owner() !== st.pid) return null; // 다른 아이 진도는 올리지 않는다
    const data = clean(S0), body = JSON.stringify({ fp: fpOf(data), data }), min = todayMin(), mk = st.pid + kday(), m0 = lastMin.startsWith(mk + ':') ? +lastMin.slice(mk.length + 1) : 0;
    if (body === lastSent && min - m0 < (keepalive ? 1 : 5)) return null; // 진도도 같고 분도 거의 그대로면 안 올린다(쓰기 줄이기)
    const was = [lastSent, lastMin]; lastSent = body; lastMin = mk + ':' + min; // 먼저 적어 둔다 — 떠날 때 pagehide·visibilitychange 가 겹쳐도 1번만
    const big = keepalive && body.length >= 60000; // keepalive 본문 상한(64KB) — 크면 떠날 때는 분만 보낸다(진도는 다음에 열 때 올라감)
    if (big) lastSent = was[0];
    let r;
    try { r = await req('PUT', `/profiles/${st.pid}/progress`, big ? { min, end: true } : { fp: fpOf(data), data, min, end: !!keepalive }, { keepalive }); }
    catch (e) { [lastSent, lastMin] = was; throw e; }
    if (r.status === 200) { if (!big) setOwner(st.pid); } else [lastSent, lastMin] = was;
    if (r.status === 404) { st.pid = null; st.nick = null; keep(); }
    return r;
  }
  const pushQuiet = k => push(k).catch(() => {});

  // 시작할 때: 서버 쪽이 더 많이 진행했으면 받아 오고, 아니면 기기 것을 올린다
  async function pull() {
    if (!authed() || !st.pid || !S0) return;
    const r = await req('GET', `/profiles/${st.pid}/progress`);
    if (r.status === 404) { st.pid = null; st.nick = null; keep(); return; }
    if (r.status !== 200) return;
    let recent = 0; try { recent = +sessionStorage.getItem('ka.swap') || 0; } catch (e) {}
    if (Date.now() - recent <= 15000) { lastSent = JSON.stringify({ fp: r.body.fp, data: r.body.data }); return; }
    const mine = !owner() || owner() === st.pid;
    if (r.body.data && (!mine || fpOf(r.body.data) > fpOf(S0))) return swapIn(r.body.data);
    if (!mine) return swapIn({ fp: 0 });
    const data = clean(S0);
    if (r.body.data && JSON.stringify(data) === JSON.stringify(r.body.data)) { lastSent = JSON.stringify({ fp: fpOf(data), data }); return; } // 같으면 쓰지 않는다
    await push();
  }

  async function refresh() {
    const r = await req('GET', '/me');
    if (r.status !== 200) return null;
    st.email = r.body.email; st.admin = !!r.body.admin; st.paid = !!r.body.paid; st.notify = r.body.notify || null; st.report = r.body.report || null; st.nopw = !!r.body.nopw;
    if (st.pid && !r.body.profiles.some(p => p.id === st.pid)) { st.pid = null; st.nick = null; }
    keep();
    if (setQa() && S0) { reloading = true; location.reload(); } // 어드민·정식판 판정이 바뀌었으면 캠프를 다시 그린다
    return r.body;
  }

  // 검수 링크는 폐기했다(회장 1/2 '어드민인 나만 전체'). 옛 링크로 열면 #qa= 꼬리만 주소창·방문 기록에서 지우고 평소처럼 연다
  function dropQaHash() {
    if (!/(?:^#|&)qa=/i.test(location.hash)) return;
    const u = new URL(location.href);
    u.hash = u.hash.replace(/(^#|&)qa=[^&]*/i, '$1').replace(/^#&/, '#').replace(/&$/, '').replace(/^#$/, '');
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
  }

  // ---- 대자보(전체 기록판, 서버 0020, 회장 1/3) — 로그인·계정과 무관. 한 기기에 게임별 한 줄, 늘 자기 최고 기록. 올라가는 것 = 대자보 전용 난수·별명·기록뿐 ----
  //   Account.wall.on()               → true|false  대자보를 보일까(앱판 APP_SHELL 은 늘 false). on(false) 끄기 · on(true) 켜기 — 보호자 칸 스위치, 이 기기에만 저장
  //   Account.wall.nick()             → Promise {nick, ko, en, own}  이 기기 별명(처음 한 번 무작위로 고르고 이 기기에 저장). own = 직접 지은 별명인가
  //   Account.wall.nick('번개토끼')    → 직접 지은 별명으로(2~10자 한글·영문·숫자, 숫자 네 개 이상 이어지면 안 됨). 안 되는 말 = Error('bad_nick'). 이미 올라간 내 줄의 별명도 바로 바뀐다
  //   Account.wall.nick(true)         → 자동 별명으로 다시 뽑기(직접 지은 별명은 지워진다)
  //   Account.wall.post('b', 7.31)     → Promise {rank, over, value}   'b' 폭탄 만들기 = 초(0.3~360, 0.01초까지) · 'h' 장비 박자 = 점수(0~1000 정수). value = 내 줄에 남은 최고 기록. over = true 면 5,000등 밖
  //   Account.wall.list('b')          → Promise [{rank, nick, ko, en, value, day, me}]  위 50줄, 한 사람 한 줄(b 는 짧은 순, h 는 높은 순). me = 이 기기의 줄
  //   실패 = Error(코드): off(꺼짐·앱판·저장이 막힌 브라우저) · bad_game · bad_score · bad_nick · slow_down(같은 인터넷에서 1분 20번 넘음) · busy · net
  const WK = 'kidsgame.wall';
  const wallGet = () => { try { const o = JSON.parse(localStorage.getItem(WK) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const wallPut = o => { try { localStorage.setItem(WK, JSON.stringify(Object.assign(wallGet(), o))); } catch (e) {} };
  const wallCall = (method, path, json) => fetch(API + path, { method, headers: json ? { 'content-type': 'application/json' } : {}, body: json ? JSON.stringify(json) : undefined })
    .catch(() => { throw new Error('net'); })
    .then(r => r.json().catch(() => ({})).then(j => { if (!r.ok) throw new Error(j.error || 'net'); return j; }));
  let nickList = null, nickNow = null; /* nickNow = {n 번호, name 직접 지은 별명|null} */
  let wq = Promise.resolve(); /* 올리기·별명 바꾸기는 한 줄로 — 겹치면 새 줄이 옛 별명으로 생긴다 */
  const inLine = f => { const p = wq.then(f); wq = p.catch(() => {}); return p; };
  const wallKey = () => { /* 대자보 전용 난수 — 계정·기기 번호와 무관. 저장이 막힌 브라우저면 null(열 때마다 새 줄이 생기지 않게) */
    const ok = k => /^[0-9a-f]{32}$/.test(k || ''), k0 = wallGet().key; if (ok(k0)) return k0;
    try { wallPut({ key: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('') }); } catch (e) {}
    const k = wallGet().key; return ok(k) ? k : null;
  };
  const toWall = (g, v) => g === 'b' ? Math.round(v * 100) : v, fromWall = (g, v) => g === 'b' ? v / 100 : v;
  const Wall = {
    on(v) { if (window.APP_SHELL) return false; if (typeof v === 'boolean') wallPut({ off: v ? 0 : 1 }); return !wallGet().off; },
    nick(v) {
      if (!Wall.on()) return Promise.reject(new Error('off'));
      return (nickList ? Promise.resolve(nickList) : wallCall('GET', '/wall/nicks').then(j => (nickList = j.list))).then(L => {
        const w = wallGet(), old = Number.isInteger(w.nick) || !nickNow ? { n: w.nick, name: typeof w.name === 'string' ? w.name : null } : nickNow, /* 저장된 것이 먼저(다른 탭에서 바꿨을 수 있다), 저장이 막힌 브라우저만 기억한 것 */ has = Number.isInteger(old.n) && !!L[old.n];
        const out = m => ({ nick: m.n, ko: m.name || L[m.n].ko, en: m.name || L[m.n].en, own: !!m.name });
        const keep = m => { wallKey(); nickNow = m; wallPut({ nick: m.n, name: m.name }); return out(m); };
        const roll = () => { let n; do n = Math.floor(Math.random() * L.length); while (n === old.n); return n; };
        if (v !== true && typeof v !== 'string') return has && w.key ? out(nickNow = old) : keep(has ? old : { n: roll(), name: null });
        const m = { n: v === true || !has ? roll() : old.n, name: v === true ? null : v }, key = wallKey();
        if (!key) throw new Error('off');
        return inLine(() => wallCall('POST', '/wall/nick', { key, nick: m.n, name: m.name }).then(j => { wallPut({ id: j.id }); return keep({ n: m.n, name: m.name === null ? null : j.ko }); }));
      });
    },
    post(game, value) {
      return inLine(() => Wall.nick().then(me => { const key = wallKey(); if (!key) throw new Error('off'); return wallCall('POST', '/wall', { game, score: toWall(game, value), key, nick: me.nick, name: me.own ? me.ko : null, ...(String(wallGet().old || '').includes(game) ? { old: 1 } : {}) }); })
        .then(j => { const o = wallGet().old; wallPut({ id: j.id, ...(o ? { old: String(o).replace(game, '') } : {}) }); return { rank: j.rank, over: !!j.over, value: fromWall(game, j.score) }; }));
    },
    list(game) { return Wall.on() ? wallCall('GET', '/wall?game=' + encodeURIComponent(game)).then(j => { const w = wallGet(), id = w.id; return j.list.map(r => { const me = !!id && r.id === id, own = me && typeof w.name === 'string' ? w.name : ''; return { rank: r.rank, nick: me ? w.nick : r.nick, ko: own || r.ko, en: own || r.en, value: fromWall(game, r.score), day: r.day, me }; }); /* 목록은 서버가 60초 기억한다 — 방금 지은 내 별명은 바로 보이게 */ }) : Promise.reject(new Error('off')); },
  };
  const Account = {
    init(S, save) {
      S0 = S; save0 = save || (() => {});
      { const w = wallGet(); if (Number.isInteger(w.nick) && !w.key && !w.old) { if (S && S.wsent) S.wsent = {}; wallPut({ old: 'bh' }); } } /* 1/3 새 대자보로 바뀐 뒤 첫 번 — 기록을 다시 올려, 서버가 옮겨 둔 옛 줄을 이 기기 줄로 이어받게(old) */
      if (!tBase) try { tBase = tNow(); } catch (e) {} // 누적 기준선(메모리만) — 이 화면을 연 때의 값
      try { setQa(); } catch (e) {}
      const rk = (() => { try { return reportKey(); } catch (e) { return null; } })();
      if (rk) { confirmReport(rk).then(() => Account.init(S, save), () => Account.init(S, save)); return; }
      try { dropQaHash(); } catch (e) {}
      const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; };
      const tag = (() => { try { return payTag(); } catch (e) { return null; } })() || ss('ka.pay');
      if (tag) ss('ka.pay', tag); // 판정이 바뀌어 새로 고쳐도 결과 한 줄은 보이게
      if (!visited) { visited = true; hit('visit', ''); devSend(true); } // 한 번 열 때 1회(리포트 확인 뒤 init 을 다시 불러도 1회) · 기기 연 날
      if (!ticking) { // 나중에 로그인해도 돌도록 로그인 여부와 무관하게 한 번 건다(안에서 로그인·아이를 확인)
        ticking = true;
        addEventListener('pagehide', () => { pushQuiet(true); devSend(false); });
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { pushQuiet(true); devSend(false); } });
        ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => { act = Date.now(); }, { capture: true, passive: true }));
        setInterval(() => { tick(); devTick(); }, 15000);
        setInterval(() => { if (document.visibilityState === 'visible') devSend(false); }, 300000);
      }
      if (!authed()) { ss('ka.pay', null); return; }
      refresh().then(me => {
        if (reloading) return;
        if (tag) { ss('ka.pay', null); try { ui(undefined, PAYMSG[tag]); } catch (e) {} } // 결과를 보호자 화면에 한 줄로
        return me && pull();
      }).catch(() => {});
    },
    onSave(S) {
      if (S) S0 = S;
      if (!authed() || !st.pid || swapping) return;
      if (!timer) timer = setTimeout(() => { timer = 0; pushQuiet(false); }, WAIT); // 미루지 않고 1분에 한 번(계속 저장해도 1분 뒤엔 올라간다)
    },
    hit(name, place) { if (name === 'start') started = true; if (['visit', 'start', 'ask', 'show', 'gate', 'card', 'send', 'share', 'grad', 'clear', 'quit', 'bomb', 'ticket', 'open', 'hand'].includes(name)) hit(name, place); }, /* open = 정식판 안내 엶 · hand = 부모님께 보여 주기 누름(0019, 자리 이름 docs/hit-places-20270102.md) */ // card = 부모 화면에 자랑 카드 보임 · send = 보내기 누름(place boss·floor, 0008) · share = 친구에게 보여 주기(place gear·mon·bomb·beat·tier, 0009)
    report() { return !reportFlag ? 'off' : authed() && (st.report || st.admin) ? 'done' : 'todo'; }, // 'off' 리포트 꺼짐 · 'todo' 켜짐+이 집은 아직 안 받음 · 'done' 받는 중(어드민도 done) — 'todo' 면 게임이 큰 단추 → notify(place) // 게임: enter() 'start' · 부모님께 'ask'·'show'·'gate' (place = boss·lock·floor·parent)
    notify(place) { ntfPlace = typeof place === 'string' ? place : ''; hit('apply', ntfPlace); /* 신청 누름은 여기서 센다 — 게임은 자리만 준다 */ try { ui(reportFlag ? 'report' : 'notify'); } catch (e) {} }, // 리포트가 켜지면 같은 등록 칸(이메일 하나 + 선택 소식)
    moment(kind) { try { card(kind); } catch (e) {} }, // 게임: 대장을 이김 'boss' · 층을 깸 'floor' — 리포트 카드 뜨는 때(켜져 있을 때만) // 정식판이 나오면 알려 주세요(부모 확인 뒤). 계정 없으면 가입부터
    isAdmin() { return authed() && !!st.admin; },
    isPaid() { return authed() && !!(st.paid || st.admin); }, // 정식판(어려움·악몽·지옥). 게임 잠금 = S.paid || S.qa
    open() { try { ui(); } catch (e) {} },
    /* 정식판 안내 화면(게임)의 값·구매 단추(kids-game 1/2 10:58). price() → Promise<그 나라 돈 글자 | null>: null = 단추를 두지 않는다(결제 꺼짐·앱판·로그인 전·이미 정식판·값을 못 받음).
       Paddle.js 는 price()·buy() 를 부를 때 처음 불러온다. buy() → Promise<'open' 결제창 열림 | 'login' 보호자 칸을 열었음(로그인 전) | 'paid' 이미 정식판 | 'off' 결제 꺼짐·앱판>.
       로그인 없이 사는 길은 docs/paddle-sandbox-20270102.md 검토 절 결정 뒤 — 그때도 이 두 이름은 그대로 둔다 */
    dayFree() { return dayP; }, // 하루 무료 범위(회장 1/2) → Promise<{ on: 0|1, n: 하루 몫, first: 첫날 몫 } | null> — 서버 Worker 설정(DAY_FREE·DAY_N·DAY_FIRST)
    async price() { try { const pay = await payNow(); if (!pay) return null; if (pay.provider !== 'paddle') return `${Number(pay.price).toLocaleString('ko-KR')}원`; return await paddlePrice(pay); } catch (e) { return null; } },
    async buy(from) { /* from = 구매 안내를 연 자리(docs/hit-places-20270102.md) — 주문에 적는다 */
      if (window.APP_SHELL) return 'off';
      if (!authed()) { try { sessionStorage.setItem('ka.from', typeof from === 'string' ? from : ''); } catch (e) {} try { ui(); } catch (e) {} return 'login'; } /* 가입·새로고침 뒤 계정 창에서 사도 처음 안내를 연 자리를 잃지 않게 */
      const me = await req('GET', '/me').catch(() => null); /* me.status 가 200 이 아니면 아래에서 off */
      if (me && me.status === 200 && me.body.paid) return 'paid';
      const pay = me && me.status === 200 && me.body.pay && me.body.pay.on ? me.body.pay : null; if (!pay) return 'off';
      const msg = { textContent: '' };
      try { await (pay.provider === 'paddle' ? buyPaddle(pay, msg, from) : buyKcp(msg, from)); } catch (e) { msg.textContent = '결제를 시작하지 못했어요. 잠시 뒤 다시 해 주세요'; } /* 네트워크가 끊겨도 게임에 예외를 던지지 않는다(독립 검토 1/2) */
      if (msg.textContent) { try { ui(undefined, msg.textContent); } catch (e) {} return 'off'; } /* 시작 못 했으면 보호자 칸에 까닭을 보인다 */
      return Account.isPaid() ? 'paid' : 'open'; /* 주문 409(이미 정식판) → refresh 뒤 paid */
    },
    wall: Wall, /* 대자보(전체 기록판) — 위 Wall 설명 */
    _state: () => ({ ...st, token: st.token ? '***' : null }), // 시험용(토큰 값은 내보내지 않음)
  };
  window.Account = Account;

  /* ---------- 보호자 화면 ---------- */
  const ERR = { email_taken: '이미 가입된 이메일이에요', bad_email: '이메일을 다시 확인해 주세요', bad_password: '비밀번호는 8자 이상이에요', need_agree: '동의에 체크해 주세요', bad_login: '이메일 또는 비밀번호가 달라요', locked: '여러 번 틀려서 15분 동안 잠겼어요', max_profiles: '아이는 3명까지 만들 수 있어요', bad_nick: '별명은 1~12자로 써 주세요' };
  const say = r => ERR[r && r.body && r.body.error] || '잠시 뒤 다시 해 주세요';
  const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); for (const k of [].concat(kids)) if (k != null) e.append(k); return e; };

  function css() {
    if (document.getElementById('ka-css')) return;
    document.head.append(el('style', { id: 'ka-css', textContent: `
.ka-wrap{position:fixed;inset:0;z-index:90;background:#0d0a1ccc;display:grid;place-items:center;padding:16px;font-family:inherit}
.ka{width:min(100%,380px);max-height:100%;overflow:auto;background:#221d38;color:#fff;border-radius:20px;padding:18px 16px 16px;box-shadow:0 6px 0 #15112a,inset 0 1px 0 #ffffff22;position:relative}
.ka h2{margin:0 0 12px;font-size:20px;color:#ffe27a;text-align:center}
.ka p{margin:4px 0 10px;font-size:14px;opacity:.85;text-align:center}
.ka input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px 14px;font-size:17px;border-radius:12px;border:2px solid #4a4272;background:#15112a;color:#fff;user-select:text;-webkit-user-select:text}
.ka label{display:flex;gap:8px;align-items:flex-start;font-size:14px;margin:2px 0 12px;line-height:1.35}
.ka label input{width:22px;height:22px;margin:0;flex:none}
.ka button{display:block;width:100%;min-height:52px;margin:0 0 10px;border:0;border-radius:14px;font:inherit;font-size:17px;font-weight:900;color:#fff;background:linear-gradient(#8f7dff,#5b45d6);box-shadow:0 4px 0 #2c1f7a}
.ka button:active{transform:translateY(3px);box-shadow:0 1px 0 #2c1f7a}
.ka button.ka-sub{background:linear-gradient(#3a335c,#2c2648);box-shadow:0 3px 0 #1c1736;font-size:15px;min-height:46px;color:#d8d2ff}
.ka button.ka-on{background:linear-gradient(#ffe27a,#ffb02e);box-shadow:0 4px 0 #b87a00;color:#3a2a00}
.ka .ka-x{position:absolute;right:10px;top:10px;width:44px;min-height:44px;margin:0;padding:0;font-size:20px;background:#3a335c;box-shadow:none}
.ka .ka-tabs{display:flex;gap:8px;margin:0 46px 12px 0}.ka .ka-tabs button{margin:0}
.ka .ka-row{display:flex;gap:6px}.ka .ka-row button{margin-bottom:10px}.ka .ka-row .ka-sub{flex:0 0 76px}
.ka .ka-msg{min-height:20px;color:#ffb4c4;font-size:14px;text-align:center;margin:0 0 8px}
.ka .ka-fine{font-size:12.5px;opacity:.7;line-height:1.45}.ka .ka-paid{color:#ffd23f;font-weight:900;opacity:1}
.ka h3{font-size:15px;margin:14px 0 6px}.ka .ka-t{width:100%;border-collapse:collapse;font-size:13.5px;margin-bottom:6px}.ka .ka-t th,.ka .ka-t td{padding:3px 6px;border-bottom:1px solid #ffffff22;text-align:right}.ka .ka-t th:first-child,.ka .ka-t td:first-child{text-align:left}
.ka .ka-tag{display:inline-block;background:#ffd23f;color:#3a2a00;border-radius:99px;padding:1px 8px;font-size:12px;font-weight:900;margin-left:6px}
.ka.ka-h{width:min(100%,360px);box-sizing:border-box;padding:12px 14px 8px;background:#f6e7c1;color:#3b2408;border:5px solid #4a2c12;border-radius:16px;box-shadow:0 6px 0 #2e1a09}
.ka-h .ka-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 2px 8px}.ka-h .ka-hd>div{min-width:0}.ka-h h2{margin:0;font-size:20px;line-height:1.2;color:#3b2408;text-align:left}.ka-h .ka-hd small{display:block;font-size:13px;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ka.ka-h .ka-x{position:static;flex:none;width:44px;height:44px;min-height:44px;border-radius:50%;background:#3b24081f;color:#3b2408;font-size:18px}
.ka-wrap:has(.ka-h){padding:10px}.ka-h .ka-msg{min-height:0;margin:0;color:#b02a1a;font-weight:800;font-size:13px;line-height:1.3;text-align:left;word-break:keep-all}.ka-h .ka-hd small:has(+.ka-msg:not(:empty)){display:none}
.ka-h .ka-c{background:#fff8e2;border:2px solid #3b240826;border-radius:14px;padding:1px 12px 10px;margin:0 0 8px}.ka-h .ka-c:has(>.ka-buy){padding-top:10px}.ka-h .ka-c.ka-ls{padding:0 12px}.ka-h .ka-c p{margin:2px 0 8px;text-align:left;word-break:keep-all}.ka-h .ka-c p:last-child{margin:8px 0 0}
.ka-h .ka-ct{display:flex;align-items:center;justify-content:space-between;min-height:36px;font:900 14px sans-serif}.ka-h .ka-ct span{opacity:.7}
.ka-h .ka-kids{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}
.ka.ka-h button{width:auto;min-height:44px;margin:0;box-shadow:none;color:#3b2408;background:none;font-family:inherit}.ka.ka-h button:active{transform:none;opacity:.6}
.ka.ka-h button.ka-k{max-width:100%;padding:0 14px;border:2px solid #3b240833;border-radius:12px;background:#fff;font-size:16px;overflow-wrap:anywhere}.ka.ka-h button.ka-k.on{background:#ffd23f;border-color:#b87a00}
.ka-h .ka-in{display:flex;gap:8px}.ka-h .ka-in[hidden]{display:none}.ka.ka-h input{margin:0;min-width:0;flex:1;height:44px;padding:0 12px;font-size:16px;border:2px solid #3b240833;background:#fff;color:#3b2408}.ka-h input::placeholder{color:#3b240899}
.ka.ka-h button.ka-s{flex:none;padding:0 16px;border-radius:12px;background:#3b2408;color:#fff8e2;font-size:15px}
.ka.ka-h button.ka-tx{padding:0 8px;font-size:13.5px;font-weight:700;text-decoration:underline;text-underline-offset:3px;opacity:.8}
.ka.ka-h button.ka-l{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;padding:5px 0;border-radius:0;text-align:left}.ka.ka-h button.ka-l+button.ka-l{border-top:1.5px solid #3b24081c}
.ka-h .ka-l b{font-size:16px;font-weight:800}.ka-h .ka-l small{display:inline-block;margin-left:7px;font-size:13px;font-weight:600;opacity:.7}
.ka-h .ka-sw{flex:none;width:46px;height:28px;border-radius:14px;background:#3b240838;position:relative;transition:background .15s}.ka-h .ka-sw::after{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0004;transition:left .15s}.ka-h .ka-sw.on{background:#2f9e44}.ka-h .ka-sw.on::after{left:21px}
.ka-h .ka-g{font-style:normal;font-size:18px;opacity:.5;transition:transform .15s}.ka-h .ka-g.on{transform:rotate(90deg)}
.ka-h .ka-pw{padding:0 0 12px}.ka.ka-h .ka-pw>input{margin:0 0 8px}
.ka.ka-h button.ka-buy{width:100%;min-height:50px;border-radius:14px;background:linear-gradient(#ffe27a,#ffb02e);box-shadow:0 4px 0 #b87a00;font-size:17px}.ka-h .ka-c .ka-fine{font-size:12px;line-height:1.4}
.ka-h .ka-paid{color:#8a5200;margin:0 0 8px}.ka-h .ka-ft{display:flex;justify-content:center;gap:14px}` }));
  }

  function ui(view, note) {
    css();
    document.querySelector('.ka-wrap')?.remove();
    const box = el('div', { className: 'ka' });
    const wrap = el('div', { className: 'ka-wrap' }, box);
    wrap.addEventListener('click', e => { if (e.target === wrap) wrap.remove(); });
    box.append(el('button', { className: 'ka-x', textContent: '✕', ariaLabel: '닫기', onclick: () => wrap.remove() }));
    const msg = el('div', { className: 'ka-msg', textContent: note || '' });
    const busy = async (btn, fn) => { if (btn.disabled) return; btn.disabled = true; msg.textContent = ''; try { await fn(); } catch (e) { msg.textContent = '인터넷 연결을 확인해 주세요'; } finally { btn.disabled = false; } };
    document.body.append(wrap);
    if (view === 'rcard') return cardView(box, msg);
    if (view === 'rgate') return gateView(box, msg);
    if (view === 'report' && reportFlag) return reportView(box, msg, busy);
    if (!authed()) return logInView(box, msg, busy, view === 'signup' || view === 'notify', view === 'notify' || view === 'nlogin');
    if (view === 'notify') return notifyView(box, msg, busy);
    if (view === 'stats' && st.admin) return statsView(box, msg);
    return homeView(box, msg, busy);
  }

  // 슈퍼 어드민 이용 숫자(서버가 어드민 판정). 열 때 한 번만 받아 온다 — 자동 새로고침 없음
  async function statsView(box, msg) {
    box.append(el('h2', { textContent: '이용 숫자' }), msg);
    const back = el('button', { className: 'ka-sub', textContent: '← 보호자 화면', onclick: () => ui() });
    let r; try { r = await req('GET', '/admin/stats'); } catch (e) { r = null; }
    if (!r || r.status !== 200) { msg.textContent = r ? say(r) : '인터넷 연결을 확인해 주세요'; box.append(back); return; }
    const d = r.body, T = ['보통', '어려움', '악몽', '지옥'], pct = x => x.eligible ? `${Math.round(x.back / x.eligible * 100)}% (${x.back}/${x.eligible})` : '아직 없음';
    const names = (() => { try { return Object.fromEntries(PACKS.map(q => [q.id, q.name])); } catch (e) { return {}; } })(); /* 게임 전역 PACKS */
    const row = (...c) => el('tr', {}, c.map(x => el('td', { textContent: String(x) })));
    const table = (head, rows) => el('table', { className: 'ka-t' }, [el('tr', {}, head.map(x => el('th', { textContent: x }))), ...rows]);
    const sec = (t, ...c) => box.append(el('h3', { textContent: t }), ...c);
    const dvc = d.devices || {}, rate = (a, b) => b ? `${Math.round(a / b * 100)}%` : '-';
    sec('기기(로그인 무관)', el('p', { textContent: `누적 기기 ${dvc.total || 0} · 오늘 새 기기 ${dvc.new || 0} · 오늘 연 기기 ${dvc.open || 0} (플레이 ${dvc.play || 0}) · 주간 재방문 기기 ${dvc.back7 || 0}` }),
      el('p', { textContent: `오늘 평균 플레이 ${dvc.avg_min || 0}분 · 가장 긴 연속 평균 ${dvc.avg_run || 0}분 (최고 ${dvc.max_run || 0}분) · 리포트 카드 ${dvc.card || 0} → 등록 ${dvc.reg || 0} (${rate(dvc.reg || 0, dvc.card || 0)})` }),
      (dvc.by_src || []).length ? table(['경로', '기기', '7일 재방문', '7일 평균 분', '카드', '등록'], dvc.by_src.map(x => row(x.src, x.devices, x.back7, x.min7 ?? '-', x.card, x.reg))) : el('span'));
    sec('가정·아이', el('p', { textContent: `가정 ${d.families} · 아이 ${d.kids} · 새 가입 오늘 ${d.signups.day} · 7일 ${d.signups.d7} · 30일 ${d.signups.d30}` }));
    const hv = d.hits, rt = (a, b) => b ? `${Math.round(a / b * 100)}%` : '-';
    sec('오늘 방문 → 첫 판', el('p', { textContent: `방문 ${hv.visit} → 첫 판 ${hv.start} (${rt(hv.start, hv.visit)}) · 로그인 무관` }),
      hv.by_src.length ? table(['경로', '방문', '첫 판'], hv.by_src.map(x => row(x.src || '(표시 없음)', x.visit, x.start))) : el('span'));
    const PL = { boss: '대장 앞', lock: '잠긴 단계', floor: '층 끝', parent: '보호자 단추', '-': '(자리 없음)' };
    sec('오늘 부모님께 → 알림', el('p', { textContent: `물어보기 ${hv.ask || 0} → 보여 주기 ${hv.show || 0} → 부모 확인 ${hv.gate || 0} → 알림 신청 ${hv.notify || 0} · 지금 알림 받는 가정 ${d.notify_on || 0}` }),
      (hv.ask_by || []).length ? table(['자리', '물어보기', '보여 주기', '부모 확인', '알림'], hv.ask_by.map(x => row(PL[x.place] || x.place, x.ask, x.show, x.gate, x.notify))) : el('span'),
      el('p', { className: 'ka-fine', textContent: `오늘 가입 첫 판 전 ${(hv.signup_by || {}).pre || 0} · 첫 판 뒤 ${(hv.signup_by || {}).post || 0}` }),
      el('p', { className: 'ka-fine', textContent: `자랑 카드 보임 ${hv.card || 0} · 보내기 ${hv.send || 0} (대장 ${(hv.share_by || {}).boss?.card || 0}/${(hv.share_by || {}).boss?.send || 0} · 층 ${(hv.share_by || {}).floor?.card || 0}/${(hv.share_by || {}).floor?.send || 0}) · src=share 방문 ${hv.share_visit || 0} → 시작 ${hv.share_start || 0}` }));
    const CT = { header: '맨 위', hero: '첫 화면', full: '정식판 구역', bottom: '맨 아래', other: '그 밖' }, cb = hv.cta_by || {};
    sec('오늘 랜딩(blomath.com)', el('p', { textContent: `열람 ${hv.land || 0} → 정식판 구역 봄 ${hv.land_full || 0} · 게임 단추 누름 ${hv.land_cta || 0} (${rt(hv.land_cta || 0, hv.land || 0)})` }),
      (hv.land_cta || 0) ? el('p', { className: 'ka-fine', textContent: Object.keys(CT).filter(k => cb[k]).map(k => `${CT[k]} ${cb[k]}`).join(' · ') }) : el('span'));
    sec('하루 플레이(최근 30일)', d.days.length ? table(['날짜', '아이', '1명당 분'], d.days.map(x => row(x.day.slice(5), x.kids, x.avg_min))) : el('p', { textContent: '아직 없음' }));
    sec('다시 온 아이', el('p', { textContent: `1일 안 ${pct(d.return.d1)} · 7일 안 ${pct(d.return.d7)} · 30일 안 ${pct(d.return.d30)}` }));
    const packs = Object.entries(d.packs);
    sec('도달(아이 수)', packs.length ? table(['곳', ...T], packs.map(([id, p]) => row(names[id] || id, ...p.tiers))) : el('p', { textContent: '아직 없음' }),
      ...packs.map(([id, p]) => el('p', { className: 'ka-fine', textContent: `${names[id] || id} 보통 층: ` + p.levels.map((n, i) => `${i + 1}층 ${n}`).join(' · ') })));
    sec('들어온 경로(가정)', d.sources.length ? table(['경로', '가정'], d.sources.map(x => row(x.src || '(표시 없음)', x.n))) : el('p', { textContent: '아직 없음' }));
    let dl; try { dl = await req('GET', '/admin/daily'); } catch (e) { dl = null; }
    const dd = dl && dl.status === 200 ? dl.body.days : [];
    sec('매일 기록(00:05 에 전날 것)', dd.length ? table(['날짜', '가정', '아이', '플레이', '분', '기기', '재방문', '기기 분', '랜딩', '단추', '방문', '첫 판'], dd.slice(0, 14).map(x => row(x.day.slice(5), x.families, x.kids, x.play.kids, x.play.avg_min, x.devices?.open ?? '-', x.devices?.back7 ?? '-', x.devices?.avg_min ?? '-', x.hits.land ?? '-', x.hits.land_cta ?? '-', x.hits.visit, x.hits.start))) : el('p', { textContent: '아직 없음(첫 기록은 오늘 밤 00:05)' }));
    const csv = el('button', { className: 'ka-sub', textContent: '매일 기록 CSV 받기' });
    csv.onclick = async () => { try { const r = await fetch(API + '/admin/daily.csv', { headers: { authorization: 'Bearer ' + st.token } }); if (!r.ok) throw 0; const a = el('a', { href: URL.createObjectURL(await r.blob()), download: 'block-adventure-daily.csv' }); document.body.append(a); a.click(); a.remove(); } catch (e) { msg.textContent = '받지 못했어요'; } };
    if (dd.length) box.append(csv);
    box.append(el('p', { className: 'ka-fine', textContent: '어드민 계정과 그 아이는 빠져 있어요. 로그인 안 한 이용은 방문·첫 판 횟수만 있어요(아이 정보 없음).' }), back);
  }

  // ntf = '정식판 알림' 흐름: 가입에 [선택] 소식 받기 체크를 더하고, 로그인하면 알림 화면으로 간다
  function logInView(box, msg, busy, isSignup, ntf) {
    box.append(el('div', { className: 'ka-tabs' }, [
      el('button', { className: isSignup ? 'ka-sub' : 'ka-on', textContent: '로그인', onclick: () => ui(ntf ? 'nlogin' : 'login') }),
      el('button', { className: isSignup ? 'ka-on' : 'ka-sub', textContent: '가입', onclick: () => ui(ntf ? 'notify' : 'signup') }),
    ]));
    box.append(el('p', { textContent: ntf ? (isSignup ? '보호자 계정을 만들고 정식판 소식을 받아요. 아이 진도도 다른 기기에서 이어서 할 수 있어요.' : '로그인하고 정식판 소식을 신청해요') : isSignup ? '보호자 이메일로 만들어요. 아이 진도를 다른 기기에서도 이어서 할 수 있어요.' : '보호자 계정으로 로그인해요' }));
    const email = el('input', { type: 'email', placeholder: '이메일', autocomplete: 'email', inputMode: 'email' });
    const pw = el('input', { type: 'password', placeholder: isSignup ? '비밀번호 (8자 이상)' : '비밀번호', autocomplete: isSignup ? 'new-password' : 'current-password' });
    box.append(email, pw);
    const agree = el('input', { type: 'checkbox' });
    if (isSignup) box.append(el('label', {}, [agree, el('span', { textContent: '[필수] 보호자 본인이며 이용약관·개인정보 처리방침에 동의해요' })]));
    const ad = el('input', { type: 'checkbox' }); // 기본 해제 — 가입과 따로 고른다
    if (isSignup && ntf) box.append(el('label', {}, [ad, el('span', { textContent: '[선택] 정식판 출시·할인 소식을 이메일로 받을게요 (광고성 정보)' })]));
    box.append(msg);
    const go = el('button', { textContent: isSignup ? '가입하기' : '로그인' });
    go.onclick = () => busy(go, async () => {
      const r = isSignup
        ? await req('POST', '/signup', { email: email.value, password: pw.value, agree: agree.checked, src: srcTag(), ad: ntf ? ad.checked : false, place: ntfPlace, first: started || fpOf(S0 ? clean(S0) : clean(rd(GK).g02)) > 0 ? 'post' : 'pre' })
        : await req('POST', '/login', { email: email.value, password: pw.value });
      if (r.status !== 200 && r.status !== 201) { msg.textContent = say(r); return; }
      st = { token: r.body.token, email: r.body.user.email, admin: !!r.body.user.admin, paid: !!r.body.user.paid, notify: r.body.user.notify || null, pid: null, nick: null }; keep(); lastSent = '';
      if (setQa()) { /* 어드민이면 열림이 바로 보이게 아이 고르기 뒤 새로 고침 */ st.reloadAfter = 1; keep(); }
      if (ntf && isSignup && st.notify) return ui(undefined, notifyDone(st.notify)); // 처리 결과를 바로 알린다
      ui(ntf ? 'notify' : undefined);
    });
    box.append(go);
    if (reportFlag) box.append(el('button', { className: 'ka-sub', textContent: '비밀번호 없이 주간 리포트만 받기', onclick: () => askReport('panel') })); // 리포트 확인 링크로 들어온 계정의 다른 기기 로그인도 이 길(메일 링크)
  }
  // 수신 동의·철회 처리 결과(보낸 곳·날짜·내용)를 화면에 한 줄로
  const ymd = d => d ? `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일` : '';
  const notifyDone = d => `${ymd(d)} 정식판 소식 받기를 신청했어요 (보내는 곳: 유니크스타트)`;
  async function notifyView(box, msg, busy) {
    box.append(el('h2', { textContent: '정식판 소식' }), el('p', { textContent: st.email || '' }));
    try { await refresh(); } catch (e) {}
    if (st.notify) { box.append(el('p', { className: 'ka-paid', textContent: `${ymd(st.notify)}부터 소식을 받고 있어요` }), msg, el('button', { textContent: '좋아요', onclick: () => finish() })); return; }
    const ad = el('input', { type: 'checkbox' }); // 기본 해제
    box.append(el('label', {}, [ad, el('span', { textContent: '[선택] 정식판 출시·할인 소식을 이메일로 받을게요 (광고성 정보)' })]), msg);
    const go = el('button', { textContent: '알림 신청하기' });
    go.onclick = () => busy(go, async () => {
      if (!ad.checked) { msg.textContent = '받기에 체크해 주세요'; return; }
      const r = await req('POST', '/notify', { on: true, place: ntfPlace });
      if (r.status !== 200) { msg.textContent = say(r); return; }
      st.notify = r.body.notify; keep(); ui(undefined, notifyDone(r.body.notify));
    });
    box.append(go, el('button', { className: 'ka-sub', textContent: '다음에 할게요', onclick: () => finish() }));
  }
  /* ---------- 주간 리포트(2차, 서버가 켜 둔 때만 — /dev 응답 report) ---------- */
  const RK = 'kidsgame.rcard';
  function card(kind) { // 첫 대장 처치 또는 사흘째 연 날 중 먼저 → 닫으면 다음 층에서 한 번 더 → 그 뒤엔 보호자 칸에만
    if (!reportFlag || (authed() && (st.report || st.admin)) || document.querySelector('.ka-wrap')) return;
    const c = rd(RK), n = c.n || 0;
    if (n >= 2 || c.done) return;
    if (n === 0 ? !(kind === 'boss' || ((dv.days || 0) >= 3 && kind !== undefined)) : (kind !== 'floor' || Date.now() - (c.at || 0) < 120000)) return; // 두 번째는 다음 층(대장 바로 뒤 층 끝은 같은 순간이라 2분 띄움)
    c.n = n + 1; c.at = Date.now(); wr(RK, c); devSend(true, true);
    ui('rcard');
  }
  function cardView(box) {
    box.append(el('h2', { textContent: '보호자님께 보여 주세요' }), el('p', { textContent: '이번 주에 얼마나 했는지, 어디까지 갔는지 토요일 아침마다 메일로 알려 드려요.' }),
      el('button', { textContent: '보호자예요', onclick: () => ui('rgate') }), el('button', { className: 'ka-sub', textContent: '다음에 할게요', onclick: () => finish() }));
  }
  function gateView(box, msg) { // 보호자 확인: 두 자리 × 한 자리
    const a = 11 + Math.floor(Math.random() * 9), b = 3 + Math.floor(Math.random() * 7), v = a * b, ch = [v, v + 10, v - 10, v + b].sort(() => Math.random() - 0.5);
    box.append(el('h2', { textContent: '보호자 확인' }), el('p', { textContent: `${a} × ${b} = ?` }), msg,
      el('div', { className: 'ka-row' }, ch.map(x => el('button', { textContent: String(x), onclick: () => x === v ? askReport('card') : (msg.textContent = '다시 골라 주세요') }))));
  }
  function reportView(box, msg, busy) {
    box.append(el('h2', { textContent: '주간 리포트 받기' }), el('p', { textContent: '매주 토요일 오전 10시, 지난 한 주 플레이 시간·한 번에 가장 오래 한 시간·도달한 곳을 보내 드려요. 비밀번호는 나중에 만들어도 돼요.' }));
    const em = el('input', { type: 'email', placeholder: '이메일', autocomplete: 'email', value: st.email || '' }), need = el('input', { type: 'checkbox' }), ad = el('input', { type: 'checkbox' });
    box.append(em, el('label', {}, [need, el('span', { textContent: '[필수] 주간 리포트를 이메일로 받을게요' })]), el('label', {}, [ad, el('span', { textContent: '[선택] 새 단계·정식판 소식도 받을게요 (광고성 정보)' })]), msg);
    const go = el('button', { textContent: '등록 메일 받기' });
    go.onclick = () => busy(go, async () => {
      if (!need.checked) { msg.textContent = '[필수]에 체크해 주세요'; return; }
      const r = await req('POST', '/report/join', { email: em.value, report: true, ad: ad.checked, d: devId(), place: ntfPlace });
      if (r.status !== 200) { msg.textContent = say(r); return; }
      const c = rd(RK); c.done = 1; wr(RK, c);
      box.replaceChildren(el('h2', { textContent: '메일을 보냈어요' }), el('p', { textContent: `${em.value} 로 간 메일에서 '등록 마치기'를 누르면 끝나요. 메일이 안 보이면 스팸함도 봐 주세요.` }), el('button', { textContent: '좋아요', onclick: () => finish() }));
    });
    box.append(go, el('button', { className: 'ka-sub', textContent: '다음에 할게요', onclick: () => finish() }));
  }
  function reportKey() { // 메일 속 확인 링크: 주소 끝 #report=<32자>. 주소에서 바로 지운다
    const m = /[#&]report=([0-9a-f]{32})/.exec(location.hash || ''); if (!m) return null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    return m[1];
  }
  async function confirmReport(t) {
    const r = await req('POST', '/report/confirm', { t });
    if (r.status !== 200) { setTimeout(() => { try { ui(undefined, r.status === 410 ? '이미 썼거나 시간이 지난 링크예요' : say(r)); } catch (e) {} }, 300); return; }
    if (!(authed() && st.email === r.body.user.email)) { st = { token: r.body.token, email: r.body.user.email, admin: false, paid: !!r.body.user.paid, notify: r.body.user.notify || null, report: r.body.user.report, nopw: !!r.body.user.nopw, pid: null, nick: null }; lastSent = ''; }
    else st.report = r.body.user.report;
    keep(); const c = rd(RK); c.done = 1; wr(RK, c);
    setTimeout(() => { try { ui(undefined, '등록을 마쳤어요. 토요일 오전 10시에 첫 리포트가 가요'); } catch (e) {} }, 300);
  }
  function srcTag() { try { const m = /[?&](?:src|utm_source)=([a-z0-9_-]{1,40})/i.exec(location.search); return m ? m[1] : undefined; } catch (e) { return undefined; } }

  // 보호자 계정 창(회장 1/2 15:50 '버튼이 너무 많아'): 게임 보호자 칸(.pv)과 같은 틀 — 묶음 카드 + 줄 + 스위치. 큰 단추는 결제가 켜졌을 때 '정식판 열기' 하나뿐
  let noteT = null;
  async function homeView(box, msg, busy) {
    box.classList.add('ka-h');
    const x = box.querySelector('.ka-x'); x.remove();
    box.append(el('div', { className: 'ka-hd' }, [el('div', {}, [el('h2', {}, ['보호자', st.admin ? el('span', { className: 'ka-tag', textContent: '검수' }) : null]), el('small', { textContent: st.email || '' }), msg]), x])); /* 알림 글은 이메일 자리에 잠깐 — 아래 줄이 밀리지 않게 */
    clearTimeout(noteT); if (msg.textContent) { const t0 = msg.textContent; noteT = setTimeout(() => { if (msg.textContent === t0) msg.textContent = ''; }, 5000); } /* 방금 한 일 알림은 5초만 */
    let me = null;
    try { me = await refresh(); } catch (e) {}
    if (!authed()) return ui(); /* 세션이 끝났으면 로그인 화면으로 */
    if (!me) { msg.textContent = '인터넷 연결을 확인해 주세요'; }
    const profiles = (me && me.profiles) || [];
    const card = (...k) => { const c = el('div', { className: 'ka-c' }, k); box.append(c); return c; };
    const line = (label, small, end) => el('button', { className: 'ka-l' }, [el('span', {}, [el('b', { textContent: label }), small ? el('small', { textContent: small }) : null]), end]);
    const toggle = (label, small, on) => { const b = line(label, small, el('i', { className: 'ka-sw' + (on ? ' on' : '') })); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!on)); return b; };

    // 아이: 고르기 + 한 줄 추가. '고치기'를 누르면 고른 아이의 별명 바꾸기·지우기가 펼쳐진다
    if (me) {
      let edit = false;
      const list = el('div', { className: 'ka-kids' }), fold = el('div'), head = el('div', { className: 'ka-ct' }, el('span', { textContent: '어느 아이가 할까요?' }));
      const openEdit = p => {
        const nm = el('input', { value: p.nick, maxLength: 12, ariaLabel: '새 별명' }), sv = el('button', { className: 'ka-s', textContent: '저장' }), del = el('button', { className: 'ka-tx', textContent: '지우기' });
        sv.onclick = () => busy(sv, async () => { const r = await req('PATCH', `/profiles/${p.id}`, { nick: nm.value }); if (r.status !== 200) { msg.textContent = say(r); return; } if (p.id === st.pid) { st.nick = nm.value.trim(); keep(); } ui(); });
        del.onclick = () => { const n = prompt('지울 아이 별명을 그대로 써 주세요'); if ((n || '').trim() !== p.nick) return;
          busy(del, async () => { const r = await req('DELETE', `/profiles/${p.id}`); if (r.status !== 200) { msg.textContent = say(r); return; } if (p.id === st.pid) { st.pid = null; st.nick = null; keep(); } ui(); }); };
        fold.replaceChildren(el('div', { className: 'ka-in' }, [nm, sv, del]));
      };
      const chips = on => list.replaceChildren(...profiles.map(p => { const b = el('button', { className: 'ka-k' + ((edit ? on : st.pid) === p.id ? ' on' : ''), textContent: (!edit && p.id === st.pid ? '✓ ' : '') + p.nick }); b.onclick = () => edit ? (chips(p.id), openEdit(p)) : busy(b, () => choose(p)); return b; }));
      if (profiles.length) {
        const ed = el('button', { className: 'ka-tx', textContent: '고치기' });
        ed.onclick = () => { edit = !edit; ed.textContent = edit ? '닫기' : '고치기'; const p = profiles.find(q => q.id === st.pid) || profiles[0]; if (edit) { chips(p.id); openEdit(p); } else { chips(); fold.replaceChildren(); } if (addRow) addRow.hidden = edit; };
        head.append(ed);
      }
      let addRow = null;
      if (profiles.length < 3) {
        const nick = el('input', { placeholder: '아이 별명', maxLength: 12 }), add = el('button', { className: 'ka-s', textContent: '추가' });
        add.onclick = () => busy(add, async () => { const r = await req('POST', '/profiles', { nick: nick.value }); if (r.status !== 201) { msg.textContent = say(r); return; } await choose(r.body, true); });
        addRow = el('div', { className: 'ka-in' }, [nick, add]);
      }
      chips(); card(head, profiles.length ? list : null, fold, addRow);
    }

    if (me && me.paid) box.append(el('p', { className: 'ka-paid', textContent: '정식판 · 어려움·악몽·지옥이 열려 있어요' }));
    else if (me && me.pay && me.pay.on && !window.APP_SHELL) { /* 안드로이드 앱판(window.APP_SHELL)은 웹 결제 단추를 보이지 않는다 — appbuilder-kidsgame android-wrap 589a15c */
      const pad = me.pay.provider === 'paddle';
      const buy = el('button', { className: 'ka-buy', textContent: pad ? '정식판 열기' : `정식판 열기 · ${Number(me.pay.price).toLocaleString('ko-KR')}원` });
      if (pad) paddlePrice(me.pay).then(v => { if (v && buy.isConnected) buy.textContent = `정식판 열기 · ${v}`; }).catch(() => {});
      buy.onclick = () => busy(buy, () => { let from = ''; try { from = sessionStorage.getItem('ka.from') || ''; } catch (e) {} return pad ? buyPaddle(me.pay, msg, from || 'panel') : buyKcp(msg, from || 'panel'); });
      card(buy,
        el('p', { className: 'ka-fine', textContent: '디지털 콘텐츠라 결제 뒤 위 단계를 한 번이라도 하면 환불이 제한돼요. 하기 전에는 7일 안에 환불할 수 있어요.' }));
    }

    // 받기: 스위치가 곧 상태. 켜기는 동의를 받는 화면으로, 끄기는 바로
    if (me) {
      const nt = toggle('정식판 소식', '', me.notify);
      nt.onclick = () => me.notify ? busy(nt, async () => { const r = await req('POST', '/notify', { on: false }); if (r.status !== 200) { msg.textContent = say(r); return; } st.notify = null; keep(); ui(undefined, `${ymd(kday())} 정식판 소식 받기를 그만뒀어요 (보내는 곳: 유니크스타트)`); }) : (ntfPlace = '', hit('apply', 'panel'), ui('notify')); // 보호자 화면에서 신청 = 게임 자리 없음
      let rp = null;
      if (reportFlag) {
        rp = toggle('주간 리포트', '토요일 오전 10시', me.report);
        rp.onclick = () => me.report ? busy(rp, async () => { const r = await req('POST', '/report', { on: false }); if (r.status !== 200) { msg.textContent = say(r); return; } st.report = null; keep(); ui(undefined, '주간 리포트를 그만 받아요'); }) : askReport('panel');
      }
      card(nt, rp).classList.add('ka-ls');
    }

    // 비밀번호: 눌러야 펼쳐진다. 리포트 확인 링크로 만든 계정은 만들기, 나머지는 바꾸기(지금 비밀번호 확인)
    if (me && !st.admin) {
      const g = el('i', { className: 'ka-g', textContent: '▸' }), row = line(me.nopw ? '비밀번호 만들기' : '비밀번호 바꾸기', '', g), fold = el('div', { className: 'ka-pw', hidden: true });
      const old = me.nopw ? null : el('input', { type: 'password', placeholder: '지금 비밀번호', autocomplete: 'current-password' });
      const pw = el('input', { type: 'password', placeholder: me.nopw ? '비밀번호 (8자 이상)' : '새 비밀번호 (8자 이상)', autocomplete: 'new-password' }), sv = el('button', { className: 'ka-s', textContent: '저장' });
      sv.onclick = () => busy(sv, async () => { const r = await req('POST', '/password', { password: pw.value, old: old ? old.value : undefined }); if (!authed()) return ui(); if (r.status !== 200) { msg.textContent = r.status === 401 ? '비밀번호가 달라요' : say(r); return; } st.nopw = false; keep(); ui(undefined, me.nopw ? '비밀번호를 만들었어요' : '비밀번호를 바꿨어요'); });
      row.setAttribute('aria-expanded', 'false');
      row.onclick = () => { fold.hidden = !fold.hidden; g.classList.toggle('on', !fold.hidden); row.setAttribute('aria-expanded', String(!fold.hidden)); if (!fold.hidden) fold.scrollIntoView({ block: 'nearest' }); };
      fold.append(...[old, el('div', { className: 'ka-in' }, [pw, sv])].filter(Boolean));
      card(row, fold).classList.add('ka-ls');
    }

    const out = el('button', { className: 'ka-tx', textContent: '로그아웃' });
    out.onclick = () => busy(out, async () => { await pushQuiet(); await req('POST', '/logout').catch(() => {}); const was = Account.isPaid(); dropLocal(); if (was) location.reload(); else ui(); });
    const kill = el('button', { className: 'ka-tx', textContent: '계정 지우기' });
    kill.onclick = () => {
      const pw = me && me.nopw ? (confirm('계정과 아이 진도를 모두 지울까요?') ? '-' : '') : prompt('계정과 아이 진도를 모두 지워요. 비밀번호를 넣어 주세요'); if (!pw) return;
      busy(kill, async () => { const r = await req('DELETE', '/account', { password: pw }); if (!authed()) return ui(); if (r.status !== 200) { msg.textContent = r.status === 401 ? '비밀번호가 달라요' : say(r); return; } const was = Account.isPaid(); dropLocal(); setOwner(null); if (was) location.reload(); else ui(); });
    };
    box.append(el('div', { className: 'ka-ft' }, [st.admin ? el('button', { className: 'ka-tx', textContent: '이용 숫자', onclick: () => ui('stats') }) : null, out, kill]));
  }

  // 정식판 결제: 진도를 먼저 올리고 KCP 결제 화면으로 넘어간다. 돌아오면 주소 #pay=ok|cancel|fail|already
  async function buyKcp(msg, from) {
    await pushQuiet();
    const r = await req('POST', '/pay/kcp/order', { back: location.href.split('#')[0], ...origin(from) });
    if (r.status === 409) { await refresh(); return ui(); }
    if (r.status !== 201) { msg.textContent = '결제를 시작하지 못했어요. 잠시 뒤 다시 해 주세요'; return; }
    const f = el('form', { method: 'POST', action: r.body.action, acceptCharset: 'EUC-KR' }); /* KCP 결제 화면은 EUC-KR 로 읽는다 */
    for (const [k, v] of Object.entries(r.body.fields)) f.append(el('input', { type: 'hidden', name: k, value: v }));
    document.body.append(f); swapping = true; clearTimeout(timer); f.submit();
  }
  // Paddle(샌드박스 시험, 설계 docs/superpowers/specs/2027-01-02-paddle-design.md): 보호자 칸을 열 때만 Paddle.js 를 불러온다(아이 화면에서는 안 불러옴)
  let paddleP = null;
  async function payNow() { /* 게임 안내 화면용 결제 설정 — 로그인·켜짐·앱판 아님·아직 안 삼일 때만 */
    if (window.APP_SHELL || !authed()) return null;
    const r = await req('GET', '/me'); if (r.status !== 200 || r.body.paid || r.body.admin) return null;
    return r.body.pay && r.body.pay.on ? r.body.pay : null;
  }
  async function paddlePrice(pay) { /* 값은 Paddle 이 그 나라 돈으로 준 글자 그대로(코드에 숫자 없음) */
    const r = await (await paddleReady(pay)).PricePreview({ items: [{ priceId: pay.price_id, quantity: 1 }] });
    const v = r && r.data && r.data.details && r.data.details.lineItems && r.data.details.lineItems[0] && r.data.details.lineItems[0].formattedTotals && r.data.details.lineItems[0].formattedTotals.total;
    return typeof v === 'string' && v ? v : null;
  }
  function paddleReady(pay) {
    if (paddleP) return paddleP;
    paddleP = new Promise((ok, no) => {
      const go = () => { try { const P = window.Paddle; if (pay.env === 'sandbox') P.Environment.set('sandbox'); P.Initialize({ token: pay.token, eventCallback: paddleEvent }); ok(P); } catch (e) { paddleP = null; no(e); } };
      if (window.Paddle) return go();
      const sc = el('script', { src: 'https://cdn.paddle.com/paddle/v2/paddle.js', async: true });
      sc.onload = go; sc.onerror = () => { paddleP = null; no(new Error('paddle_js')); };
      document.head.append(sc);
    });
    return paddleP;
  }
  let paddleDone = null;
  function paddleEvent(ev) { /* 결제창이 끝나면 서버(웹훅)가 주문을 paid 로 바꿀 때까지 몇 번 다시 본다 — 바뀌면 refresh 가 캠프를 다시 그린다 */
    if (!ev || ev.name !== 'checkout.completed' || paddleDone) return;
    paddleDone = (async () => { for (let i = 0; i < 10; i++) { await new Promise(ok => setTimeout(ok, i ? 2000 : 800)); const me = await refresh().catch(() => null); if (me && me.paid) { try { window.Paddle.Checkout.close(); } catch (e) {} try { sessionStorage.setItem('ka.pay', 'ok'); } catch (e) {} if (!reloading) location.reload(); return; } } paddleDone = null; try { ui(undefined, PAYMSG.check); } catch (e) {} })();
  }
  async function buyPaddle(pay, msg, from) {
    await pushQuiet();
    const P = await paddleReady(pay).catch(() => null);
    if (!P) { msg.textContent = '결제를 시작하지 못했어요. 잠시 뒤 다시 해 주세요'; return; }
    const r = await req('POST', '/pay/paddle/order', { l: gameLang(), ...origin(from) });
    if (r.status === 409) { await refresh(); return ui(); }
    if (r.status !== 201) { msg.textContent = '결제를 시작하지 못했어요. 잠시 뒤 다시 해 주세요'; return; }
    P.Checkout.open({ items: [{ priceId: pay.price_id, quantity: 1 }], customer: { email: r.body.email }, customData: { oid: r.body.oid, l: r.body.l }, settings: { displayMode: 'overlay', locale: r.body.l, allowLogout: false } });
  }
  const PAYMSG = { ok: '정식판이 열렸어요!', cancel: '결제를 취소했어요', fail: '결제가 되지 않았어요. 돈은 나가지 않았어요', already: '이미 정식판이에요', check: '결제를 확인하고 있어요. 잠시 뒤 보호자 화면을 다시 열어 주세요' };
  function payTag() {
    const m = /(?:^#|&)pay=(ok|cancel|fail|already|check)(?=&|$)/.exec(location.hash);
    if (!m) return null;
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    return m[1];
  }

  // 아이 고르기: 지금 것 올리기 → 고른 것 받기. 진도가 더 많은 쪽을 쓴다(새 아이면 기기 진도를 처음 진도로)
  async function choose(p, fresh) {
    if (st.pid === p.id && !fresh) return finish();
    if (st.pid) { const r = await push(); if (r && r.status && r.status !== 200 && r.status !== 409) throw new Error('push'); }
    const o = owner(), localFp = fpOf(S0 ? clean(S0) : clean(rd(GK).g02));
    if (fresh) {
      st.pid = p.id; st.nick = p.nick; keep(); lastSent = '';
      if (!o) { await push(); return finish(); } // 아직 누구 것도 아닌 기기 진도 = 첫 아이 진도
      return finish(swapIn({ fp: 0 }));          // 다른 아이 진도가 있으면 새 아이는 처음부터
    }
    const prev = { pid: st.pid, nick: st.nick };
    st.pid = p.id; // req 가 이 값을 쓰지 않지만, 실패하면 되돌린다
    let r;
    try { r = await req('GET', `/profiles/${p.id}/progress`); } catch (e) { r = null; }
    if (!r || r.status !== 200) { st.pid = prev.pid; st.nick = prev.nick; keep(); throw new Error('get'); }
    st.nick = p.nick; keep(); lastSent = '';
    const mine = o === p.id || (!o && localFp >= fpOf(r.body.data)); // 출처가 없을 때만 더 많이 한 쪽
    if (!mine) return finish(swapIn(r.body.data || { fp: 0 }));
    await push(); finish();
  }
  function finish() {
    if (st.reloadAfter) { delete st.reloadAfter; keep(); location.reload(); return; }
    document.querySelector('.ka-wrap')?.remove();
  }
})();
