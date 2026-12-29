/* 보호자 계정·진도 이어 하기 (webbuilder-kidsgame, 설계: docs/superpowers/specs/2026-12-28-account-design.md)
   게임 쪽 연결: window.Account = { init(S, save), onSave(S), isAdmin(), isPaid(), open() } · 게임이 읽는 값 S.qa · S.paid
   - 계정이 없거나 오프라인이어도 게임은 그대로 돈다. 여기서 나는 오류는 전부 삼킨다.
   - 기기 저장: localStorage 'kidsgame.acct' = { token, email, admin, pid, nick }. 진도는 지금처럼 'kidsgame.v1'.g02
   - 슈퍼 어드민은 서버가 로그인 계정으로 판정한 값만 믿는다(S.qa). 올리는 진도·받은 진도에서 qa 는 뺀다. */
(() => {
  const API = window.ACCOUNT_API || 'https://block-adventure-api.migkjy.workers.dev';
  const AK = 'kidsgame.acct', GK = 'kidsgame.v1', OK = 'kidsgame.owner', WAIT = 10000;
  let S0 = null, save0 = () => {}, timer = 0, lastSent = '', swapping = false, reloading = false;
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
      if (r.status === 401 && st.token && path !== '/account') dropLocal(); // 세션이 끝났으면 로그아웃 상태로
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
    swapping = true; clearTimeout(timer);
    if (st.reloadAfter) { delete st.reloadAfter; keep(); } // 어차피 새로 고친다
    const o = rd(GK);
    if (o.g02) { o['g02.bak'] = o.g02; const ow = owner(); if (ow) o['g02.bak.' + ow] = o.g02; } // 아이별 칸에도 남겨 다음 바꿔 끼우기에 덮이지 않게
    o.g02 = Object.assign(clean(data), authed() && st.admin ? { qa: 1 } : {}, authed() && (st.paid || st.admin) ? { paid: 1 } : {});
    wr(GK, o); setOwner(st.pid);
    try { sessionStorage.setItem('ka.swap', String(Date.now())); } catch (e) {}
    location.reload();
  }

  async function push(keepalive) {
    if (!authed() || !st.pid || !S0 || swapping) return null;
    if (owner() && owner() !== st.pid) return null; // 다른 아이 진도는 올리지 않는다
    const data = clean(S0), body = JSON.stringify({ fp: fpOf(data), data });
    if (body === lastSent) return null; // 직전에 올린 것과 같으면 안 올린다(쓰기 줄이기)
    const r = await req('PUT', `/profiles/${st.pid}/progress`, { fp: fpOf(data), data }, { keepalive: keepalive && body.length < 60000 });
    if (r.status === 200) { lastSent = body; setOwner(st.pid); }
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
    st.email = r.body.email; st.admin = !!r.body.admin; st.paid = !!r.body.paid;
    if (st.pid && !r.body.profiles.some(p => p.id === st.pid)) { st.pid = null; st.nick = null; }
    keep();
    if (setQa() && S0) { reloading = true; location.reload(); } // 어드민·정식판 판정이 바뀌었으면 캠프를 다시 그린다
    return r.body;
  }

  // 검수 링크(회장 12/29): 주소 끝 #qa=<키> 로 열면 검수 전용 어드민으로 로그인 → 아이가 없으면 '검수' 프로필 → 새로 고침
  function qaKey() {
    // # 뒤에만 받는다(# 뒤는 서버·접속 기록에 남지 않는다)
    const m = /(?:^#|&)qa=([0-9a-f]{32,128})(?=&|$)/i.exec(location.hash);
    if (!m) return null;
    try { // 키는 바로 주소창·방문 기록에서 지운다
      const u = new URL(location.href);
      u.hash = u.hash.replace(/(^#|&)qa=[0-9a-f]+/i, '$1').replace(/^#&/, '#').replace(/&$/, '').replace(/^#$/, '');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) {}
    return m[1];
  }
  async function qaLogin(key) {
    const r = await req('POST', '/qa-link', { key });
    if (r.status === 200 && authed()) { await pushQuiet(); await req('POST', '/logout').catch(() => {}); } // 다른 계정으로 하던 것은 올리고 그 세션은 끝낸다
    if (r.status !== 200) return false;
    st = { token: r.body.token, email: r.body.user.email, admin: !!r.body.user.admin, paid: !!r.body.user.paid, pid: null, nick: null }; keep(); lastSent = '';
    setQa();
    const me = await req('GET', '/me');
    let p = me.status === 200 && me.body.profiles[0], fresh = false;
    if (!p) { const c = await req('POST', '/profiles', { nick: '검수' }); if (c.status !== 201) { location.reload(); return true; } p = c.body; fresh = true; }
    st.reloadAfter = 1; keep();
    await choose(p, fresh);
    return true;
  }

  const Account = {
    init(S, save) {
      S0 = S; save0 = save || (() => {});
      try { setQa(); } catch (e) {}
      const k = (() => { try { return qaKey(); } catch (e) { return null; } })();
      if (k) { // 실패하면(틀린 키·끊긴 인터넷) 평소처럼 이어 간다
        const back = () => { if (st.reloadAfter) { delete st.reloadAfter; keep(); } Account.init(S, save); };
        qaLogin(k).then(ok => { if (!ok) back(); }, back); return;
      }
      const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; };
      const tag = (() => { try { return payTag(); } catch (e) { return null; } })() || ss('ka.pay');
      if (tag) ss('ka.pay', tag); // 판정이 바뀌어 새로 고쳐도 결과 한 줄은 보이게
      if (!authed()) { ss('ka.pay', null); return; }
      refresh().then(me => {
        if (reloading) return;
        if (tag) { ss('ka.pay', null); try { ui(undefined, PAYMSG[tag]); } catch (e) {} } // 결과를 보호자 화면에 한 줄로
        return me && pull();
      }).catch(() => {});
      addEventListener('pagehide', () => pushQuiet(true));
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pushQuiet(true); });
    },
    onSave(S) {
      if (S) S0 = S;
      if (!authed() || !st.pid || swapping) return;
      clearTimeout(timer); timer = setTimeout(() => pushQuiet(false), WAIT);
    },
    isAdmin() { return authed() && !!st.admin; },
    isPaid() { return authed() && !!(st.paid || st.admin); }, // 정식판(어려움·악몽·지옥). 게임 잠금 = S.paid || S.qa
    open() { try { ui(); } catch (e) {} },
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
.ka .ka-tag{display:inline-block;background:#ffd23f;color:#3a2a00;border-radius:99px;padding:1px 8px;font-size:12px;font-weight:900;margin-left:6px}` }));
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
    if (!authed()) return logInView(box, msg, busy, view === 'signup');
    return homeView(box, msg, busy);
  }

  function logInView(box, msg, busy, isSignup) {
    box.append(el('div', { className: 'ka-tabs' }, [
      el('button', { className: isSignup ? 'ka-sub' : 'ka-on', textContent: '로그인', onclick: () => ui('login') }),
      el('button', { className: isSignup ? 'ka-on' : 'ka-sub', textContent: '가입', onclick: () => ui('signup') }),
    ]));
    box.append(el('p', { textContent: isSignup ? '보호자 이메일로 만들어요. 아이 진도를 다른 기기에서도 이어서 할 수 있어요.' : '보호자 계정으로 로그인해요' }));
    const email = el('input', { type: 'email', placeholder: '이메일', autocomplete: 'email', inputMode: 'email' });
    const pw = el('input', { type: 'password', placeholder: isSignup ? '비밀번호 (8자 이상)' : '비밀번호', autocomplete: isSignup ? 'new-password' : 'current-password' });
    box.append(email, pw);
    const agree = el('input', { type: 'checkbox' });
    if (isSignup) box.append(el('label', {}, [agree, el('span', { textContent: '[필수] 보호자 본인이며 이용약관·개인정보 처리방침에 동의해요' })]));
    box.append(msg);
    const go = el('button', { textContent: isSignup ? '가입하기' : '로그인' });
    go.onclick = () => busy(go, async () => {
      const r = isSignup
        ? await req('POST', '/signup', { email: email.value, password: pw.value, agree: agree.checked, src: srcTag() })
        : await req('POST', '/login', { email: email.value, password: pw.value });
      if (r.status !== 200 && r.status !== 201) { msg.textContent = say(r); return; }
      st = { token: r.body.token, email: r.body.user.email, admin: !!r.body.user.admin, paid: !!r.body.user.paid, pid: null, nick: null }; keep(); lastSent = '';
      if (setQa()) { /* 어드민이면 열림이 바로 보이게 아이 고르기 뒤 새로 고침 */ st.reloadAfter = 1; keep(); }
      ui();
    });
    box.append(go);
  }
  function srcTag() { try { const m = /[?&](?:src|utm_source)=([a-z0-9_-]{1,40})/i.exec(location.search); return m ? m[1] : undefined; } catch (e) { return undefined; } }

  async function homeView(box, msg, busy) {
    box.append(el('h2', {}, ['보호자', st.admin ? el('span', { className: 'ka-tag', textContent: '검수' }) : null]));
    box.append(el('p', { textContent: st.email || '' }));
    const list = el('div'); box.append(el('p', { textContent: '어느 아이가 할까요?' }), list, msg);
    let me = null;
    try { me = await refresh(); } catch (e) {}
    if (!me) { msg.textContent = '인터넷 연결을 확인해 주세요'; }
    const profiles = (me && me.profiles) || [];
    for (const p of profiles) {
      const pick = el('button', { className: p.id === st.pid ? 'ka-on' : '', textContent: p.nick + (p.id === st.pid ? ' (지금)' : '') });
      pick.onclick = () => busy(pick, () => choose(p));
      const ren = el('button', { className: 'ka-sub', textContent: '이름' });
      ren.onclick = () => { const v = prompt('새 별명', p.nick); if (v != null) busy(ren, async () => { const r = await req('PATCH', `/profiles/${p.id}`, { nick: v }); if (r.status !== 200) msg.textContent = say(r); else { if (p.id === st.pid) { st.nick = v.trim(); keep(); } ui(); } }); };
      list.append(el('div', { className: 'ka-row' }, [pick, ren]));
    }
    if (profiles.length < 3 && me) {
      const nick = el('input', { placeholder: '아이 별명 (12자까지)', maxLength: 12 });
      const add = el('button', { className: 'ka-sub', textContent: '+ 아이 추가' });
      add.onclick = () => busy(add, async () => {
        const r = await req('POST', '/profiles', { nick: nick.value });
        if (r.status !== 201) { msg.textContent = say(r); return; }
        await choose(r.body, true);
      });
      box.append(nick, add);
    }
    if (me && profiles.length) {
      const del = el('button', { className: 'ka-sub', textContent: '아이 지우기' });
      del.onclick = () => {
        const n = prompt('지울 아이 별명을 그대로 써 주세요');
        const p = profiles.find(x => x.nick === (n || '').trim()); if (!p) return;
        busy(del, async () => { const r = await req('DELETE', `/profiles/${p.id}`); if (r.status !== 200) msg.textContent = say(r); else { if (p.id === st.pid) { st.pid = null; st.nick = null; keep(); } ui(); } });
      };
      box.append(del);
    }
    if (me && me.paid) box.append(el('p', { className: 'ka-paid', textContent: '정식판 · 어려움·악몽·지옥이 열려 있어요' }));
    else if (me && me.pay && me.pay.on) {
      const buy = el('button', { textContent: `정식판 열기 · ${Number(me.pay.price).toLocaleString('ko-KR')}원` });
      buy.onclick = () => busy(buy, () => buyKcp(msg));
      box.append(el('p', { textContent: '한 번 사면 이 계정의 아이 모두 어려움·악몽·지옥을 할 수 있어요' }), buy,
        el('p', { className: 'ka-fine', textContent: '디지털 콘텐츠라 결제 뒤 위 단계를 한 번이라도 하면 환불이 제한돼요. 하기 전에는 7일 안에 환불할 수 있어요.' }));
    }
    const out = el('button', { className: 'ka-sub', textContent: '로그아웃' });
    out.onclick = () => busy(out, async () => { await pushQuiet(); await req('POST', '/logout').catch(() => {}); const was = Account.isPaid(); dropLocal(); if (was) location.reload(); else ui(); });
    const kill = el('button', { className: 'ka-sub', textContent: '계정 지우기' });
    kill.onclick = () => {
      const pw = prompt('계정과 아이 진도를 모두 지워요. 비밀번호를 넣어 주세요'); if (!pw) return;
      busy(kill, async () => { const r = await req('DELETE', '/account', { password: pw }); if (r.status !== 200) { msg.textContent = r.status === 401 ? '비밀번호가 달라요' : say(r); return; } const was = Account.isPaid(); dropLocal(); setOwner(null); if (was) location.reload(); else ui(); });
    };
    box.append(out, kill);
  }

  // 정식판 결제: 진도를 먼저 올리고 KCP 결제 화면으로 넘어간다. 돌아오면 주소 #pay=ok|cancel|fail|already
  async function buyKcp(msg) {
    await pushQuiet();
    const r = await req('POST', '/pay/kcp/order', { back: location.href.split('#')[0] });
    if (r.status === 409) { await refresh(); return ui(); }
    if (r.status !== 201) { msg.textContent = '결제를 시작하지 못했어요. 잠시 뒤 다시 해 주세요'; return; }
    const f = el('form', { method: 'POST', action: r.body.action, acceptCharset: 'EUC-KR' }); /* KCP 결제 화면은 EUC-KR 로 읽는다 */
    for (const [k, v] of Object.entries(r.body.fields)) f.append(el('input', { type: 'hidden', name: k, value: v }));
    document.body.append(f); swapping = true; clearTimeout(timer); f.submit();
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
