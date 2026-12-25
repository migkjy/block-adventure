// 조작 도구: 문제를 "읽고 고르는" 대신 손으로 움직여서 푼다. 도구마다 make(설정)→과제, draw(과제)→화면, act(과제, 동작), ok(과제), why(과제), auto(과제).
// 게임 쪽에서 쓰는 것: say(글), Kit.tone(), 난수 rnd(a, b). 과제 t.q 가 몬스터 머리 위 물음 판에 나온다.
const numWord = n => { const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10; return (h ? (h > 1 ? D[h] : '') + '백' : '') + (t ? (t > 1 ? D[t] : '') + '십' : '') + D[o]; };
const SHAPE = { 0: '원', 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' }, EASY = { 0: '동그라미', 3: '세모', 4: '네모' };
const TOOLS = {
  // ── 블록: 낱개·십 막대·백 판을 쌓아 수를 만든다. 낱개 10개는 십 막대로, 십 막대 10개는 백 판으로 저절로 바뀐다 ──
  blocks: {
    label: '블록을 똑같이 쌓아요',
    make(o) { let n; do n = rnd(o.lo, o.hi); while (!o.zero && o.hi > 20 && n % 10 === 0); return { n, u: o.u, have: { 100: 0, 10: 0, 1: 0 }, hide: o.hide, q: o.word ? `${numWord(n)}` : `체력 ${n}` }; },
    total: t => t.have[100] * 100 + t.have[10] * 10 + t.have[1],
    ok(t) { return this.total(t) === t.n; },
    why(t) { const d = t.n - this.total(t), u = Math.abs(d) >= 100 ? '백 판' : Math.abs(d) >= 10 ? '십 막대' : '낱개'; return d > 0 ? `아직 모자라요. ${u}를 더 쌓아요` : `너무 많아요. ${u}를 눌러서 빼요`; },
    auto(t) { const top = t.u.includes(100); t.have = { 100: top ? Math.floor(t.n / 100) : 0, 10: Math.floor((top ? t.n % 100 : t.n) / 10), 1: t.n % 10 }; },
    act(t, a, b) { const u = +b;
      if (a === 'add') { if (this.total(t) + u > 999) return; t.have[u]++; Kit.tone(u === 1 ? 520 : u === 10 ? 620 : 740, 0, .06); t.pop = u;
        if (t.have[1] >= 10) { t.have[1] -= 10; t.have[10]++; t.pop = 10; say('낱개 10개가 모여 십 막대 1개로 변했어요!'); Kit.tone(880, .05, .18); }
        if (t.have[10] >= 10) { t.have[10] -= 10; t.have[100]++; t.pop = 100; say('십 막대 10개가 모여 백 판 1개로 변했어요!'); Kit.tone(990, .05, .2); } }
      else if (t.have[u] > 0) { t.have[u]--; Kit.tone(300, 0, .05); t.pop = 0; } },
    draw(t) { const rep = (n, h) => Array.from({ length: n }, () => h).join(''), tot = this.total(t), N = { 100: '백 판', 10: '십 막대', 1: '낱개' };
      return `<div class="bk-tray${t.n > 100 ? ' sm' : ''}">${rep(t.have[100], `<i class="b100${t.pop === 100 ? ' pop' : ''}" data-a="del" data-b="100"></i>`)}${rep(t.have[10], `<i class="b10${t.pop === 10 ? ' pop' : ''}" data-a="del" data-b="10"></i>`)}<span class="bk-ones">${rep(t.have[1], `<i class="b1" data-a="del" data-b="1"></i>`)}</span>${tot ? '' : '<em>아래 블록을 눌러 쌓아요</em>'}</div>
        <div class="bk-now">${t.hide ? `백 ${t.have[100]} · 십 ${t.have[10]} · 일 ${t.have[1]}` : `지금 <b>${tot}</b>`}</div>
        <div class="tl-btns">${t.u.map(u => `<button data-a="add" data-b="${u}"><i class="b${u} ic"></i><span>${N[u]}<small>+${u}</small></span></button>`).join('')}</div>`; },
  },
  // ── 수직선: 징검다리를 뛰어 몬스터가 있는 수에 딱 내린다. k 가 있으면 같은 걸음으로 뛰어 세기(곱셈의 뜻) ──
  line: {
    label: '뛰어서 딱 내려요',
    make(o) { if (o.k) { const k = o.k[rnd(0, o.k.length - 1)], n = rnd(2, 9); return { k, a: 0, b: k * n, pos: 0, steps: [k], path: [], lo: 0, hi: k * 10, q: `${k}씩 뛰어 ${k * n}까지` }; }
      let a = rnd(o.lo, o.hi), d = rnd(o.dmin, o.dmax) * (o.back || o.both && rnd(0, 1) ? -1 : 1), b = a + d; if (b < 0) b = a - d; if (o.steps.length > 1 && (b - a) % 10 === 0) b += 1;
      const lo = o.steps.length > 1 ? Math.floor(Math.min(a, b) / 10) * 10 : Math.max(0, Math.min(a, b) - 1), hi = o.steps.length > 1 ? Math.ceil((Math.max(a, b) + 1) / 10) * 10 : Math.max(a, b) + 2;
      return { a, b, pos: a, steps: o.steps, back: b < a || o.both || o.steps.length > 1, path: [], lo, hi, q: `${a}에서 ${b}까지` }; },
    ok: t => t.pos === t.b,
    why: t => t.pos === t.a && !t.path.length ? '아래 단추를 눌러 뛰어요' : (t.pos < t.b ? '아직 못 갔어요. 앞으로 더 뛰어요' : '지나쳤어요. 뒤로 뛰어요'),
    auto(t) { let g = 0; while (t.pos !== t.b && g++ < 200) { const d = t.b - t.pos, s = t.steps.find(x => x <= Math.abs(d)) || t.steps[t.steps.length - 1]; this.act(t, 'go', String(d > 0 ? s : -s)); } },
    act(t, a, b) { const d = +b, to = t.pos + d; if (to < t.lo || to > t.hi) { Kit.tone(200, 0, .08); return; } t.path.push(d); t.pos = to; Kit.tone(420 + Math.min(600, Math.abs(to - t.lo) * (t.k ? 12 : 8)), 0, .07); },
    expr(t) { if (!t.path.length) return ''; if (t.k) { const n = t.pos / t.k; return `${t.k}씩 ${n}번  →  ${t.k} × ${n} = ${t.pos}`; }
      const grp = []; t.path.forEach(d => { const g = grp[grp.length - 1]; g && g[0] === d ? g[1]++ : grp.push([d, 1]); }); const net = t.pos - t.a;
      return grp.length > 4 ? `${t.a} ${net < 0 ? '−' : '+'} ${Math.abs(net)} = ${t.pos}` : `${t.a} ${grp.map(g => Array(g[1]).fill((g[0] < 0 ? '− ' : '+ ') + Math.abs(g[0])).join(' ')).join(' ')} = ${t.pos}`; },
    draw(t) { const W = 320, n = t.hi - t.lo, X = v => 14 + (v - t.lo) * (W - 28) / n, big = n > 24, lab = v => t.k ? v % t.k === 0 : big ? v % 10 === 0 || (v === t.a || v === t.b) && v % 10 > 1 && v % 10 < 9 : n <= 12 || v % 5 === 0 || v === t.a || v === t.b; let s = '', p = t.a;
      for (let v = t.lo; v <= t.hi; v++) { if (big && !t.k && v % 5 && v !== t.a && v !== t.b) continue; const stone = !big || lab(v); s += `<circle cx="${X(v)}" cy="62" r="${lab(v) ? (big ? 7 : 9) : 4}" fill="${stone ? '#94a3b8' : '#64748b'}" stroke="#0f172a" stroke-width="1.5"/>` + (lab(v) ? `<text x="${X(v)}" y="88" font-size="${n > 30 ? 10 : 13}" font-weight="800" text-anchor="middle" fill="#e2e8f0">${v}</text>` : ''); }
      t.path.forEach(d => { const x1 = X(p), x2 = X(p + d), h = Math.min(40, 10 + Math.abs(x2 - x1) * .45); s += `<path d="M${x1} 54 Q${(x1 + x2) / 2} ${54 - h * 2} ${x2} 54" fill="none" stroke="${Math.abs(d) >= 10 ? '#fbbf24' : '#5eead4'}" stroke-width="2.5" stroke-dasharray="${d < 0 ? '4 3' : ''}"/>`; p += d; });
      s += `<g transform="translate(${X(t.b)} 34)"><polygon points="0,-13 11,0 0,13 -11,0" fill="#fb7185" stroke="#0f172a" stroke-width="2"/><circle cx="-4" cy="-2" r="2" fill="#0f172a"/><circle cx="4" cy="-2" r="2" fill="#0f172a"/></g><g transform="translate(${X(t.pos)} 44)"><circle r="11" fill="#fde047" stroke="#0f172a" stroke-width="2"/><circle cx="-4" cy="-2" r="1.8" fill="#0f172a"/><circle cx="4" cy="-2" r="1.8" fill="#0f172a"/><path d="M-4 4 Q0 8 4 4" fill="none" stroke="#0f172a" stroke-width="1.6"/></g>`;
      const bt = d => `<button data-a="go" data-b="${d}" class="${Math.abs(d) >= 10 ? 'gold' : ''}"><span>${d > 0 ? '앞으로' : '뒤로'}<small>${d > 0 ? '+' : '−'}${Math.abs(d)}</small></span></button>`, st = t.steps.slice().sort((a, b) => b - a);
      return `<svg class="tl-svg" viewBox="0 0 ${W} 96">${s}</svg><div class="bk-now">${this.expr(t) || `지금 <b>${t.pos}</b>`}</div><div class="tl-btns">${(t.back || t.k ? st.map(x => bt(-x)) : []).concat(st.slice().reverse().map(x => bt(x))).join('')}</div>`; },
  },
  // ── 한 번에 뛰기(장면형): 도둑이 서 있는 돌까지 몇 칸인지 셈해서 장화 하나를 고른다. 틀려도 벌은 없고, 내린 돌의 수가 보이며 안개가 걷힌다 ──
  leap: {
    full: 1, label: '몇 칸 뛸까',
    make(o) { const d = rnd(o.dmin, o.dmax), back = o.both ? rnd(0, 1) : o.back ? 1 : 0, lo = rnd(o.lo, o.hi), a = back ? lo + d : lo, b = back ? lo : lo + d;
      const opt = new Set([d]); [d + 1, d - 1, d + 2, d - 2].sort(() => Math.random() - .5).forEach(x => { if (x > 0 && opt.size < 3) opt.add(x); });
      return { a, b, d, back, fog: o.fog || 0, cards: [...opt].sort(() => Math.random() - .5), tried: [], miss: 0, at: a, seen: [], q: back ? '뒤로 몇 칸 뛰면 도둑을 잡을까?' : '몇 칸 뛰면 도둑을 잡을까?' }; },
    ok: t => t.at === t.b, why: () => '', auto(t) { t.at = t.b; },
    expr: t => `${t.a} ${t.back ? '−' : '+'} ${t.d} = ${t.b}`,
    shown(t, v) { const f = Math.max(0, t.fog - t.miss); return v === t.a || v === t.b || t.seen.includes(v) || f === 0 || (f === 1 && Math.abs(v - t.a) === 1); },
    act(t, a, b) { const k = +b; if (t.busy || t.tried.includes(k)) return; t.busy = 1; F.busy = true; const to = t.a + (t.back ? -k : k), box = document.getElementById('tool'), hero = box.querySelector('.lp-hero'), X = v => box.querySelector(`[data-v="${v}"]`), from = X(t.a), dst = X(to);
      const note = m => { t.note = m; box.querySelector('.lp-sign').textContent = m; }, dx = (dst ? dst.offsetLeft : (to < t.a ? -40 : box.clientWidth + 10)) - from.offsetLeft - (to === t.b ? (t.back ? -1 : 1) * from.offsetWidth * .45 : 0), h = Math.min(90, 30 + Math.abs(dx) * .35);
      Kit.tone(520, 0, .08); Kit.tone(700, .12, .1);
      hero.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx / 2}px,${-h}px)`, offset: .5 }, { transform: `translate(${dx}px,0)` }], { duration: 620, easing: 'ease-in-out', fill: 'forwards' });
      setTimeout(() => { if (F.task !== t) return;
        if (to === t.b) { t.at = to; Kit.tone(880, 0, .12); Kit.tone(1175, .1, .2); note(`잡았다!  ${this.expr(t)}`); box.querySelector('.lp-mon').animate([{ transform: 'none' }, { transform: 'translateY(-18px) rotate(14deg)' }, { transform: 'none' }], { duration: 300, iterations: 2 }); F.eq = this.expr(t); setTimeout(() => { if (F.task === t) sceneWin(); }, 900); return; }
        t.tried.push(k); t.miss++; if (dst) t.seen.push(to); Kit.tone(180, 0, .2); const wet = !dst;
        note(wet ? `${k}칸은 너무 멀어요. 풍덩!` : `${k}칸 뛰면 ${to}번 돌!  ${Math.abs(to - t.a) < t.d ? '더 멀리' : '조금 덜'} 뛰어요`); if (dst) { dst.classList.remove('fog'); dst.querySelector('b').textContent = to; }
        hero.animate([{ transform: `translate(${dx}px,0)` }, { transform: `translate(${dx}px,${wet ? 40 : 0}px)`, opacity: wet ? .2 : 1, offset: .5 }, { transform: 'translate(0,0)' }], { duration: 900, fill: 'forwards' });
        setTimeout(() => { if (F.task === t) { t.busy = 0; F.busy = false; hud(); } }, 950); }, 640); },
    draw(t) { const lo = Math.max(0, Math.min(t.a, t.b) - 1), hi = Math.max(t.a, t.b) + 1, n = hi - lo + 1, im = (k, alt) => HAS[k] ? `<img src="${A}${k}.webp" alt="">` : alt, hs = (document.getElementById('hero') || {}).src || A + 'hero-base.webp', ms = HAS['mon-thief'] ? A + 'mon-thief.webp' : (document.getElementById('mon') || {}).src || A + 'mon-b3.webp'; let st = '';
      for (let v = lo; v <= hi; v++) { const on = this.shown(t, v); st += `<div class="lp-st${on ? '' : ' fog'}${v === t.b ? ' goal' : ''}" data-v="${v}" style="left:${(v - lo + .5) * 100 / n}%">${im(on ? 'stone' : 'stone-fog', '<i></i>')}<b>${on ? v : ''}</b>${v === t.a ? `<img class="lp-hero${t.back ? ' flip' : ''}" src="${hs}" alt="">` : ''}${v === t.b ? `<img class="lp-mon${t.back ? ' flip' : ''}" src="${ms}" alt=""><img class="lp-chest" src="${A}chest-closed.webp" alt="">` : ''}</div>`; }
      return `<div class="lp${HAS['bg-river'] ? ' art' : ''}" style="--n:${n}${HAS['bg-river'] ? `;background-image:url(${A}bg-river.webp)` : ''}"><div class="lp-sign">${t.note || t.q}</div><div class="lp-river">${st}</div>
        <div class="lp-hand">${t.cards.map(k => `<button class="lp-card${HAS['card-boot'] ? ' art' : ''}${t.tried.includes(k) ? ' no' : ''}" data-a="jump" data-b="${k}">${im('card-boot', '<span class="lp-boot">🥾</span>')}<b>${k}</b><small>칸</small></button>`).join('')}</div></div>`; },
  },
  // ── 시계 새: 새의 배가 시계. 바늘이 혼자 돌고, 말한 시각이 된 순간 종 단추를 누른다. 무대(몬스터 자리)에서 벌어지고 아래는 단추 하나 ──
  clock: {
    label: '딱 그때 눌러요', stage: 1, mname: '시계 새',
    words: (h, m) => `${h}시${m ? ` ${m}분` : ''}`,
    make(o) { const st = o.step, h = rnd(1, 12), m = st === 60 ? 0 : st === 30 ? [0, 30, 30][rnd(0, 2)] : rnd(1, 60 / st - 1) * st, t = { h, m, st, mins: o.mins, miss: 0 }; this.rewind(t); t.q = `${this.words(h, m)}에 잠들어요`; return t; },
    rewind(t) { const v = ((t.h % 12) * 60 + t.m - rnd(3, 6) * t.st + 720) % 720; t.ch = Math.floor(v / 60) || 12; t.cm = v % 60; },
    ahead: t => (((t.ch % 12) * 60 + t.cm) - ((t.h % 12) * 60 + t.m) + 720) % 720, // 목표를 지난 뒤 흐른 분
    ok: t => t.ch === t.h && t.cm === t.m,
    why: () => '',
    auto(t) { t.ch = t.h; t.cm = t.m; },
    tick(t) { const v = ((t.ch % 12) * 60 + t.cm + t.st) % 720; t.ch = Math.floor(v / 60) || 12; t.cm = v % 60; const past = this.ahead(t); if (past >= 3 * t.st && past < 360) this.rewind(t); this.hands(t); Kit.tone(t.cm === t.m ? 660 : 520, 0, .03); },
    hands(t) { const el = document.getElementById('stage'); if (!el || !el.firstChild) return; el.querySelector('.ck-h').style.transform = `rotate(${(t.ch % 12 + t.cm / 60) * 30}deg)`; el.querySelector('.ck-m').style.transform = `rotate(${t.cm * 6}deg)`; const now = el.querySelector('.ck-now'); now.textContent = t.miss > 1 ? `지금 ${this.words(t.ch, t.cm)}` : ''; },
    mount(t, el) { if (el.task !== t) { el.task = t; const at = (k, r) => `left:${(50 + r * Math.sin(k * Math.PI / 6)).toFixed(1)}%;top:${(59.3 - r * Math.cos(k * Math.PI / 6)).toFixed(1)}%`, ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        el.innerHTML = `<div class="ck-bird"><img src="${A}mon-clockbird.webp" alt="">${ks.map(k => `<b style="${at(k, 17)}">${k}</b>`).join('')}${t.mins ? ks.map(k => `<small style="${at(k, 25.5)}">${k * 5 % 60}</small>`).join('') : ''}<img class="ck-h" src="${A}hand-hour.webp" alt=""><img class="ck-m" src="${A}hand-min.webp" alt=""><span class="ck-now"></span></div>`; }
      this.hands(t); clearInterval(this.timer); this.timer = setInterval(() => { if (F.task !== t || !el.offsetParent) return clearInterval(this.timer); if (F.busy || F.frozen || F.mode || document.hidden || document.getElementById('ov').classList.contains('on')) return; this.tick(t); }, 1200); },
    act(t) { if (t.wait > Date.now()) return; if (this.ok(t)) return fire();
      t.wait = Date.now() + 2000; t.miss++; Kit.tone(180, 0, .2); const past = this.ahead(t); say(`지금은 ${this.words(t.ch, t.cm)}! ${past < 360 ? '지나갔어요. 다시 돌아와요' : '아직이에요. 더 기다려요'}`); const b = document.querySelector('.ck-bird'); if (b) b.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(5deg)' }, { transform: 'none' }], 420); if (t.miss === 2) adapt(0); this.hands(t); },
    draw(t) { return `<button class="ck-btn" data-a="now"><span>지금이야!</span></button>`; },
  },
  // ── 도형 방패: 꼭짓점과 변을 하나씩 눌러 세면서 부순다. 원은 누를 곳이 없다 ──
  verts: {
    label: '꼭짓점과 변을 모두 눌러요',
    make(o) { const n = o.n[rnd(0, o.n.length - 1)], off = Math.random() * 360, pts = Array.from({ length: n }, (_, i) => { const a = (off + i * 360 / n + rnd(-14, 14)) * Math.PI / 180, r = rnd(58, 78); return [+(110 + r * Math.cos(a)).toFixed(1), +(86 + r * .92 * Math.sin(a)).toFixed(1)]; });
      const V = o.easy ? '뾰족한 곳' : '꼭짓점', E = o.easy ? '곧은 선' : '변'; return { n, pts, v: [], e: [], V, E, easy: o.easy, q: `방패의 ${V}과 ${E}을 모두 눌러요` }; },
    ok: t => t.v.length === t.n && t.e.length === t.n,
    why: t => t.v.length < t.n ? `아직 안 누른 ${t.V}이 있어요` : `아직 안 누른 ${t.E}이 있어요`,
    auto(t) { t.v = t.pts.map((_, i) => i); t.e = t.pts.map((_, i) => i); },
    act(t, a, b) { const L = a === 'v' ? t.v : t.e; if (L.includes(+b)) return; L.push(+b); Kit.tone(440 + L.length * 70, 0, .08); if (this.ok(t)) say(`${t.V} ${t.n}개, ${t.E} ${t.n}개 → ${(t.easy ? EASY : SHAPE)[t.n] || SHAPE[t.n]}!`); },
    draw(t) { let s = t.n ? `<polygon points="${t.pts.map(p => p.join(',')).join(' ')}" fill="#7dd3fc" fill-opacity=".85"/>` : `<circle cx="110" cy="86" r="70" fill="#7dd3fc" stroke="#12304f" stroke-width="6"/>`;
      t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.n], on = t.e.includes(i); s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${on ? '#fbbf24' : '#12304f'}" stroke-width="${on ? 9 : 7}" stroke-linecap="round"/><line data-a="e" data-b="${i}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#0000" stroke-width="30"/>`; });
      t.pts.forEach((p, i) => { const on = t.v.includes(i); s += `<circle data-a="v" data-b="${i}" cx="${p[0]}" cy="${p[1]}" r="20" fill="#0000"/><circle cx="${p[0]}" cy="${p[1]}" r="${on ? 13 : 10}" fill="${on ? '#fb7185' : '#fff'}" stroke="#12304f" stroke-width="3" pointer-events="none"/>${on ? `<text x="${p[0]}" y="${p[1] + 5}" font-size="14" font-weight="900" text-anchor="middle" fill="#fff" pointer-events="none">${t.v.indexOf(i) + 1}</text>` : ''}`; });
      return `<svg class="vt-svg" viewBox="0 0 220 172">${s}</svg><div class="bk-now">${t.V} <b>${t.v.length}</b>개 · ${t.E} <b>${t.e.length}</b>개${t.n ? '' : ' — 누를 곳이 없으면 바로 쏴요'}</div>`; },
  },
  // ── 점판: 점을 이어 도형을 직접 만든다 ──
  geo: {
    label: '점을 이어 만들어요',
    make(o) { const k = o.k[rnd(0, o.k.length - 1)], nm = (o.easy ? EASY : SHAPE)[k] || SHAPE[k]; return { k, sel: [], G: 4, q: `점 ${k}개를 이어 ${nm}${'세모네모'.includes(nm) ? '를' : '을'} 만들어요` }; },
    P: (t, i) => [34 + (i % t.G) * 50, 22 + Math.floor(i / t.G) * 44],
    hull(t) { const ps = t.sel.map(i => this.P(t, i)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = arr => { const h = []; arr.forEach(p => { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }; return ps.length < 3 ? ps : half(ps).concat(half(ps.slice().reverse())); },
    ok(t) { return t.sel.length === t.k && this.hull(t).length === t.k; },
    why(t) { return t.sel.length < t.k ? `점을 ${t.k}개 골라요. 지금 ${t.sel.length}개예요` : t.sel.length > t.k ? `점이 너무 많아요. ${t.k}개만 남겨요` : '한 줄로 늘어선 점이 있어요. 꺾이게 골라요'; },
    auto(t) { t.sel = { 3: [0, 3, 13], 4: [0, 3, 15, 12], 5: [1, 7, 15, 12, 4], 6: [1, 2, 7, 14, 13, 4] }[t.k]; },
    act(t, a, b) { const i = +b, at = t.sel.indexOf(i); at >= 0 ? t.sel.splice(at, 1) : t.sel.push(i); Kit.tone(at >= 0 ? 300 : 500 + t.sel.length * 60, 0, .06); if (this.ok(t)) say(`꼭짓점 ${t.k}개, 변 ${t.k}개 → ${SHAPE[t.k]} 완성!`); },
    draw(t) { const h = this.hull(t); let s = h.length > 1 ? `<polygon points="${h.map(p => p.join(',')).join(' ')}" fill="${this.ok(t) ? '#86efac' : '#7dd3fc'}" fill-opacity=".7" stroke="#12304f" stroke-width="4" stroke-linejoin="round"/>` : '';
      for (let i = 0; i < t.G * t.G; i++) { const [x, y] = this.P(t, i), on = t.sel.includes(i); s += `<circle data-a="dot" data-b="${i}" cx="${x}" cy="${y}" r="21" fill="#0000"/><circle cx="${x}" cy="${y}" r="${on ? 11 : 7}" fill="${on ? '#fb7185' : '#e2e8f0'}" stroke="#12304f" stroke-width="2.5" pointer-events="none"/>`; }
      return `<svg class="vt-svg" viewBox="0 0 220 176">${s}</svg><div class="bk-now">고른 점 <b>${t.sel.length}</b>개 / ${t.k}개</div>`; },
  },
};
if (typeof module !== 'undefined') module.exports = TOOLS;
