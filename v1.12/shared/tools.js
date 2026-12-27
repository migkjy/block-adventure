// 조작 도구: 문제를 "읽고 고르는" 대신 손으로 움직여서 푼다. 도구마다 make(설정)→과제, draw(과제)→화면, act(과제, 동작), ok(과제), why(과제), auto(과제).
// 게임 쪽에서 쓰는 것: say(글), Kit.tone(), 난수 rnd(a, b). 과제 t.q 가 몬스터 머리 위 물음 판에 나온다.
const numWord = n => { const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10; return (h ? (h > 1 ? D[h] : '') + '백' : '') + (t ? (t > 1 ? D[t] : '') + '십' : '') + D[o]; };
const SHAPE = { 0: '원', 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' }, EASY = { 0: '동그라미', 3: '세모', 4: '네모' };
const JS = (n, a, b) => n + ('2459'.includes(String(n).slice(-1)) ? b : a); /* 수 뒤 조사: 받침 있는 소리(0·1·3·6·7·8)면 a, 없으면(2·4·5·9) b */
const TOOLS = {
  // ── 골렘 몸 읽기: 골렘의 몸이 블록이다. 백 판·십 막대·낱개를 읽어 같은 수의 망치를 고른다. 흔한 실수(자리 바꿔 읽기, 막대를 1로 세기)가 보기로 섞인다 ──
  blocks: {
    label: '블록은 모두 몇 개?', stage: 1, pick: 1,
    make(o) { if (o.calc) { /* 묶고 풀기: 벽에 a 가 쌓여 있다. 더하기는 낱개를 얹다가 10개가 되면 십 막대로 묶이고, 빼기는 낱개가 모자라면 십 막대 하나를 풀어 낱개 10개로 만든다 */
        if (o.calc === '×') { /* 곱셈 배열(3학년): 위에 a 가 b줄 놓여 있다. 십 막대·낱개를 세어 답 벽을 쌓는다 — 낱개 10개는 십 막대로, 십 막대 10개는 백 판으로 묶인다 */
          const ds = x => String(x).split('').reduce((s, c) => s + +c, 0), base = (a, b, arr, mn, all) => ({ n: a * b, d: a * b, u: [100, 10, 1], three: 1, build: true, calc: '×', a, b, arr, soft: 0, mn, cntAll: all, cnt: 0, built: { 100: 0, 10: 0, 1: 0 }, hist: [], undo: [], parts: { 100: Math.floor(a * b / 100), 10: Math.floor(a * b / 10) % 10, 1: a * b % 10 }, cards: [a * b], tried: [], lab: '블록을 세어 벽을 쌓아요', q: `${a} × ${b}` });
          if (o.tt) { let a, b; do { a = 10 * rnd(1, 4); b = 10 * rnd(1, 4); } while (a * b > 900 || a * b < 200); return base(a, b, { grid: [b / 10, a / 10] }, a * b / 100, a * b / 100); } /* 몇십×몇십: 백 판이 (몇)줄 (몇)칸 */
          if (o.two) { let a, b; do { a = rnd(11, 16); b = rnd(11, 25); } while (a > b || b % 10 === 0); const T1 = 1, U1 = a % 10, T2 = Math.floor(b / 10), U2 = b % 10; return base(a, b, { area: [T1, U1, T2, U2] }, ds(100 * T1 * T2) + ds(10 * T1 * U2) + ds(10 * U1 * T2) + ds(U1 * U2) /* 네 칸을 하나씩 */, T1 * T2 + T1 * U2 + U1 * T2 + U1 * U2); } /* 두 자리×두 자리: 넓이 모형 네 칸(백 판·세운 막대·누운 막대·낱개) */
          if (o.h3) { const T = rnd(1, 3), U = rnd(1, 5), m = rnd(2, 4), aa = T * 10 + U, n = aa * m; return { n, d: n, sc: 100, u: [100, 10, 1], three: 1, build: true, calc: '×', a: aa, b: m, arr: { T, U, b: m, x: 100 }, soft: 0, mn: ds(T * m * 10) + ds(U * m), cntAll: T * m + U * m, cnt: 0, built: { 100: 0, 10: 0, 1: 0 }, hist: [], undo: [], parts: { 100: Math.floor(n / 100), 10: Math.floor(n / 10) % 10, 1: n % 10 }, cards: [n], tried: [], lab: '블록 1개 = 100', q: `${aa * 10} × ${m * 10}` }; } /* 세 자리×몇십(4학년): 120×30 = 12×3 의 100배 — 블록 1개가 100 */
          const md = o.re === 1 && rnd(0, 2) === 0 ? 2 : o.re; /* 올림 단계의 셋 중 하나는 십의 자리에서만 올림(41×3) */
          let a, b, g = 0; do { a = o.tens ? 10 * rnd(1, 5) : md === 2 ? rnd(21, 63) : rnd(o.lo, o.hi); b = md === 2 ? rnd(2, 4) : rnd(o.blo, o.bhi); } while (g++ < 500 && !o.tens && !(a % 10 && (md === 2 ? a % 10 * b < 10 && Math.floor(a / 10) * b >= 10 : md ? a % 10 * b >= 10 : a % 10 * b < 10 && Math.floor(a / 10) * b < 10)));
          const T = Math.floor(a / 10), U = a % 10, n = a * b;
          return { n, d: n, u: [100, 10, 1], three: 1, build: true, calc: '×', a, b, arr: { T, U, b }, soft: o.tens ? 1 : 0, mn: o.tens ? T * b : ds(T * b * 10) + ds(U * b), cntAll: T * b + U * b, cnt: 0, built: { 100: 0, 10: 0, 1: 0 }, hist: [], undo: [], parts: { 100: Math.floor(n / 100), 10: Math.floor(n / 10) % 10, 1: n % 10 }, cards: [n], tried: [], lab: '블록을 세어 벽을 쌓아요', q: `${a} × ${b}` }; } /* mn = 부분곱(십 줄·낱개 줄)을 구구로 알고 누르는 수. 뜻 단계(tens)는 십 막대를 하나씩 세는 수 */
        const add = o.calc === '+', B2 = [15, 16, 17, 18, 19, 26, 27, 28, 29]; let a, b, g = 0;
        if (o.three) { const dg = x => [Math.floor(x / 100), Math.floor(x / 10) % 10, x % 10]; let A, B, good; do { a = rnd(o.lo, o.hi); b = rnd(o.blo, o.bhi); A = dg(a); B = dg(b); const re = add ? A[1] + B[1] >= 10 || A[2] + B[2] >= 10 : A[1] < B[1] || A[2] < B[2]; good = (add ? a + b < 1000 : a - b >= 100 && A[0] >= B[0]) && !!o.re === re && B[1] && B[2]; } while (g++ < 2000 && !good);
          const n = add ? a + b : a - b, N = dg(n); let mn = B[0] + B[1] + B[2]; if (!add) { const b1 = A[2] < B[2], t1 = b1 ? (A[1] ? A[1] - 1 : 9) : A[1]; mn += (b1 ? 1 : 0) + (t1 < B[1] ? 1 : 0); } /* mn = 가장 적은 누름(풀기 한 번씩 포함) */
          if (o.sum) { const tr = A[0] + A[1] + A[2] + (add ? B[0] + B[1] + B[2] : mn); return { n, d: n, u: [100, 10, 1], three: 1, build: true, calc: o.calc, a, b, sum: 1, ph: 1, mn: N[0] + N[1] + N[2], cntAll: tr, cnt: 0, built: { 100: 0, 10: 0, 1: 0 }, hist: [], undo: [], parts: { 100: N[0], 10: N[1], 1: N[2] }, cards: [n], tried: [], q: `${a} ${add ? '+' : '−'} ${b}` }; } /* 빈 벽에서 시작해 셈한 결과를 쌓는다: 물음의 수 하나만 옮겨서는 안 끝난다(회장 12/27, 판정 바퀴 52). 두 수를 차례로 쌓아도(빼기는 쌓고 덜기) 되고, 셈해서 바로 쌓으면 딱 */
          return { n, d: n, u: [100, 10, 1], three: 1, build: true, calc: o.calc, a, b, mn, cnt: 0, built: { 100: A[0], 10: A[1], 1: A[2] }, hist: [], undo: [], parts: { 100: N[0], 10: N[1], 1: N[2] }, cards: [n], tried: [], q: `${a} ${add ? '+' : '−'} ${b}` }; }
        do { a = rnd(o.lo, o.hi); b = o.two ? B2[rnd(0, B2.length - 1)] : rnd(4, 9); } while (g++ < 300 && !(add ? a % 10 + b % 10 >= 10 && a + b < 100 : a % 10 < b % 10 && a - b > 4));
        const n = add ? a + b : a - b;
        return { n, d: n, u: [10, 1], build: true, calc: o.calc, a, b, sum: o.sum ? 1 : 0, ph: 1, built: o.sum ? { 100: 0, 10: 0, 1: 0 } : { 100: 0, 10: Math.floor(a / 10), 1: a % 10 }, hist: [], undo: [], parts: { 100: 0, 10: Math.floor(n / 10), 1: n % 10 }, cards: [n], tried: [], q: `${a} ${add ? '+' : '−'} ${b}` }; }
      let n; do n = rnd(o.lo, o.hi); while (!o.zero && o.hi > 20 && n % 10 === 0);
      let h = o.u.includes(100) ? Math.floor(n / 100) : 0, t = o.u.includes(10) ? Math.floor((n - h * 100) / 10) : 0, u = n - h * 100 - t * 10;
      if (o.word && t > 1) { t--; u += 10; } /* 낱개가 10개를 넘게: 다시 묶어 읽기 */
      const D = String(n).split(''), bad = (n < 11 ? [n + 1, n - 1, n + 2, n - 2, n + 3] : [+D.slice().reverse().join(''), D.reduce((a, c) => a + +c, 0), n + 10, n - 10, n + 1, n - 1, h + t + u, n > 99 ? n + 100 : n + 2]).filter(x => x > 0 && x !== n && x < (n > 99 ? 1000 : 110)), opt = new Set([n]);
      while (opt.size < 4 && bad.length) opt.add(bad.splice(rnd(0, Math.min(2, bad.length - 1)), 1)[0]);
      const build = o.build != null ? !!o.build : F.idx % 2 === 1;
      return { n, d: n, u: o.u, build, hide: o.hide ? 1 : 0, built: { 100: 0, 10: 0, 1: 0 }, hist: [], parts: { 100: h, 10: t, 1: u }, cards: [...opt].sort(() => Math.random() - .5), tried: [], q: build ? (o.hide ? `${numWord(n)} 개만큼 벽을 쌓아요` /* '삼백오만큼'은 '삼백오만'으로 들릴 수 있다(검증 12/27) */ : `${n}만큼 벽을 쌓아요`) : '블록은 모두 몇 개?' }; }, /* hide: 수를 말(삼백오)로만 알려 준다 */
    arrH(r) { const bar = `<i class="ar-t"><img src="${A}blk-10.webp" alt=""></i>`, one = `<img class="ar-u" src="${A}blk-1.webp" alt="">`, pl = `<img class="ar-p" src="${A}blk-100.webp" alt="">`, vb = `<img class="ar-v" src="${A}blk-10.webp" alt="">`; let rows = [];
      if (r.grid) rows = Array.from({ length: r.grid[0] }, () => pl.repeat(r.grid[1])); else if (r.area) { const [T1, U1, T2, U2] = r.area; for (let i = 0; i < T2; i++) rows.push(pl.repeat(T1) + vb.repeat(U1)); for (let i = 0; i < U2; i++) rows.push(bar.repeat(T1) + one.repeat(U1)); } else rows = Array.from({ length: r.b }, () => bar.repeat(r.T) + one.repeat(r.U));
      return `<div class="gl-arr${r.grid || r.area || r.T > 4 ? ' sm' : ''}">${rows.map(x => `<div class="ar-row">${x}</div>`).join('')}${r.x ? `<b class="ar-x">블록 1개 = ${r.x}</b>` : ''}</div>`; },
    tot: t => t.built[100] * 100 + t.built[10] * 10 + t.built[1],
    diff(t) { const w = this.tot(t), d = t.n - w, D = Math.abs(d), nm = { 100: '백 판', 10: '십 막대', 1: '낱개' }, sp = (k, up, txt) => `<span class="${up ? 'up' : 'dn'}">${k ? `<img src="${A}blk-${k}.webp" alt=""><b>${nm[k]}</b>` : '<b>내 벽</b>'}<i>${txt || (up ? '▲ 더' : '▼ 빼요')}</i></span>`; if (!d) return '';
      const one = D < 10 ? 1 : D % 100 === 0 && t.u.includes(100) ? 100 : D % 10 === 0 && D < 100 && t.u.includes(10) ? 10 : 0; /* 차이가 한 자리 안이면 그 조각 하나만 짚는다: 89 대 90 을 '십 막대 빼요 + 낱개 더'로 가리키지 않게(재검증 12/27) */
      if (t.calc) { const back = t.calc === '+' ? w > t.n : !t.sum && w < t.n, rest = t.calc === '+' && t.sum && (w === t.a || w === t.b) ? (w === t.a ? t.b : t.a) : !t.sum && w === t.a ? t.b : 0; /* 덜기 단추가 없는 쪽으로는 '되돌려요' · 물음의 두 수 가운데 아직 안 쌓은(안 덜어 낸) 쪽을 짚는다 — 물음에 이미 적힌 수라 답은 아니다(판정 바퀴 58) */
        return `<div class="gl-df">${back ? sp(0, 0, '↩ 되돌려요') : rest ? '' : sp(one === 100 ? 0 : one, d > 0)}${rest ? `<span class="${t.calc === '+' ? 'up' : 'dn'}"><b class="nb">${rest}</b><i>${t.calc === '+' ? '아직 안 쌓았어요' : '아직 안 덜었어요'}</i></span>` : ''}</div>`; } /* 셈 과제: 자리별 비교는 받아올림·내림에서 어긋난다 — 차이가 낱개뿐인지 십 막대뿐인지만 그림으로(올림·내림을 빼먹은 답 ±10 이 여기) */
      if (!t.u.includes(10) || one) return `<div class="gl-df">${sp(one || 1, d > 0)}</div>`;
      const H = t.u.includes(100), dg = x => ({ 100: H ? Math.floor(x / 100) : 0, 10: H ? Math.floor(x / 10) % 10 : Math.floor(x / 10), 1: x % 10 }), a = dg(w), g = dg(t.n), x = [100, 10, 1].filter(k => a[k] !== g[k]); /* 값의 자리 숫자끼리 견준다. 백 판 단추가 없는 단계는 십 막대를 개수로(11개 대 9개) */
      return `<div class="gl-df">${x.map(k => sp(k, a[k] < g[k])).join('')}</div>`; }, /* 틀린 뒤: 어느 자리가 모자라고 넘치는지 그림으로 — 몇 개인지는 말하지 않는다(판정 바퀴 55 L8) */
    body(p, cls, chg) { const rep = (k, n) => Array.from({ length: n }, (_, i) => `<img class="b${k}${i && i % 5 === 0 ? ' g5' : ''}${chg === k && i === n - 1 ? ' pp' : ''}" src="${A}blk-${k}.webp" alt="">`).join(''); /* 다섯 개마다 틈을 둔다 — 한눈에 5·10으로 끊어 세게 */ return `<div class="gl-body ${cls || ''}">${rep(100, p[100])}${rep(10, p[10])}<span class="gl-ones">${rep(1, p[1])}</span></div>`; },
    mount(t, el) { const w = t.wrong; if (t.build) { el.innerHTML = `<div class="gl">${t.arr ? this.arrH(t.arr) : ''}<div class="gl-golem${t.built[100] ? ' big' : ''}">${this.body(t.built, '', t.chg)}</div>${w != null ? `<div class="gl-cmp say"><b>내 벽 ${w}</b></div>${this.diff(t)}` : ''}</div>`; t.chg = 0; return; } el.innerHTML = `<div class="gl"><div class="gl-golem${t.parts[100] ? ' big' : ''}">${this.body(t.parts)}</div>${w ? `<div class="gl-cmp say"><b>${JS(w, '은', '는')} ${w > t.n ? '더 많아요' : '더 적어요'}</b></div>` : ''}</div>`; },
    ok(t) { return t.build ? this.tot(t) === t.n : t.pick === t.n; },
    why(t) { if (!t.build) return ''; const w = this.tot(t); t.wrong = w; if (t.calc === '×') return `내 벽은 ${w * (t.sc || 1)}! ${w > t.n ? '너무 많아요' : '모자라요'}. 위의 줄을 다시 세어 봐요`; if (t.calc && t.sum) return `내 벽은 ${w}! ${w > t.n ? '너무 많아요' : '아직 모자라요'}. ${w > t.n || (t.calc === '+' && w > Math.max(t.a, t.b)) ? '다시 셈해 봐요' : t.calc === '+' ? '두 수를 모두 쌓았나요?' : `${t.a}에서 ${t.b}만큼 덜어 냈나요?`}`; if (t.calc) return (t.calc === '+' ? w > t.n : w < t.n) ? `내 벽은 ${w}! 너무 많이 ${t.calc === '+' ? '쌓았어요' : '덜었어요'}. 화살표 단추로 되돌려요` : w !== t.a ? `내 벽은 ${w}! ${t.calc === '+' ? '아직 모자라요. 더 쌓아요' : '아직 많아요. 더 덜어 내요'}` /* 이미 조금 쌓았으면(덜었으면) 처음 식을 되풀이하지 않는다 */ : `내 벽은 ${w}! ${t.calc === '+' ? `${t.a}에 ${t.b}만큼 더 쌓아야` : `${t.a}에서 ${t.b}만큼 덜어 내야`} 해요`; return t.hide ? `내 벽은 ${w}! ${w > t.n ? '너무 많아요' : '아직 모자라요'}. 수를 다시 읽어 봐요` /* 말로 묻는 단계: 안내에 답을 숫자로 적지 않는다(검증 12/27) */ : `내 벽은 ${w}! ${t.n}보다 ${w > t.n ? '많아요' : '적어요'}`; },
    sharp: t => !!t.three && t.cnt > 0 && t.cnt <= t.mn + 2, slow: t => !!t.three && t.cnt > (t.calc === '×' ? Math.max(t.mn + 8, t.cntAll + 8) : Math.max(t.mn, t.cntAll || 0) + 8), /* 곱셈: 블록을 하나씩 다 세는 것(cntAll)까지는 벌 없음 */ /* 세 자리 묶고 풀기: 자리별로 누르면 딱, 낱개만 수십 번 누르면 얼음만 */
    auto(t) { if (t.three) t.cnt = t.mn; t.pick = t.n; t.built = { 100: t.u.includes(100) ? Math.floor(t.n / 100) : 0, 10: t.u.includes(100) ? Math.floor(t.n / 10) % 10 : Math.floor(t.n / 10), 1: t.n % 10 }; if (!t.u.includes(10)) t.built = { 100: 0, 10: 0, 1: t.n }; },
    expr: t => t.sc ? `${t.a * 10} × ${t.b * 10} = ${t.n * t.sc}` : '',
    say: t => `${t.parts[100] ? `백 판 ${t.parts[100]}개, ` : ''}십 막대 ${t.parts[10]}개, 낱개 ${t.parts[1]}개! 모두 ${t.n}`,
    act(t, a, b) { const k = +b;
      if (t.build && t.calc && a === 'ph') { t.ph = t.ph === 2 ? 1 : 2; Kit.tone(t.ph === 2 ? 330 : 520, 0, .08); say(t.ph === 2 ? '이제 덜어 내요' : '다시 쌓아요'); return; } /* 빼기(빈 벽): 쌓기 ↔ 덜기 */
      if (t.build && t.calc && (a === 'add' || a === 'sub' || a === 'del')) { const B = t.built; t.wrong = null;
        if (a === 'del') { const u = t.undo.pop(); if (u) { t.built = u; t.cnt = (t.cnt || 0) + 1; Kit.tone(260, 0, .06); } return; }
        const keep = { ...B }, H = t.three, up = m => { Kit.tone(330, 0, .12); Kit.tone(660, .1, .16); say(m); }, dn = m => { Kit.tone(660, 0, .12); Kit.tone(330, .1, .16); say(m); };
        if (a === 'add') {
          if (k === 100) { if (!H || B[100] >= 9) return; B[100]++; Kit.tone(330, 0, .07); }
          else if (k === 10) { if (B[10] >= 9) { if (!H || B[100] >= 9) return; B[10] -= 9; B[100]++; up('십 막대 10개가 모여 백 판 1개로 묶였어요!'); } else { B[10]++; Kit.tone(440, 0, .07); } }
          else if (B[1] >= 9) { if (B[10] >= 9) { if (!H || B[100] >= 9) return; B[1] = 0; B[10] -= 9; B[100]++; up('낱개 10개는 십 막대로, 십 막대 10개는 백 판으로 묶였어요!'); } else { B[1] = 0; B[10]++; up('낱개 10개가 모여 십 막대 1개로 묶였어요!'); } }
          else { B[1]++; Kit.tone(560, 0, .07); } }
        else {
          if (k === 100) { if (B[100] < 1) return; B[100]--; Kit.tone(260, 0, .07); }
          else if (k === 10) { if (B[10] < 1) { if (!H || B[100] < 1) return; B[100]--; B[10] = 10; dn('백 판 1개를 풀어 십 막대 10개로 만들었어요!'); } else { B[10]--; Kit.tone(300, 0, .07); } }
          else if (B[1] < 1) { if (B[10] < 1) { if (!H || B[100] < 1) return; B[100]--; B[10] = 9; B[1] = 10; dn('백 판 1개를 풀어 십 막대 9개와 낱개 10개로 만들었어요!'); } else { B[10]--; B[1] = 10; dn('십 막대 1개를 풀어 낱개 10개로 만들었어요!'); } }
          else { B[1]--; Kit.tone(380, 0, .07); } }
        t.undo.push(keep); t.cnt = (t.cnt || 0) + 1; t.chg = B[k] > keep[k] ? k : B[k * 10] > keep[k * 10] ? k * 10 : k; /* 방금 바뀐 블록 하나만 튄다 */ return; } /* 세 자리(three): 십 막대 10개 ↔ 백 판 1개도 묶이고 풀린다. 풀기는 한 번 누름 */
      if (t.build) { const B = t.built; t.wrong = null;
        if (a === 'add') { if (k === 10 && B[10] >= 9 && B[100] < 9) { B[10] = 0; B[100]++; t.hist.push(10); Kit.tone(330, 0, .12); Kit.tone(660, .1, .16); say('십 막대 10개가 백 판 1개로 변했어요!'); return; } /* 십 막대 10개 = 백 판: 자리가 없어 못 쌓는 일이 없게 묶어 준다 */ if (B[k] >= (k === 1 ? 12 : 9)) return; B[k]++; t.hist.push(k); Kit.tone(k === 100 ? 330 : k === 10 ? 440 : 560, 0, .07); return; }
        if (a === 'del') { const u = t.hist.pop(); if (u) { if (u === 10 && B[10] === 0 && B[100] > 0) { B[100]--; B[10] = 9; } else B[u]--; Kit.tone(260, 0, .06); } return; }
        if (a === 'pick') { t.built = { 100: t.u.includes(100) ? Math.floor(k / 100) : 0, 10: t.u.includes(10) ? Math.floor((k % (t.u.includes(100) ? 100 : 1000)) / 10) : 0, 1: t.u.includes(10) ? k % 10 : k }; if (k === t.n) say(this.say(t)); return fire(); } /* 점검 봇용 */
        return; }
      if (t.tried.includes(k)) return; t.pick = k; if (k === t.n) { say(this.say(t)); return fire(); }
      t.tried.push(k); t.wrong = k; Kit.tone(180, 0, .2); say(`${k}은 ${k > t.n ? '더 많아요' : '더 적어요'}. 블록 벽과 견주어 봐요`); if (t.tried.length === 1) adapt(0); strike(); /* 틀리면 반격(다른 장소와 같게) */ if (S.hearts <= 0) return faint(); hud(); },
    draw(t) { if (t.build && t.calc) { const sb = t.calc === '−' && (!t.sum || t.ph === 2), tg = t.sum && t.calc === '−'; return (h => tg ? h.replace(/<button class="bd-b del"[^]*?<\/button>/, `<button class="bd-b del tgl" data-a="ph"><b>${t.ph === 2 ? '쌓기로' : '덜기로'}</b></button>`) : h)(`<div class="bd">${(t.three ? [100, 10, 1] : [10, 1]).map(k => `<button class="bd-b${sb ? ' sub' : ''}" data-a="${sb ? 'sub' : 'add'}" data-b="${k}"><img src="${A}blk-${k}.webp" alt=""><i${t.three ? ' class="bd-n"' : ''}>${sb ? '−' : '+'}${t.three ? (t.sc > 1 ? ({ 100: '1만', 10: '1000', 1: '100' })[k] : k) : ''}</i></button>`).join('')}<button class="bd-b del" data-a="del"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-3" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="ck-btn" data-a="fire">다 됐다!</button></div>`); }
      if (t.build) return `<div class="bd">${t.u.slice().sort((a, b) => b - a).map(k => `<button class="bd-b" data-a="add" data-b="${k}"><img src="${A}blk-${k}.webp" alt=""><i>+</i></button>`).join('')}<button class="bd-b del" data-a="del"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-3" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="ck-btn" data-a="fire">다 됐다!</button></div>`;
      return `<div class="pk">${t.cards.map(k => `<button class="pk-card${t.tried.includes(k) ? ' no' : ''}${F.guide && k === t.n ? ' hint' : ''}" style="background-image:url(${A}card-hammer.webp)" data-a="pick" data-b="${k}"><b>${k}</b></button>`).join('')}</div>`; },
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
  // ── 한 번에 뛰기: 도둑이 서 있는 돌까지 몇 칸인지 셈해서 장화를 고른다. 무대는 강, 아래는 장화 넷 ──
  leap: {
    label: '몇 칸 뛸까', stage: 'wide', pick: 1,
    make(o) { if (o.div) { /* 나눗셈(3학년): N 을 step 씩 몇 번 뛸 수 있나. tens=몫이 몇십(10번씩 큰 뜀), rem=나머지가 남는다 */
        let step, d; do { step = o.k[rnd(0, o.k.length - 1)]; d = o.tens ? 10 * rnd(1, 4) : o.ten ? [10, 11, 12, 13, 14, 20, 21, 22, 23, 30, 31, 32][rnd(0, 11)] : rnd(o.q[0], o.q[1]); } while (o.ten ? step * d > 99 || Math.floor(step * d / 10) % step /* 내림 없는 (몇십몇)÷(몇)만 */ : o.tens && (step * d > 90 || d === 10 && Math.random() < .6)); /* 몫 10(한 번 뛰면 끝)이 절반을 넘지 않게 */
        const big = o.tens ? 10 : 1, r = o.rem ? rnd(1, step - 1) : 0, N = step * d + r, opt = new Set([d]);
        (o.tens ? [d / 10, d + 10, d - 10, d + 20, d * 10, d + 30] : [d + 1, d - 1, d + 2, d - 2, d + 3, d + 4]).sort(() => Math.random() - .5).forEach(x => { if (x > 0 && opt.size < 5) opt.add(x); }); /* 나눗셈 길은 보기 5장: 찍어서 맞을 확률을 낮춘다 */
        return { div: 1, lab: '몇 번 뛸까', step, big, r, N, a: 0, b: d / big, d, back: 0, fog: 9, cards: [...opt].sort(() => Math.random() - .5), tried: [], miss: 0, at: 0, seen: [], q: r ? `${N}까지 ${step}씩 몇 번 뛸 수 있을까?` : `${step}씩 몇 번 뛰면 ${N}?` }; }
      if (o.k) { const step = o.k[rnd(0, o.k.length - 1)], d = rnd(2, o.max || 9), opt = new Set([d]); [d + 1, d - 1, d + 2, d - 2, d + 3].sort(() => Math.random() - .5).forEach(x => { if (x > 0 && opt.size < 4) opt.add(x); });
        return { step, a: 0, b: d, d, back: 0, fog: 9, cards: [...opt].sort(() => Math.random() - .5), tried: [], miss: 0, at: 0, seen: [], q: `${step}씩 몇 번 뛰면 ${step * d}?` }; }
      const d = rnd(o.dmin, o.dmax), back = o.both ? rnd(0, 1) : o.back ? 1 : 0, lo = rnd(o.lo, o.hi), a = back ? lo + d : lo, b = back ? lo : lo + d;
      const opt = new Set([d]); [d + 1, d - 1, d + 2, d - 2, d + 3].sort(() => Math.random() - .5).forEach(x => { if (x > 0 && opt.size < 4) opt.add(x); });
      return { a, b, d, back, fog: o.fog || 0, cards: [...opt].sort(() => Math.random() - .5), tried: [], miss: 0, at: a, seen: [], q: back ? '뒤로 몇 칸 뛰면 잡을까?' : '몇 칸 뛰면 잡을까?' }; },
    ok: t => t.at === t.b, why: () => '', auto(t) { t.at = t.b; },
    expr: t => t.div ? `${t.N} ÷ ${t.step} = ${t.d}${t.r ? '…' + t.r : ''}` : t.step ? `${t.step} × ${t.d} = ${t.step * t.d}` : `${t.a} ${t.back ? '−' : '+'} ${t.d} = ${t.b}`,
    shown(t, v) { if (t.step && t.clear) return v <= t.b; /* 돌이 다 보이는 길: 돌을 세어 몇 번인지 정한다 */ if (t.step) return v === t.a || (v === t.b && !t.mul) || t.seen.includes(v); /* 곱셈 디딤: 도착 돌 숫자는 뛰어서 드러난다 */ const f = Math.max(0, t.fog - t.miss); return v === t.a || v === t.b || t.seen.includes(v) || f === 0 || (f === 1 && Math.abs(v - t.a) === 1); },
    mount(t, el) { if (t.busy) return; const lo = t.ten && t.at >= 10 ? Math.max(0, Math.min(Math.floor(t.at / 10) * 10, t.b - 3) - 1) : /* 도착해도 지나온 돌이 두세 개 보이게 */ Math.min(t.a, t.b) - 1 /* 0 에서 떠날 때도 왼쪽에 한 칸 비워 주인공이 화면 밖으로 잘리지 않게 */, hi = Math.max(t.a, t.b) + 1, n = hi - lo + 1, far = n > 8, /* 9칸 넘는 길은 모두: 주인공·몬스터가 가장 작은 크기로 줄지 않게 */ PX = u => far ? 6 + u * 88 / n : u * 100 / n, /* 긴 길: 양 끝에 여백 */ hs = document.getElementById('hero').src || A + 'hero-base.webp', ms = A + (F.mn || 'mon-thief') + '.webp'; let st = '';
      for (let v = lo; v <= hi; v++) { if (v < 0) continue; const on = this.shown(t, v); if (t.ten && !on && n > 14) continue; /* 긴 길: 디딘 돌만 그린다 */ st += `<div class="lp-st${on ? '' : ' fog' + (t.mul ? ' mq' : '')}${v === t.b ? ' goal' : ''}" data-v="${v}" style="left:${PX(v - lo + .5)}%"><img src="${A}${on ? 'stone' : 'stone-fog'}.webp" alt=""><b>${on ? (t.r && v === t.b && !t.ph2 ? t.N : v * (t.step || 1) * (t.big || 1)) : t.mul ? '?' : ''}</b>${t.step && !t.ten && v < t.b && (v === t.a || (t.seen.includes(v) && t.seen.includes(v + 1))) ? `<span class="lp-arc"><em>${t.big > 1 ? `10번 = ${t.step * 10}` : `+${t.step}`}</em></span>` : ''}${v === (t.hop ? t.at : t.a) ? `<div class="lp-hero hbig${t.back ? ' flip' : ''}">${heroHTML()}</div>` : ''}${v === t.b ? `<img class="lp-mon${t.back ? ' flip' : ''}" src="${ms}" style="filter:${F.mf || 'none'}" alt="">` : ''}</div>`; }
      const fogImg = `<img src="${A}stone-fog.webp" alt="">`, mist = t.step && !t.clear && t.b - t.a > 1 && (t.ten ? t.at < t.b - 1 && n > 14 : !t.seen.length) ? t.ten ? `<i class="lp-mist" style="left:${PX(t.at - lo + 1)}%;width:${(t.b - t.at - 1) * (far ? 88 : 100) / n}%"></i>` : `<i class="lp-mist" style="left:${(t.a - lo + 1) * 100 / n}%;width:${(t.b - t.a - 1) * 100 / n}%"></i>` : ''; /* 안개 띠에는 돌을 그리지 않는다 — 셋만 그리면 세는 아이가 틀린다(판정 바퀴 52) */ /* 사이 돌은 몇 개든 안개 돌 셋으로만 보인다 */
      el.innerHTML = `<div class="lp-river${t.step ? ' mul' : ''}" style="--n:${far ? 7 : n}">${st}${mist}</div>${t.guess ? `<div class="st-val"><small>내 예상</small><b>${t.g || '?'}</b>${t.gv ? '' : t.step ? '번' : '칸'}</div>` : ''}`; }, /* 정하는 값은 조작부가 아니라 무대에 크게(회장 12/27) */ /* 긴 길: 돌·주인공 크기는 7칸 길만큼(자리만 실제 비율) — 글자만 떠 보이던 것(판정 바퀴 52) */
    act(t, a, b) { const k = +b; if (t.busy || t.tried.includes(k)) return; t.busy = 1; F.busy = true; const kk = t.big > 1 ? k / t.big : k, whole = Number.isInteger(kk), to = whole ? t.a + (t.back ? -kk : kk) : t.a, /* 몇십 몫: 카드 수 ÷ 10 = 큰 뜀 횟수. 10의 배수가 아닌 카드는 제자리 뜀(모자람) */ box = document.getElementById('stage'), hero = box.querySelector('.lp-hero'), X = v => box.querySelector(`[data-v="${v}"]`), from = X(t.a), dst = X(to);
      const dx = (dst ? dst.offsetLeft : (to < t.a ? -40 : box.clientWidth + 10)) - from.offsetLeft - (to === t.b ? (t.back ? -1 : 1) * from.offsetWidth * .45 : 0), hops = t.step ? (whole ? Math.max(1, kk) : 1) : 1, h = Math.min(90, 30 + Math.abs(dx / hops) * .35), dur = t.step ? 420 * hops : 620, kf = [{ transform: 'translate(0,0)' }], mx = t.back ? -dx : dx; /* 뒤로 뛸 때는 주인공이 좌우로 뒤집혀 있어(scale:-1) 옮기는 방향도 뒤집어 준다 */
      for (let i = 0; i < hops; i++) { kf.push({ transform: `translate(${mx * (i + .5) / hops}px,${-h}px)` }, { transform: `translate(${mx * (i + 1) / hops}px,0)` }); Kit.tone(520 + i * 40, i * dur / hops / 1000, .08); }
      if (t.step && whole) say(Array.from({ length: kk }, (_, i) => t.step * (t.big || 1) * (i + 1)).join(', '));
      hero.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' });
      setTimeout(() => { if (F.task !== t) return;
        if (to === t.b) { t.at = to; Kit.tone(880, 0, .12); Kit.tone(1175, .1, .2); say(`잡았다!  ${this.expr(t)}${t.r ? `  ${t.r}걸음 남아요` : ''}`); F.eq = this.expr(t); Kit.tone(1320, .22, .25); const m = box.querySelector('.lp-mon'); if (m) m.animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-12deg) scale(1.15)' }, { transform: 'translateY(0) rotate(8deg)' }, { transform: 'none' }], 380); box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }], 220); setTimeout(() => { if (F.task === t) { t.busy = 0; F.busy = false; fire(); } }, 520); return; }
        t.tried.push(k); t.miss++; if (dst) t.seen.push(to); if (t.step) for (let v = 1; v < to; v++) t.seen.push(v); Kit.tone(180, 0, .2); const wet = !dst;
        say(wet ? `${k}${t.step ? '번' : '칸'}은 너무 멀어요. 풍덩!` : t.step ? `${t.step}씩 ${k}번은 ${t.step * k}!  ${k < t.d ? '더' : '덜'} 뛰어야 해요` : `${k}칸 뛰면 ${to}번 돌!  ${Math.abs(to - t.a) < t.d ? '더 멀리' : '조금 덜'} 뛰어요`); if (t.miss === 1) adapt(0);
        { const m = box.querySelector('.lp-mon'), hr = hero.getBoundingClientRect(), mr = m ? m.getBoundingClientRect() : hr, gx = (hr.left - mr.left) * (t.back ? -1 : 1) * .8; /* 틀림 = 몬스터가 달려와 친다(반격), 방패가 없으면 하트 하나 */
          if (m) m.animate([{ transform: 'none' }, { transform: `translate(${gx}px,-18px) scale(1.3) rotate(-12deg)`, offset: .45 }, { transform: `translate(${gx}px,0) scale(1.3)`, offset: .6 }, { transform: 'none' }], { duration: 520 });
          box.animate([{ transform: 'translateX(0)', filter: 'none' }, { transform: 'translateX(-9px)', filter: 'brightness(1.35)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(0)', filter: 'none' }], { duration: 300, delay: 220 });
          const lost = strike(), ms = document.getElementById('msg'); if (ms) ms.textContent = ms.textContent.replace('!  ', '! ') + (lost ? ' 반격!' : ' 막았다!'); }
        hero.animate([{ transform: `translate(${mx}px,0)` }, { transform: `translate(${mx}px,${wet ? 40 : 0}px)`, opacity: wet ? .2 : 1, offset: .5 }, { transform: 'translate(0,0)' }], { duration: 900, fill: 'forwards' });
        setTimeout(() => { if (F.task === t) { t.busy = 0; F.busy = false; if (S.hearts <= 0) return faint(); hud(); } }, 950); }, dur + 20); },
    draw(t) { return `<div class="pk">${t.cards.map(k => `<button class="pk-card${t.tried.includes(k) ? ' no' : ''}${F.guide && k === t.d ? ' hint' : ''}" style="background-image:url(${A}card-boot.webp)" data-a="jump" data-b="${k}"><b>${k}</b></button>`).join('')}</div>`; },
  },
  // ── 똑같이 나눠 주기(3학년 나눗셈): 바구니의 열매 N개를 배고픈 몬스터 k마리에게 한 개씩 돌린다. 다 돌리면 한 마리 몫이 곧 N ÷ k ──
  share: {
    label: '똑같이 나눠 줘요', stage: 'wide',
    make(o) { let k, d, g = 0; do { k = o.k[rnd(0, o.k.length - 1)]; d = rnd(o.q ? o.q[0] : 2, o.q ? o.q[1] : 9); } while (o.ten && g++ < 300 && (k * d > 99 || d % 10 === 0 || Math.floor(k * d / 10) % k)); const N = k * d, opts = new Set([d]); if (o.ten) { const gr = Math.floor(d / 10) + Math.floor(d % 10 / 5) + Math.floor(d % 5 / 2) + d % 5 % 2; return { k, d, N, each: 0, amts: [1, 2, 5, 10], gr, hist: [], q: `열매 ${N}개를 ${k}마리에게 똑같이!` }; } /* (몇십몇)÷(몇): 10개씩 먼저 주고 낱개를 준다 */ if (o.est) [d + 1, d - 1, d + 2, d - 2, d + 3, d + 4].sort(() => Math.random() - .5).forEach(x => { if (x > 0 && opts.size < 5) opts.add(x); }); return { k, d, N, each: 0, amts: o.est ? (d <= 2 ? [1, 2, 3, 5] : [...new Set([1, 2, d, d + rnd(1, 2)])]) /* 단추는 넷까지. 몫보다 큰 단추가 섞여 있어 맨 끝 단추가 답이 아니다 */.sort((a, b) => a - b) : null, hist: [], q: `열매 ${N}개를 ${k}마리에게 똑같이!` }; },
    left: t => t.N - t.each * t.k,
    ok(t) { return this.left(t) === 0; },
    why(t) { const lf = this.left(t); return t.each === 0 ? '한 마리에게 몇 개씩 줄지 먼저 정해요' : lf > 0 ? `${t.each}개씩 주면 ${lf}개가 남아요. 더 줄 수 있어요` : `${t.each}개씩 주려면 ${t.each * t.k}개가 필요해요. ${-lf}개 모자라요`; },
    auto(t) { t.each = t.d; t.hist = [t.d]; },
    sharp: t => !t.miss && t.each > 0 && (t.gr ? t.hist.length <= t.gr + 2 : t.amts ? t.hist.length <= 2 : true), /* 처음 낸 답이 맞으면 딱(10개씩 먼저·어림 두 번 안) */ /* 어림이 좋아 두 번 안에 끝냄 → 보너스 */
    slow: t => t.gr ? t.hist.length > t.gr + 3 : !!t.amts && t.hist.length > 3, /* 조금씩만 눌러 끝냄 → 얼리기만 */
    expr: t => `${t.N} ÷ ${t.k} = ${t.each}`,
    mount(t, el) { const ms = A + (F.mn || 'mon-thief') + '.webp', c = t.k <= 5 ? t.k : Math.ceil(t.k / 2), lf = this.left(t), dots = n => '<s></s>'.repeat(Math.max(0, n));
      el.innerHTML = `<div class="sh-sc"><div class="sh-hero${t.k > 5 ? ' many' : ''}"><div class="hbig">${heroHTML()}</div><div class="sh-bk${t.pop && t.miss ? ' shp' : ''}"><u>${dots(Math.min(t.miss ? lf : t.N, 30))}</u><b>${t.miss ? (lf < 0 ? `−${-lf}` : lf) : t.N}</b></div></div><div class="sh-mons" style="--c:${c}">${Array.from({ length: t.k }, (_, i) => `<div class="sh-m${t.pop ? ' shp' : ''}${t.miss && lf === 0 ? ' shf' : ''}" style="animation-delay:${i * 45}ms"><img src="${ms}" style="filter:${F.mf || 'none'}" alt=""><u>${dots(t.each)}</u><b>${t.each}</b></div>`).join('')}</div></div>`; t.pop = 0; },
    act(t, a, b) { const tail = () => t.miss ? `, 바구니 ${this.left(t)}개` : ''; if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(`${t.miss ? '' : '한 번에 딱! '}${t.k}마리가 ${t.each}개씩!  ${this.expr(t)}`); } else if (t.each > 0) t.miss = 1; /* 한 번 틀리면 바구니에 남은 수가 보인다 */ return fire(); }
      if (t.amts) { if (a === 'back') { const n = t.hist.pop(); if (!n) { Kit.tone(200, 0, .08); return; } t.each -= n; t.pop = 0; Kit.tone(360, 0, .06); say(`${n}개씩 거뒀어요. 한 마리 ${t.each}개${tail()}`); return; }
        const n = +b; if (t.each + n > 99) { Kit.tone(200, 0, .12); return; }
        t.each += n; t.hist.push(n); t.pop = 1; for (let i = 0; i < Math.min(t.k, 5); i++) Kit.tone(520 + i * 60, i * .05, .06); say(`${n}개씩 더 → 한 마리 ${t.each}개${tail()}`); return; }
      const n = +b; if (n > 0 && t.each + n > 99) { Kit.tone(200, 0, .1); return; } if (n < 0 && t.each + n < 0) { Kit.tone(200, 0, .08); return; }
      t.each += n; t.pop = n > 0 ? 1 : 0; for (let i = 0; i < Math.min(t.k, 5); i++) Kit.tone(n > 0 ? 520 + i * 60 : 360, i * .05, .06); say(n > 0 ? `${t.k}마리에게 ${n}개씩 → 한 마리 ${t.each}개${tail()}` : `다시 거뒀어요. 한 마리 ${t.each}개${tail()}`); },
    draw(t) { const lf = t.miss ? this.left(t) : 1; if (t.amts) return `<div class="tl-btns wood sh-btns six"><button data-a="back"><span>거두기</span></button>${t.amts.map(n => `<button data-a="give" data-b="${n}" class="gold"><span>${n}<small>개씩 더</small></span></button>`).join('')}<button data-a="done" class="${lf === 0 ? 'shgo' : ''}"><span>나눠 줘!</span></button></div>`; return `<div class="tl-btns wood sh-btns"><button data-a="give" data-b="-1"><span>거두기<small>−1개씩</small></span></button><button data-a="give" data-b="1" class="gold"><span>나눠 주기<small>1개씩</small></span></button><button data-a="give" data-b="2" class="gold"><span>나눠 주기<small>2개씩</small></span></button><button data-a="done" class="${lf === 0 ? 'shgo' : ''}"><span>나눠 줘!</span></button></div>`; },
  },
  // ── 시계 새: 새의 배가 시계. 바늘이 혼자 돌고, 말한 시각이 된 순간 종 단추를 누른다. 무대(몬스터 자리)에서 벌어지고 아래는 단추 하나 ──
  clock: {
    label: '딱 그때 눌러요', stage: 1,
    words: (h, m) => `${h}시${m ? ` ${m}분` : ''}`,
    make(o) { const st = o.step, h = rnd(1, 12), m = st === 60 ? 0 : st === 30 ? [0, 30, 30][rnd(0, 2)] : rnd(1, 60 / st - 1) * st, t = { h, m, st, mins: o.mins, miss: 0 }; this.rewind(t); t.q = `${this.words(h, m)}에 잠들어요`; return t; },
    rewind(t) { const v = ((t.h % 12) * 60 + t.m - rnd(3, 6) * t.st + 720) % 720; t.ch = Math.floor(v / 60) || 12; t.cm = v % 60; },
    ahead: t => (((t.ch % 12) * 60 + t.cm) - ((t.h % 12) * 60 + t.m) + 720) % 720, // 목표를 지난 뒤 흐른 분
    ok: t => t.ch === t.h && t.cm === t.m,
    why: () => '',
    auto(t) { t.ch = t.h; t.cm = t.m; },
    tick(t) { const v = ((t.ch % 12) * 60 + t.cm + t.st) % 720; t.ch = Math.floor(v / 60) || 12; t.cm = v % 60; const past = this.ahead(t); if (past >= 3 * t.st && past < 360) this.rewind(t); this.hands(t); Kit.tone(t.cm === t.m ? 660 : 520, 0, .03); },
    hands(t) { const el = document.getElementById('stage'); if (!el || !el.firstChild) return; el.querySelector('.ck-h').style.transform = `rotate(${(t.ch % 12 + t.cm / 60) * 30}deg)`; el.querySelector('.ck-m').style.transform = `rotate(${t.cm * 6}deg)`; const btn = document.querySelector('.ck-btn'); if (btn) btn.classList.toggle('hint', !!F.guide && this.ok(t)); },
    mount(t, el) { if (el.task !== t) { el.task = t; const at = (k, r) => `left:${(50 + r * Math.sin(k * Math.PI / 6)).toFixed(1)}%;top:${(59.3 - r * Math.cos(k * Math.PI / 6)).toFixed(1)}%`, ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const bird = false; el.innerHTML = `<div class="ck-bird">${bird ? `<img src="${A}mon-clockbird.webp" alt="">` : `<img class="ck-holder" src="${A}${F.mn}.webp" style="filter:${F.mf || 'none'}" alt=""><i class="ck-face">${t.L && t.L.o && t.L.o.step === 1 ? `<svg class="ck-tk" viewBox="0 0 100 100">${Array.from({ length: 60 }, (_, i) => i % 5 ? `<line x1="50" y1="4.5" x2="50" y2="7.5" transform="rotate(${i * 6} 50 50)"/>` : '').join('')}</svg>` : ''}</i>`}${ks.map(k => `<b style="${at(k, 17)}">${k}</b>`).join('')}${t.mins ? ks.map(k => `<small style="${at(k, 25.5)}">${k * 5 % 60}</small>`).join('') : ''}<img class="ck-h" src="${A}hand-hour.webp" alt=""><img class="ck-m" src="${A}hand-min.webp" alt=""><svg class="ck-gap" viewBox="0 0 200 200" style="position:absolute;left:49.9%;top:59.3%;width:44.7%;transform:translate(-50%,-50%);overflow:visible"></svg></div>`; }
      this.hands(t); clearInterval(this.timer); this.timer = setInterval(() => { if (F.task !== t || !el.offsetParent) return clearInterval(this.timer); if (t.hold || F.lesson || F.busy || F.frozen || F.mode || document.hidden || document.getElementById('ov').classList.contains('on')) return; this.tick(t); }, 1200); },
    gap(t) { const el = document.querySelector('.ck-gap'); if (!el) return; const hr = t.st >= 30, a = hr ? (t.ch % 12 + t.cm / 60) * 30 : t.cm * 6, z = hr ? (t.h % 12 + t.m / 60) * 30 : t.m * 6, sweep = (z - a + 360) % 360 || 360, P = d => `${(100 + 62 * Math.sin(d * Math.PI / 180)).toFixed(1)} ${(100 - 62 * Math.cos(d * Math.PI / 180)).toFixed(1)}`;
      el.innerHTML = `<path d="M${P(a)} A62 62 0 ${sweep > 180 ? 1 : 0} 1 ${P(z === a ? z - .1 : z)}" fill="none" stroke="#f43f5e" stroke-width="14" stroke-opacity=".75" stroke-linecap="round"/>`; },
    act(t) { if (t.wait > Date.now()) return; if (this.ok(t)) return fire();
      t.wait = Date.now() + 2200; t.miss++; t.hold = 1; Kit.tone(180, 0, .2); this.gap(t); { const lost = strike(); say(lost ? '아직이에요! 반격당했어요. 빨간 띠만큼 더!' : '아직이에요! 방패가 막았어요. 빨간 띠만큼 더!'); if (S.hearts <= 0) return faint(); } const b = document.querySelector('.ck-bird'); if (b) b.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(5deg)' }, { transform: 'none' }], 420); if (t.miss === 1) adapt(0);
      setTimeout(() => { if (F.task !== t) return; t.hold = 0; this.rewind(t); const g = document.querySelector('.ck-gap'); if (g) g.innerHTML = ''; this.hands(t); }, 1800); },
    draw(t) { return `<button class="ck-btn" data-a="now"><span>지금이야!</span></button>`; },
  },
  // ── 도형 방패: 꼭짓점과 변을 하나씩 눌러 세면서 부순다. 원은 누를 곳이 없다 ──
  verts: {
    label: '꼭짓점과 변을 모두 눌러요', stage: 'board',
    mount(t, el) { el.innerHTML = this.board(t); },
    draw() { return `<button class="ck-btn" data-a="fire">다 됐다!</button>`; },
    make(o) { const n = o.n[rnd(0, o.n.length - 1)], jit = n >= 5 ? 5 : 14, r0 = n >= 5 ? 78 : 64; let pts, g = 0; /* 변이 짧으면 손가락으로 못 누른다: 가장 짧은 변이 68 이상이 될 때까지 다시 뽑는다 */
      do { const off = Math.random() * 360; pts = Array.from({ length: n }, (_, i) => { const a = (off + i * 360 / n + rnd(-jit, jit)) * Math.PI / 180, r = rnd(r0, 84); return [+(110 + r * Math.cos(a)).toFixed(1), +(86 + r * .92 * Math.sin(a)).toFixed(1)]; }); }
      while (g++ < 80 && pts.some((p, i) => Math.hypot(p[0] - pts[(i + 1) % n][0], p[1] - pts[(i + 1) % n][1]) < 68));
      const V = o.easy ? '뾰족한 곳' : '꼭짓점', E = o.easy ? '곧은 선' : '변'; return { n, pts, v: [], e: [], V, E, easy: o.easy, q: `방패의 ${V}과 ${E}을 모두 눌러요` }; },
    ok: t => t.v.length === t.n && t.e.length === t.n,
    why: t => { t.miss = 1; return t.v.length < t.n ? `빨간 곳이 남았어요. ${t.V}을 눌러요` : `빨간 선이 남았어요. ${t.E}을 눌러요`; },
    auto(t) { t.v = t.pts.map((_, i) => i); t.e = t.pts.map((_, i) => i); },
    act(t, a, b) { const L = a === 'v' ? t.v : t.e; if (L.includes(+b)) return; L.push(+b); Kit.tone(440 + L.length * 70, 0, .08); if (this.ok(t)) say(`${t.V} ${t.n}개, ${t.E} ${t.n}개 → ${(t.easy ? EASY : SHAPE)[t.n] || SHAPE[t.n]}!`); },
    hit(t, X, Y) { const svg = document.querySelector('#stage .vt-svg'); if (!svg || !t.n) return null; const r = svg.getBoundingClientRect(); if (X < r.left - 6 || X > r.right + 6 || Y < r.top - 6 || Y > r.bottom + 6) return null;
      const m = svg.getScreenCTM().inverse(), x = m.a * X + m.c * Y + m.e, y = m.b * X + m.d * Y + m.f, n = t.n, P = t.pts, len = i => Math.hypot(P[i][0] - P[(i + 1) % n][0], P[i][1] - P[(i + 1) % n][1]);
      let vi = 0, vd = 1e9, ei = 0, ed = 1e9; P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < vd) { vd = d; vi = i; } const q = P[(i + 1) % n], L2 = len(i) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / L2)), e = Math.hypot(p[0] + u * (q[0] - p[0]) - x, p[1] + u * (q[1] - p[1]) - y); if (e < ed) { ed = e; ei = i; } });
      const rv = Math.min(26, .25 * Math.min(len(vi), len((vi + n - 1) % n))), vOn = t.v.includes(vi), eOn = t.e.includes(ei), V = ['v', vi], E = ['e', ei];
      if (vd <= rv) return !vOn ? V : (!eOn && ed <= 34 ? E : []); /* 이미 누른 꼭짓점 위를 또 누르면 곁의 변으로 */
      if (ed <= 34) return !eOn ? E : (!vOn && vd <= 40 ? V : []);
      return vd <= 40 && !vOn ? V : []; },
    board(t) { let s = t.n ? `<polygon points="${t.pts.map(p => p.join(',')).join(' ')}" fill="#7dd3fc" fill-opacity=".85"/>` : `<circle cx="110" cy="86" r="70" fill="#7dd3fc" stroke="#12304f" stroke-width="6"/>`;
      t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.n], on = t.e.includes(i); s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${on ? '#fbbf24' : t.miss ? '#ef4444' : '#12304f'}" stroke-width="${on ? 9 : 7}" stroke-linecap="round"/><line data-a="e" data-b="${i}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#0000" stroke-width="34"/>`; });
      t.pts.forEach((p, i) => { const on = t.v.includes(i); s += `<circle data-a="v" data-b="${i}" cx="${p[0]}" cy="${p[1]}" r="18" fill="#0000"/>${on || t.miss ? `<circle cx="${p[0]}" cy="${p[1]}" r="${on ? 13 : 9}" fill="${on ? '#fb7185' : '#ef4444'}" stroke="#12304f" stroke-width="3" pointer-events="none"/>` : ''}${on ? `<text x="${p[0]}" y="${p[1] + 5}" font-size="14" font-weight="900" text-anchor="middle" fill="#fff" pointer-events="none">${t.v.indexOf(i) + 1}</text>` : ''}`; });
      return `<svg class="vt-svg" viewBox="-6 -8 232 188">${s}</svg><div class="bk-now">${t.n ? `${t.V} <b>${t.v.length}</b>개 · ${t.E} <b>${t.e.length}</b>개` : '누를 곳이 없어요. 바로 쏴요!'}</div>`; },
  },
  // ── 점판: 점을 이어 도형을 직접 만든다 ──
  geo: {
    label: '점을 이어 만들어요', stage: 'board',
    mount(t, el) { el.innerHTML = this.board(t); },
    draw() { return `<button class="ck-btn" data-a="fire">다 됐다!</button>`; },
    make(o) { const k = o.k[rnd(0, o.k.length - 1)], nm = (o.easy ? EASY : SHAPE)[k] || SHAPE[k]; return { k, sel: [], G: 4, q: `점 ${k}개를 이어 ${nm}${'세모네모'.includes(nm) ? '를' : '을'} 만들어요` }; },
    P: (t, i) => [34 + (i % t.G) * 50, 22 + Math.floor(i / t.G) * 44],
    hull(t) { const ps = t.sel.map(i => this.P(t, i)).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = arr => { const h = []; arr.forEach(p => { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }; return ps.length < 3 ? ps : half(ps).concat(half(ps.slice().reverse())); },
    ok(t) { return t.sel.length === t.k && this.hull(t).length === t.k; },
    why(t) { return t.sel.length < t.k ? `점을 ${t.k}개 골라요. 지금 ${t.sel.length}개예요` : t.sel.length > t.k ? `점이 너무 많아요. ${t.k}개만 남겨요` : '한 줄로 늘어선 점이 있어요. 꺾이게 골라요'; },
    auto(t) { t.sel = { 3: [0, 3, 13], 4: [0, 3, 15, 12], 5: [1, 7, 15, 12, 4], 6: [1, 2, 7, 14, 13, 4] }[t.k]; },
    act(t, a, b) { const i = +b, at = t.sel.indexOf(i); at >= 0 ? t.sel.splice(at, 1) : t.sel.push(i); Kit.tone(at >= 0 ? 300 : 500 + t.sel.length * 60, 0, .06); if (this.ok(t)) say(`꼭짓점 ${t.k}개, 변 ${t.k}개 → ${SHAPE[t.k]} 완성!`); },
    board(t) { const h = this.hull(t); let s = h.length > 1 ? `<polygon points="${h.map(p => p.join(',')).join(' ')}" fill="${this.ok(t) ? '#86efac' : '#7dd3fc'}" fill-opacity=".7" stroke="#12304f" stroke-width="4" stroke-linejoin="round"/>` : '';
      for (let i = 0; i < t.G * t.G; i++) { const [x, y] = this.P(t, i), on = t.sel.includes(i); s += `<circle data-a="dot" data-b="${i}" cx="${x}" cy="${y}" r="21" fill="#0000"/><circle cx="${x}" cy="${y}" r="${on ? 11 : 7}" fill="${on ? '#fb7185' : '#e2e8f0'}" stroke="#12304f" stroke-width="2.5" pointer-events="none"/>`; }
      return `<svg class="vt-svg" viewBox="0 0 220 176">${s}</svg><div class="bk-now">고른 점 <b>${t.sel.length}</b>개 / ${t.k}개</div>`; },
  },
};
// ── 자: 수 팻말(37cm, 1m 30cm)을 보고 1m·10cm·1cm 막대를 놓아 길이를 만든다. 놓는 동안 합계는 보이지 않고 '다 됐다' 뒤에 견준다 ──
const CM = n => n >= 100 ? `${Math.floor(n / 100)}m${n % 100 ? ` ${n % 100}cm` : ''}` : `${n}cm`;
TOOLS.ruler = { ...TOOLS.blocks, label: '막대 놓기',
  make(o) { const st = o.step || 1; let n; do n = Math.round(rnd(o.lo, o.hi) / st) * st; while (n % 100 === 0 && o.hi > 100 && !o.whole);
    const bad = [n + 10, n - 10, n + 1, n - 1, n + 100, n - 100].filter(x => x > 0 && x % st === 0);
    return { n, d: n, u: o.u, max: o.hi <= 60 ? 60 : 200, build: true, cm: 1, lab: '막대 놓기', built: { 100: 0, 10: 0, 1: 0 }, hist: [], parts: { 100: Math.floor(n / 100), 10: Math.floor(n / 10) % 10, 1: n % 10 }, cards: [n].concat(bad.slice(0, 3)).sort(() => Math.random() - .5), tried: [], ...(o.sum ? (b => ({ ask: `${CM(n - b)} + ${CM(b)}`, q: `${CM(n - b)} + ${CM(b)}만큼 막대를 놓아요` }))(st >= 10 || n % 10 === 0 ? 10 * rnd(1, Math.floor(n / 10) % 10) : 10 * rnd(0, Math.min(3, Math.floor(n / 10) % 10)) + rnd(1, n % 10)) /* 자리마다 넘치지 않게 가른다(막대는 9개까지) */ : { q: `${CM(n)}만큼 막대를 놓아요` }) }; }, /* sum: 길이의 합(2학년 2학기) — 물음의 수를 그대로 옮겨서는 안 끝난다 */
  // 막대는 누른 순서대로 한 줄에 이어 붙고, 길이는 실제 비율 그대로다(1m 막대 = 10cm 막대 10개 길이). 아래 자는 10cm 마다 눈금
  mount(t, el) { const w = t.wrong, M = t.max, c = { 100: 'm', 10: 't', 1: 'o' }, pc = k => (k / M * 100).toFixed(3);
    el.innerHTML = `<div class="gl"><div class="rl"><div class="rl-line">${t.hist.map(k => `<i class="rl-s ${c[k]}" style="width:${pc(k)}%"></i>`).join('')}</div><div class="rl-base" style="background-size:${pc(10)}% 100%">${M > 100 ? `<em style="left:${pc(100)}%">1m</em><em style="left:100%">2m</em>` : ''}</div></div>${w != null ? `<div class="gl-cmp"><b>${CM(w)}</b></div>` : ''}</div>`; },
  act(t, a, b) { if (a === 'add' && this.tot(t) + +b > t.max) { say('자가 여기까지예요. 더 놓을 수 없어요'); return; } return TOOLS.blocks.act.call(this, t, a, b); },
  why(t) { const w = this.tot(t); t.wrong = w; return `내 막대는 ${w ? CM(w) : '0cm'}! ${t.ask || CM(t.n)}보다 ${w > t.n ? '길어요' : '짧아요'}`; },
  say: t => `${CM(t.n)} 딱 맞아요!`,
  draw(t) { const nm = { 100: '1m', 10: '10cm', 1: '1cm' }, c = { 100: 'm', 10: 't', 1: 'o' };
    return `<div class="bd">${t.u.slice().sort((a, b) => b - a).map(k => `<button class="bd-b rl-b" data-a="add" data-b="${k}"><span class="rl-s ${c[k]}"></span><em>${nm[k]}</em></button>`).join('')}<button class="bd-b del" data-a="del"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-3" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="ck-btn" data-a="fire">다 됐다!</button></div>`; },
};
// ── 바늘 돌리기: 시계를 읽고 '20분 뒤'가 되도록 긴바늘을 직접 돌린다. 돌리는 동안 시각 글자는 보이지 않고 '다 됐다' 뒤에 견준다 ──
const DUR = n => n >= 60 ? `${Math.floor(n / 60)}시간${n % 60 ? ` ${n % 60}분` : ''}` : `${n}분`;
TOOLS.dial = { ...TOOLS.clock, label: '바늘 돌리기',
  make(o) { const h0 = rnd(1, 11), m0 = o.zero ? 0 : 5 * rnd(0, 11), st = o.step || 5, add = st * rnd(Math.ceil(o.lo / st), Math.floor(o.hi / st)), tot = h0 * 60 + m0 + add;
    return { ch: h0, cm: m0, s0: h0 * 60 + m0, add, sum: 0, h: Math.floor(tot / 60) % 12 || 12, m: tot % 60, st: 5, mins: o.to ? 0 : 1, u: o.u, hist: [], miss: 0, d: add, dial: 1, to: o.to ? 1 : 0, q: o.to ? `${Math.floor(tot / 60) % 12 || 12}시${tot % 60 ? ` ${tot % 60}분이` : '가'} 되게 바늘을 돌려요` : `${DUR(add)} 지나게 바늘을 돌려요` }; }, /* to: 될 시각만 알려 준다 — 얼마나 돌릴지는 시계를 읽고 정한다 */
  set(t) { const tot = t.s0 + t.sum; t.ch = Math.floor(tot / 60) % 12 || 12; t.cm = tot % 60; },
  mount(t, el) { TOOLS.clock.mount.call(this, t, el); clearInterval(this.timer); if (t.bad && !t.to) this.gap(t); if (t.to) this.trace(t); },
  trace(t) { const el = document.querySelector('.ck-gap'); if (!el || t.gm == null) return; if (!t.dir) { el.innerHTML = ''; return; } const g = t.gm * 6, d = t.dir, R = 58, arc = () => `M${pt(g + d * 12, R)}A${R} ${R} 0 0 ${d > 0 ? 1 : 0} ${pt(g + d * 52, R)}`, pt = (a, r) => `${(100 + r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(100 - r * Math.cos(a * Math.PI / 180)).toFixed(1)}`; el.innerHTML = `<defs><marker id="ckar" markerWidth="4" markerHeight="4" refX="1.5" refY="2" orient="auto"><path d="M0 0L4 2L0 4z" fill="#ff8a1f"/></marker></defs><path d="M100 100L${pt(g, 64)}" stroke="#64748b" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 13"/><path d="${arc()}" fill="none" stroke="#3b2408" stroke-width="15" stroke-linecap="round"/><path d="${arc()}" fill="none" stroke="#ff8a1f" stroke-width="9" stroke-linecap="round" marker-end="url(#ckar)"/>`; }, /* 틀린 뒤: 내 긴바늘이 있던 자리(점선)와 가야 할 방향(화살표) — 얼마나인지는 말하지 않는다(판정 바퀴 55 L8) */
  ok(t) { return t.sum === t.add; },
  why(t) { const d = t.sum - t.add; t.bad = 1; if (t.to) { t.gm = t.cm; t.dir = d > 0 ? -1 : 1; this.trace(t); } if (t.to) return d > 0 ? '그 시각을 지나쳤어요! 시계를 다시 읽어 봐요' : '아직 그 시각이 아니에요! 시계를 다시 읽어 봐요'; /* 될 시각 물음: 얼마나 모자란지 말해 주면 그 수가 곧 답이다(검증 12/28) */ return d > 0 ? `${DUR(d)} 더 갔어요!` : `${DUR(-d)} 모자라요!`; },
  auto(t) { t.sum = t.add; t.hist = [t.add]; this.set(t); },
  rand(t, wild) { t.hist = []; t.sum = 0; if (wild) { const n = rnd(0, 9); for (let i = 0; i < n; i++) { const k = t.u[rnd(0, t.u.length - 1)]; t.sum += k; t.hist.push(k); } } else { t.sum = Math.max(0, t.add + (Math.random() < .5 ? 5 : -5)); t.hist = [t.sum]; } this.set(t); },
  act(t, a, b) { t.bad = 0; const g = document.querySelector('.ck-gap'); if (g) g.innerHTML = ''; if (t.to) this.trace(t);
    if (a === 'add') { if (t.hist.length >= 24) { Kit.tone(200, 0, .1); say('더는 못 돌려요. 화살표로 되돌리고 큰 단추를 써 봐요'); return; } const k = +b; t.sum += k; t.hist.push(k); Kit.tone(k >= 60 ? 330 : k >= 10 ? 440 : 560, 0, .07); this.set(t); this.hands(t); return; }
    if (a === 'del') { t.dir = t.dir < 0 ? 0 : t.dir; const k = t.hist.pop(); if (k) { t.sum -= k; Kit.tone(260, 0, .06); this.set(t); this.hands(t); } } },
  draw(t) { return `<div class="bd">${t.u.slice().sort((a, b) => b - a).map(k => `<button class="bd-b dl-b" data-a="add" data-b="${k}">+${DUR(k)}</button>`).join('')}<button class="bd-b del${t.to && t.dir < 0 ? ' hint' : ''}" data-a="del"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 010 10h-3" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="ck-btn" data-a="fire">다 됐다!</button></div>`; }, /* 지나쳤을 때는 되돌리기 단추가 눈에 띄게(판정 바퀴 57) */
};
// ── 뛰어서 건너기(3학년 나눗셈): 같은 걸음으로 한 번씩 뛰어 몬스터 돌까지 간다. 고르지 않는다 — 뛴 횟수가 결과로 나온다 ──
TOOLS.hop = Object.assign({}, TOOLS.leap, { label: '뛰어서 건너요', pick: 0,
  make(o) { const t = TOOLS.leap.make(o); t.hop = 1; t.hops = 0; t.mul = o.mul ? 1 : 0; t.five = o.five ? 1 : 0; t.ten = o.ten ? 1 : 0; t.soft = o.soft ? 1 : 0; if (o.clear) t.clear = 1; /* 사이 돌이 안개에 안 가려진다(돌을 세어 몇 번인지 정한다) */ if (o.guess) { t.guess = 1; t.g = 0; t.lab = '먼저 맞혀 봐요'; if (o.mul) t.gv = 1; /* 곱셈 디딤: 몇 번이 아니라 어디에 닿는지(얼마)를 정한다 */ } /* 먼저 몇 칸인지 예상하고 뛰어서 확인한다(세지 않고 셈하기) */ if (t.step && t.N == null) t.N = t.step * t.d; if (!t.step) return t; /* 수직선 길: 물음은 그대로, 한 칸씩 뛴다 */ t.q = t.r ? `${t.step}씩 뛰어 ${t.N} 앞까지! 몇 번, 몇 걸음 남을까?` : t.big > 1 ? `${t.step}씩 10번 묶음으로 뛰어 ${t.N}까지!` : `${t.step}씩 뛰어 ${t.N}까지! 몇 번일까?`; if (t.mul) t.q = `${t.step}씩 ${t.d}번 뛰면 얼마일까?`; return t; },
  ok: t => t.at === t.b && (!t.guess || !t.r || !!t.rok),
  why: t => t.guess && t.wm ? t.wm : t.at !== t.b ? (t.guess ? '몇 칸인지 다시 맞혀 봐요' : '아직 못 갔어요. 더 뛰어요') : '',
  expr: t => t.mul ? `${t.step} × ${t.d} = ${t.N}` : TOOLS.leap.expr(t),
  auto(t) { const d = Math.abs(t.b - t.a); t.at = t.b; if (t.guess) { t.g = t.gv ? t.N : d; if (t.r) { t.ph2 = 1; t.g2 = t.r; t.rok = 1; } } t.hops = t.ten ? Math.floor(d / 10) + d % 10 : t.five && !t.soft ? Math.floor(d / 5) + d % 5 : d; if (t.ten) { t.seen = []; for (let v = t.a, k = 0; v <= t.b; v += (t.b - v >= 10 ? 10 : 1)) t.seen.push(v); } },
  sharp: t => { const d = Math.abs(t.b - t.a); if (t.guess) return t.at === t.b && !t.miss; /* 예상이 한 번에 맞으면 딱 */ if (t.ten) return t.hops > 0 && t.hops <= Math.floor(d / 10) + d % 10 + 1; return t.soft ? t.hops > 0 && t.hops <= d + 2 : !!t.five && t.hops > 0 && t.hops <= Math.floor(d / 5) + d % 5 + 1; }, /* soft(뜻을 배우는 단계): 한 번씩 뛰어 세도 딱 */
  slow: t => { const d = t.b - t.a; if (t.ten) return t.hops > Math.floor(d / 10) + d % 10 + 3; return !t.soft && !!t.five && d >= 5 && t.hops > Math.floor(d / 5) + d % 5 + 1; },
  act(t, a, b) { if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(`${t.d}번 뛰었어요!  ${this.expr(t)}${t.r ? `  ${t.r}걸음 남아요` : ''}`); } return fire(); }
    if (t.guess && t.gv) { if (a === 'g') { t.g = Math.max(1, Math.min(99, t.g + +b)); Kit.tone(420 + t.g * 4, 0, .07); 0 /* 고른 값은 무대에 이미 크게 나온다 — 아래 글로 한 번 더 적지 않는다(12/27 회장) */; return; } if (!t.g) { Kit.tone(200, 0, .1); say('얼마에 닿을지 먼저 맞혀 봐요'); return; } t.hops++;
      if (t.g === t.N) { t.at = t.b; for (let v = t.a; v <= t.b; v++) if (!t.seen.includes(v)) t.seen.push(v); F.eq = this.expr(t); say(`${t.miss ? '' : '예상 딱! '}${t.step}씩 ${t.d}번 뛰어 ${t.N}!  ${this.expr(t)}`); return fire(); }
      t.miss++; t.wm = `${t.step}씩 ${t.d}번 뛰면 ${t.g}보다 ${t.N > t.g ? '더 멀리 가요' : '덜 가요'}. ${t.step}씩 더해 가며 세어 봐요`; return fire(); }
    if (t.guess) { const dir = t.back ? -1 : 1; t.at = t.a; const un = t.step ? '번' : '칸'; if (t.ph2) { t.at = t.b; if (a === 'g') { t.g2 = Math.max(0, Math.min(9, (t.g2 < 0 ? 0 : t.g2) + +b)); Kit.tone(420 + t.g2 * 40, 0, .07); say(`${t.g2}걸음 남을까?`); return; } if (t.g2 < 0) { Kit.tone(200, 0, .1); say('몇 걸음 남는지 정해요'); return; } if (t.g2 === t.r) { t.rok = 1; F.eq = this.expr(t); say(`${t.miss ? '' : '예상 딱! '}${t.d}번 뛰고 ${t.r}걸음 남아요!  ${this.expr(t)}`); return fire(); } t.miss++; t.wm = `${t.step * t.d} + ${t.g2} = ${t.step * t.d + t.g2}. ${JS(t.N, '이', '가')} 아니에요`; return fire(); } /* 틀린 예상은 오답이다(값 없이 계속 찍을 수 없다) */ /* 나머지: 몇 번인지 맞힌 뒤 남는 걸음도 정한다 */
      if (a === 'g') { t.g = Math.max(1, Math.min(t.ten ? 40 : 9, t.g + +b)); Kit.tone(420 + t.g * 40, 0, .07); 0 /* 고른 값은 무대에 이미 크게 나온다 — 아래 글로 한 번 더 적지 않는다(12/27 회장) */; return; } if (!t.g) { Kit.tone(200, 0, .1); say(`몇 ${un}인지 먼저 맞혀 봐요`); return; }
      const to = t.a + t.g * dir, over = (to - t.b) * dir > 0, end = over ? t.b : to; t.hops++; if (!over) for (let v = Math.min(t.a, end); v <= Math.max(t.a, end); v++) if (!t.seen.includes(v) && (!t.ten || v === end || v % 10 === 0)) t.seen.push(v); /* 뛴 데까지 돌이 드러난다(긴 길은 10번째 돌과 내린 돌만) */
      if (to === t.b && t.r) { t.at = t.b; t.ph2 = 1; t.g2 = -1; Kit.tone(660, 0, .12); say(`${t.g}번 뛰어 ${t.step * t.g}! ${t.N}까지 몇 걸음 남을까?`); return; }
      if (to === t.b) { t.at = t.b; F.eq = this.expr(t); say(`${t.miss ? '' : '예상 딱! '}${t.g}${un} 뛰었어요!  ${this.expr(t)}`); return fire(); }
      t.miss++; if (!over) t.at = to; t.wm = (t.step ? `${t.g}번 뛰면 ${t.step * t.g}! ${over ? `${t.r ? t.N + ' 앞을' : JS(t.N, '을', '를')} 지나쳐요` : `${t.N}까지 더 가야 해요`}` : `${t.g}칸 뛰면 ${Math.abs(t.b - to)}칸 ${over ? '지나쳐요' : '모자라요'}. 다시 맞혀 봐요`); return fire(); }
    const dir = t.back ? -1 : 1, n = +b, to = t.at + n * dir; if ((to - t.a) * dir < 0) { Kit.tone(200, 0, .08); return; } if ((to - t.b) * dir > 0) { if (t.ten || (t.five && !t.soft)) t.hops++; /* 긴 길: 막힌 누름도 센다 — 막힐 때까지 누르기는 딱이 아니다 */ Kit.tone(180, 0, .15); say(t.r ? `${n > 1 ? n + '번' : '한 번'} 더 뛰면 ${t.step * (to)}! ${t.N}보다 멀리 가요` : '더 뛰면 몬스터를 지나쳐요!'); return; }
    t.at = to; t.hops++; if (t.ten) { if (!t.seen.includes(to)) t.seen.push(to); } else for (let v = Math.min(to, to - n); v <= Math.max(to, to - n); v++) if (!t.seen.includes(v)) t.seen.push(v); const cnt = Math.abs(to - t.a) * (t.big || 1), val = t.step ? t.step * cnt : to; Kit.tone(480 + Math.min(600, (to - t.a) * 50), 0, .09); say(n > 0 ? `${cnt}번 뛰었어요 → ${val}` : `한 번 돌아왔어요 → ${val}`); if (n > 1) Kit.tone(880, .08, .1); },
  draw(t) { if (t.ph2) return `<div class="tl-btns wood sh-btns"><button data-a="g" data-b="-1"><span>−1</span></button><b class="hp-g">${t.g2 < 0 ? '?' : t.g2}<small>걸음 남음</small></b><button data-a="g" data-b="1"><span>+1</span></button><button data-a="go" class="gold shgo"><span>확인!</span></button></div>`; if (t.guess) return `<div class="tl-btns wood sh-btns${t.ten || t.gv ? ' six' : ''}">${t.ten || t.gv ? '<button data-a="g" data-b="-10"><span>−10</span></button>' : ''}<button data-a="g" data-b="-1"><span>−1</span></button><button data-a="g" data-b="1"><span>+1</span></button>${t.ten || t.gv ? '<button data-a="g" data-b="10" class="gold"><span>+10</span></button>' : ''}<button data-a="go" class="gold shgo"><span>뛰기!</span></button></div>`; const big = t.big > 1; return `<div class="tl-btns wood sh-btns"><button data-a="hop" data-b="-1"><span>뒤로<small>한 번</small></span></button><button data-a="hop" data-b="1" class="gold"><span>뛰기<small>${big ? `${t.step}씩 10번` : t.step ? `+${t.step}` : '한 칸'}</small></span></button>${t.ten ? `<button data-a="hop" data-b="10" class="gold"><span>10번<small>+${t.step * 10}</small></span></button>` : ''}${t.five ? `<button data-a="hop" data-b="5" class="gold"><span>5번 뛰기<small>${big ? `${t.step}씩 50번` : `+${t.step * 5}`}</small></span></button>` : ''}<button data-a="done" class="${t.at === t.b ? 'shgo' : ''}"><span>다 왔어!</span></button></div>`; } });
// ── 각도기 바늘 돌리기(4학년 각도): 주인공이 각도기 가운데서 빛 바늘을 돌려 각을 만든다. 그리기·재기·세 각 모아 180°·네 각 모아 360° ──
TOOLS.protr = { label: '빛 바늘을 돌려요', stage: 'wide',
  make(o) { const m = Array.isArray(o.mode) ? o.mode[rnd(0, o.mode.length - 1)] : o.mode, t = { m, v: 0, n: 0, base: [], full: 180 };
    if (m === 'draw') { t.goal = 10 * rnd(2, 17); t.q = `빛 바늘을 ${t.goal}°로 돌려요!`; }
    else if (m === 'meas') { t.goal = 5 * rnd(4, 33); t.q = '몬스터 쪽으로 빛을! 몇 도일까?'; }
    else if (m === 'tri') { const a = 10 * rnd(3, 9), b = 10 * rnd(3, Math.min(9, 15 - a / 10)); t.base = [a, b]; t.goal = 180 - a - b; t.q = `세 각을 모으면 180°! 남은 각을 채워요`; }
    else { let a, b, c; do { a = 10 * rnd(5, 12); b = 10 * rnd(5, 12); c = 10 * rnd(5, 12); } while (360 - a - b - c < 30 || 360 - a - b - c > 150); t.base = [a, b, c]; t.full = 360; t.goal = 360 - a - b - c; t.q = `네 각을 모으면 360°! 남은 각을 채워요`; }
    t.b0 = t.base.reduce((x, y) => x + y, 0); return t; },
  min(t) { if (t.mn) return t.mn; let best = 99; for (let a = 0; a <= 7; a++) for (let b = -2; b <= 3; b++) for (let c = -1; c <= 1; c++) if (30 * a + 10 * b + 5 * c === t.goal) best = Math.min(best, a + Math.abs(b) + Math.abs(c)); return t.mn = best; },
  ok: t => t.v === t.goal,
  why(t) { return t.base.length ? `${t.base.join('° + ')}° + ${t.v}° = ${t.b0 + t.v}°. ${t.full}°가 되어야 해요` : t.v < t.goal ? '바늘을 더 돌려요' : '바늘을 덜 돌려요'; },
  auto(t) { t.v = t.goal; t.n = this.min(t); },
  sharp(t) { return !t.miss && t.n > 0 && t.n <= this.min(t) + 2; }, slow(t) { return t.n > this.min(t) * 2 + 4; },
  expr: t => t.base.length ? `${t.base.join('° + ')}° + ${t.v}° = ${t.b0 + t.v}°` : t.m === 'meas' ? `몬스터는 ${t.v}°에 있어요` : `${t.v}°`,
  mount(t, el) { const full = t.full === 360, W = 200, H = full ? 200 : 118, cx = 100, cy = full ? 100 : 104, r = full ? 84 : 88, P = (d, k = r) => [cx + k * Math.cos(d * Math.PI / 180), cy - k * Math.sin(d * Math.PI / 180)].map(x => x.toFixed(1)).join(' '),
      sec = (s, e, c) => e > s ? `<path d="M${cx} ${cy}L${P(s)}A${r} ${r} 0 ${e - s > 180 ? 1 : 0} 0 ${P(e)}Z" fill="${c}" stroke="#fff" stroke-width=".8"/>` : '', col = ['#7dd3fc', '#f9a8d4', '#86efac']; let g = '', at = 0;
    g += full ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffffd9" stroke="#1f3a5f" stroke-width="2"/>` : `<path d="M${P(0)}A${r} ${r} 0 0 0 ${P(180)}Z" fill="#ffffffd9" stroke="#1f3a5f" stroke-width="2"/>`;
    t.base.forEach((a, i) => { g += sec(at, at + a, col[i]) + `<text x="${P(at + a / 2, r * .58).split(' ')[0]}" y="${+P(at + a / 2, r * .58).split(' ')[1] + 3}" class="dl-t">${a}°</text>`; at += a; });
    const hid = t.base.length && !t.rev; /* 세 각·네 각: 틀리기 전에는 빈 곳에 ? 만 — 채워지는 모습과 합은 쏜 뒤에 본다 */
    g += hid ? `<text x="${P(at + (t.full - at) / 2, r * .58).split(' ')[0]}" y="${+P(at + (t.full - at) / 2, r * .58).split(' ')[1] + 4}" class="dl-t dl-q">?</text>` : sec(at, at + Math.min(t.v, t.full - at), '#fde047');
    for (let d = 0; d < t.full; d += 10) g += `<path d="M${P(d, r)}L${P(d, r - (d % 30 ? 5 : 9))}" stroke="#1f3a5f" stroke-width="${d % 30 ? .8 : 1.6}"/>`;
    if (!t.base.length) for (let d = 0; d <= 180; d += 30) g += `<text x="${P(d, r - 17).split(' ')[0]}" y="${+P(d, r - 17).split(' ')[1] + 3}" class="dl-n">${d}</text>`;
    if (!hid) g += `<path d="M${cx} ${cy}L${P(at + Math.min(t.v, t.full - at), r + 6)}" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="#1f3a5f"/>`;
    const pc = (d, k) => { const [x, y] = P(d, k).split(' '); return `left:${(x / W * 100).toFixed(1)}%;top:${(y / H * 100).toFixed(1)}%`; }, show = t.m !== 'draw';
    el.innerHTML = `<div class="dl-sc"><div class="dl-w${full ? ' full' : ''}"><svg viewBox="0 0 ${W} ${H}">${g}</svg><img class="dl-mon${t.m === 'meas' ? '' : ' far'}" src="${A + (F.mn || 'mon-thief')}.webp" alt="" style="${t.m === 'meas' ? pc(t.goal, r + 2) : ''}"><div class="dl-hero hbig" style="${pc(0, 0)}">${heroHTML()}</div>${show ? `<b class="dl-rd${t.pop ? ' shp' : ''}" style="${full ? 'left:-4%;top:8%' : 'left:14%;top:-16%'}">${t.v}°</b>` : ''}</div></div>`; t.pop = 0; },
  act(t, a, b) { if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(t.base.length ? `딱 ${t.full}°!  ${this.expr(t)}` : `${t.goal}° 명중!`); } else { t.miss = 1; t.rev = 1; /* 쏜 각이 빈 곳에 놓인 모습을 보여 준다 */ } return fire(); }
    const nv = t.v + +b; if (nv < 0 || nv > 180) { if (nv > 0 && !t.base.length) t.miss = 1; Kit.tone(200, 0, .1); say('더는 못 돌려요'); return; } /* 세 각·네 각: 딱 맞는 데서 막히지 않는다(막힐 때까지 누르면 맞던 것 — 12/27) */
    t.v = nv; t.n++; t.pop = 1; Kit.tone(420 + nv * 3, 0, .06); t.rev = 0; /* 다시 돌리면 채움·합은 숨는다 — 합이 될 때까지 누르면 맞던 것(검증 12/28) */ say(t.base.length ? `남은 각은 ${nv}°?` : t.m === 'draw' ? '각도기 눈금을 읽어요' : `지금 바늘은 ${nv}°`); },
  draw(t) { return `<div class="tl-btns wood sh-btns six">${[-10, -5, 5, 10, 30].map(n => `<button data-a="turn" data-b="${n}" class="${n > 0 ? 'gold' : ''}"><span>${n > 0 ? '+' : '−'}${Math.abs(n)}°</span></button>`).join('')}<button data-a="done" ><span>쏘기!</span></button></div>`; } };
// ── 달 칠하기(4학년 분수): 달을 똑같은 칸으로 자르고 칸을 칠하거나 지워 분수를 만든다. 분모가 같은 분수의 덧셈·뺄셈, 1보다 큰 분수 ──
TOOLS.moon = { label: '달을 칠해요', stage: 'wide',
  make(o) { const m = Array.isArray(o.mode) ? o.mode[rnd(0, o.mode.length - 1)] : o.mode, N = o.n || [4, 6, 8], n = N[rnd(0, N.length - 1)], m5 = x => Math.floor(x / 5) + Math.floor(x % 5 / 2) + x % 5 % 2, t = { m, n, v: 0, cnt: 0, base: 0, M: 1 };
    if (m === 'paint') { t.goal = rnd(2, n - 1); t.q = `달의 ${t.goal}/${n}만큼 칠해요!`; t.ex = `${t.goal}/${n}`; }
    else if (m === 'add') { const b = rnd(2, n - 2), a = rnd(1, n - 1 - b); t.goal = a + b; t.pm = m5(a) + m5(b); t.q = `${a}/${n} + ${b}/${n}만큼 칠해요!`; /* 빈 달에서 시작해 더한 결과를 아이가 칠한다 — 뒤의 수만 받아 적으면 끝나지 않게(회장 12/27) */ t.ex = `${a}/${n} + ${b}/${n} = ${a + b}/${n}`; }
    else if (m === 'mixed') { const k = rnd(1, n - 1); t.M = 2; t.goal = n + k; t.q = `달 1개와 ${k}/${n}만큼 칠해요!`; t.ex = `1과 ${k}/${n} = ${n + k}/${n}`; }
    else if (m === 'over') { const a = rnd(Math.ceil(n / 2), n - 1), b = rnd(n - a + 1, n - 1); t.M = 2; t.goal = a + b; t.pm = m5(a) + m5(b); t.q = `${a}/${n} + ${b}/${n}만큼 칠해요!`; t.ex = `${a}/${n} + ${b}/${n} = ${a + b}/${n} = 1과 ${a + b - n}/${n}`; }
    else { const a = rnd(4, n - 1), b = rnd(2, a - 1); t.goal = a - b; t.pm = m5(a) + b; t.q = `${a}/${n} − ${b}/${n}만큼 칠해요!`; /* 뺀 결과를 칠한다(a 만큼 칠하고 b 칸을 되돌려도 된다) */ t.ex = `${a}/${n} − ${b}/${n} = ${a - b}/${n}`; }
    t.cap = t.sub ? t.base : t.M * n - t.base; return t; },
  min: t => Math.floor(t.goal / 5) + Math.floor(t.goal % 5 / 2) + t.goal % 5 % 2,
  ok: t => t.v === t.goal,
  lit: t => t.sub ? t.base - t.v : t.base + t.v,
  why(t) { return `지금은 ${this.lit(t)}/${t.n}만큼 칠해져 있어요. 칸을 세어 봐요`; },
  auto(t) { t.v = t.goal; t.cnt = this.min(t); },
  sharp(t) { return !t.miss && t.goal >= 3 && t.cnt > 0 && t.cnt <= Math.max(this.min(t), t.pm || 0) + (t.goal >= 6 || t.pm ? 1 : 0); }, slow(t) { return t.cnt >= 4 && t.cnt > Math.max(this.min(t) + 1, (t.pm || 0) + 2); }, /* 식의 두 수를 차례로 칠하는 것(pm)은 딱 — 벌하지 않는다 */
  expr: t => t.ex,
  mount(t, el) { const n = t.n, lit = this.lit(t), P = (i, r = 46) => { const d = (90 - i * 360 / n) * Math.PI / 180; return (50 + r * Math.cos(d)).toFixed(1) + ' ' + (50 - r * Math.sin(d)).toFixed(1); }; let moons = '';
    for (let k = 0; k < t.M; k++) { let g = ''; for (let i = 0; i < n; i++) { const id = k * n + i, c = t.sub ? (id < lit ? '#fde047' : id < t.base ? '#fde04733' : '#262a55') : id < t.base ? '#7dd3fc' : id < lit ? '#fde047' : '#262a55'; g += `<path d="M50 50L${P(i)}A46 46 0 0 1 ${P(i + 1)}Z" fill="${c}" stroke="#fff" stroke-width="1.6"${t.sub && id >= lit && id < t.base ? ' stroke-dasharray="3 3"' : ''}/>`; } moons += `<svg viewBox="0 0 100 100" class="${t.pop ? 'shp' : ''}">${g}</svg>`; }
    el.innerHTML = `<div class="mn-sc"><div class="mn-hero hbig">${heroHTML()}</div><div class="mn-moons m${t.M}">${moons}</div><img class="mn-mon" src="${A + (F.mn || 'mon-thief')}.webp" alt=""></div>`; t.pop = 0; },
  act(t, a, b) { if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(`달빛 명중!  ${this.expr(t)}`); } return fire(); }
    const nv = t.v + +b; if (nv < 0 || nv > t.cap) { if (+b > 0) t.miss = 1; Kit.tone(200, 0, .1); say(nv < 0 ? '더는 못 되돌려요' : t.sub ? '지울 칸이 모자라요!' : '칠할 칸이 모자라요!'); return; }
    t.v = nv; t.cnt++; t.pop = 1; Kit.tone(500 + nv * 40, 0, .07); say(+b < 0 ? '한 칸 되돌렸어요' : t.sub ? `${b}칸 지웠어요. 남은 칸을 세어 봐요` : `${b}칸 칠했어요. 칠한 칸을 세어 봐요`); },
  draw(t) { const w = t.sub ? '지우기' : '칠하기'; return `<div class="tl-btns wood sh-btns six"><button data-a="p" data-b="-1"><span>되돌리기</span></button>${[1, 2, 5].filter(k => k <= t.M * t.n - 1).map(k => `<button data-a="p" data-b="${k}" class="gold"><span>${k}칸<small>${w}</small></span></button>`).join('')}<button data-a="done"><span>쏘기!</span></button></div>`; } };
// ── 막대 다리 잇기(5학년 통분): 두 분수 막대를 더 잘게 잘라 칸 크기를 똑같이 맞추면 다리가 이어져 몬스터에게 건너간다 ──
TOOLS.bar = { label: '막대를 잘라 맞춰요', stage: 'wide',
  make(o) { const m = Array.isArray(o.mode) ? o.mode[rnd(0, o.mode.length - 1)] : o.mode, pr = o.pairs[rnd(0, o.pairs.length - 1)], g = (a, b) => b ? g(b, a % b) : a, t = { m, k: [1, 1], hist: [], cnt: 0 };
    let [b, d] = m === 'same' || Math.random() < .5 ? pr : [pr[1], pr[0]], a, c;
    if (m === 'same') { do a = rnd(1, b - 1); while (g(a, b) > 1); c = 0; t.fix = 1; t.q = `${a}/${b} = □/${d}! 잘라서 맞춰요`; }
    else { do { a = rnd(1, b - 1); c = rnd(1, d - 1); } while (g(a, b) > 1 || g(c, d) > 1 || (m === 'sub' ? a * d <= c * b : m === 'add' && a * d + c * b > b * d)); /* 기약분수만, 덧셈은 합이 1 이하 */
      t.q = m === 'add' ? `${a}/${b} + ${c}/${d}! 칸 크기를 맞춰 이어요` : m === 'sub' ? `${a}/${b} − ${c}/${d}! 칸 크기를 맞춰요` : `${a}/${b} · ${c}/${d} 칸 크기를 똑같이!`; }
    t.n = [a, c]; t.d = [b, d]; t.lc = t.fix ? d : b * d / g(b, d); const pf = x => { let n = 0; for (const p of [2, 3]) while (x % p === 0) { x /= p; n++; } return n; }; t.mn = pf(t.lc / b) + (t.fix ? 0 : pf(t.lc / d)); return t; },
  D: (t, i) => t.d[i] * t.k[i],
  ok(t) { return this.D(t, 0) === this.D(t, 1); },
  why(t) { return `위는 ${this.D(t, 0)}칸, 아래는 ${this.D(t, 1)}칸이에요. 칸 수가 같아야 해요`; },
  auto(t) { t.k = [t.lc / t.d[0], t.lc / t.d[1]]; t.cnt = t.mn; },
  sharp(t) { return !t.miss && this.D(t, 0) === t.lc && t.cnt > 0 && t.cnt <= t.mn + 2; }, slow(t) { return this.D(t, 0) > t.lc; }, /* 한 번 잘못 자르고 되돌려도(누름 +2) 딱 */
  expr(t) { const D = this.D(t, 0), x = t.n[0] * t.k[0], y = t.n[1] * t.k[1], [a, c] = t.n, [b, d] = t.d; return t.m === 'same' ? `${a}/${b} = ${x}/${D}` : t.m === 'add' ? `${a}/${b} + ${c}/${d} = ${x}/${D} + ${y}/${D} = ${x + y}/${D}${x + y === D ? ' = 1' : ''}` : t.m === 'sub' ? `${a}/${b} − ${c}/${d} = ${x}/${D} − ${y}/${D} = ${x - y}/${D}` : `${a}/${b} = ${x}/${D},  ${c}/${d} = ${y}/${D}`; },
  mount(t, el) { const eq = this.ok(t), bar = i => { const D = this.D(t, i), n = t.n[i] * t.k[i], blank = t.fix && i; return `<div class="br-bar${eq ? ' eq' : ''}${t.pop === i + 1 ? ' shp' : ''}"><b>${blank ? `□/${D}` : `${n}/${D}`}</b><div class="br-cells" style="grid-template-columns:repeat(${D},1fr)">${Array.from({ length: D }, (_, j) => `<s class="${j < n ? (i ? 'b' : 'a') : ''}"></s>`).join('')}</div></div>`; };
    el.innerHTML = `<div class="br-sc"><div class="br-hero hbig">${heroHTML()}</div><div class="br-mid${eq ? ' eq' : ''}">${bar(0)}${bar(1)}<i>${eq ? '칸 크기가 같아요! 다리가 이어졌어요' : '칸 크기가 달라 다리가 끊겼어요'}</i></div><img class="br-mon" src="${A + (F.mn || 'mon-thief')}.webp" alt=""></div>`; t.pop = 0; },
  act(t, a, b) { if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(`다리가 이어졌어요!  ${this.expr(t)}`); } return fire(); }
    if (a === 'back') { const h = t.hist.pop(); if (!h) { Kit.tone(200, 0, .08); return; } t.k[h[0]] /= h[1]; t.cnt++; Kit.tone(360, 0, .06); say(`되돌렸어요 → 위 ${t.n[0] * t.k[0]}/${this.D(t, 0)}${t.fix ? '' : `, 아래 ${t.n[1] * t.k[1]}/${this.D(t, 1)}`}`); return; }
    const [i, f] = b.split(':').map(Number); if (this.D(t, i) * f > 24) { t.miss = 1; Kit.tone(200, 0, .1); say('더 자르면 칸이 너무 작아요!'); return; }
    t.k[i] *= f; t.hist.push([i, f]); t.cnt++; t.pop = i + 1; Kit.tone(520 + this.D(t, i) * 15, 0, .07); say(`${i ? '아래' : '위'} 막대: 한 칸을 ${f}칸으로 → ${t.n[i] * t.k[i]}/${this.D(t, i)}`); },
  draw(t) { const bt = (i, f) => `<button data-a="cut" data-b="${i}:${f}" class="${i ? '' : 'gold'}"><span>${t.fix ? '자르기 ' : i ? '아래' : '위'}<small>×${f}</small></span></button>`; return `<div class="tl-btns wood sh-btns six"><button data-a="back"><span>되돌리기</span></button>${bt(0, 2)}${bt(0, 3)}${t.fix ? bt(0, 4) : bt(1, 2) + bt(1, 3)}<button data-a="done"><span>건너!</span></button></div>`; } };
// ── 비커·눈금 대롱에 붓기(3학년 들이·소수): 국자로 부어(덜어) 눈금을 맞춘 뒤 몬스터에게 먹인다. 지금 양은 눈금으로 읽는다 ──
TOOLS.beak = { label: '비커에 부어요', stage: 'wide',
  f: v => v >= 1000 ? `${Math.floor(v / 1000)}L${v % 1000 ? ` ${v % 1000}mL` : ''}` : `${v}mL`,
  fm(t, v) { return t.dec ? '' + v / t.dec : this.f(v); },
  make(o) { const m = Array.isArray(o.mode) ? o.mode[rnd(0, o.mode.length - 1)] : o.mode, f = this.f, t = { m, v: 0, cnt: 0, base: 0, M: 2000, u: 50, btn: [50, 100, 500], st: 100, mid: 200, big: 1000 };
    if (o.dec) { const K = o.dec > 1 ? o.dec : 10; Object.assign(t, { dec: K, lab: '눈금 대롱을 채워요', u: 1, btn: [1, 5, 10], st: 1, mid: 5, big: 10, M: 20 }); if (K === 100) Object.assign(t, { M: 50, mid: 10, half: 5, big: 999 });
      if (m === 'dadd') { let a, b; do { a = rnd(2, 9); b = rnd(2, 9); } while (a + b <= 10); /* 늘 1 눈금을 넘는다(받아올림이 보임) */ t.goal = a + b; t.parts = [a, b]; t.q = `${a / 10} + ${b / 10}만큼 채워요`; t.ex = `${a / 10} + ${b / 10} = ${t.goal / 10}`; }
      else if (m === 'dsub') { const b = rnd(2, 9), a = rnd(b + 2, 19); t.sub = 1; t.base = a; t.goal = b; t.q = `지금 ${a / 10}! ${(a - b) / 10}만 남겨요`; t.ex = `${a / 10} − ${b / 10} = ${(a - b) / 10}`; }
      else if (m === 'hund') { do t.goal = rnd(11, 49); while (t.goal % 10 === 0); t.q = o.read ? `'영 점 ${[...String(t.goal).padStart(2, '0')].map(c => '영일이삼사오육칠팔구'[c]).join('')}'만큼 채워요` : `${t.goal / 100}만큼 채워요`; /* read: 소수를 읽은 말로 묻는다(영 점 일구 → 0.19) */ t.ex = `0.01이 ${t.goal}개 = ${t.goal / 100}`; }
      else if (m === 'hadd') { let a, b; do { a = rnd(11, 29); b = rnd(11, 20); } while (a % 10 === 0 || b % 10 === 0); t.goal = a + b; t.parts = [a, b]; t.q = `${a / 100} + ${b / 100}만큼 채워요`; t.ex = `${a / 100} + ${b / 100} = ${t.goal / 100}`; }
      else
      if (m === 'tenth') { t.M = 10; t.big = 999; t.btn = [1, 5]; t.goal = rnd(3, 9); t.q = `0.1이 ${t.goal}개! 대롱에 채워요`; t.ex = `0.1이 ${t.goal}개 = ${t.goal / 10}`; }
      else if (m === 'over') { t.goal = rnd(11, 19); if (rnd(0, 1)) { t.q = `'일 점 ${'영일이삼사오육칠팔구'[t.goal - 10]}'만큼 채워요`; t.ex = `일 점 ${'영일이삼사오육칠팔구'[t.goal - 10]} = ${t.goal / 10} (0.1이 ${t.goal}개)`; } /* 읽은 말로 묻는다: '0.1이 13개'는 13번 누르면 끝나던 것(누름 봇 53%) */ else { t.q = `1과 0.${t.goal - 10}만큼 채워요`; t.ex = `1과 0.${t.goal - 10} = ${t.goal / 10}`; } }
      else { const d = 1, up = rnd(0, 1), /* 3학년: 눈금 한 칸(0.1) 큰 수·작은 수만 — 0.2·0.3 은 4학년 소수 덧셈 */ x = up ? rnd(3, 19 - d) : rnd(3 + d, 19); t.goal = up ? x + d : x - d; t.q = `${x / 10}보다 0.${d} ${up ? '큰' : '작은'} 수를 채워요`; t.ex = `${x / 10}보다 0.${d} ${up ? '큰' : '작은'} 수 = ${t.goal / 10}`; } }
    else if (m === 'make') { t.M = 1000; t.goal = 50 * rnd(3, 19); t.q = `물약 ${f(t.goal)}를 만들어요!`; t.ex = f(t.goal); }
    else if (m === 'big') { t.goal = 100 * rnd(11, 19); t.q = `물약 ${f(t.goal)}를 만들어요!`; t.ex = `${f(t.goal)} = ${t.goal}mL`; }
    else if (m === 'add') { const a = 100 * rnd(6, 12), b = 100 * rnd(3, 7); t.base = a; t.goal = b; t.q = `지금 ${f(a)}! ${f(a + b)}로 채워요`; t.ex = `${f(a)} + ${f(b)} = ${f(a + b)}`; }
    else { const a = 100 * rnd(11, 18), b = 100 * rnd(3, 8); t.sub = 1; t.base = a; t.goal = b; t.q = `지금 ${f(a)}! ${f(a - b)}만 남겨요`; t.ex = `${f(a)} − ${f(b)} = ${f(a - b)}`; }
    t.cap = t.sub ? t.base : t.M - t.base; return t; },
  min(t) { const q = [[0, 0]], seen = new Set([0]); while (q.length) { const [v, c] = q.shift(); if (v === t.goal) return c; for (const d of [-t.u, ...t.btn]) { const w = v + d; if (w < 0 || w > t.cap || seen.has(w)) continue; seen.add(w); q.push([w, c + 1]); } } return 99; }, /* 되돌리기까지 본 실제 최소 누름 */
  ok: t => t.v === t.goal,
  lit: t => t.sub ? t.base - t.v : t.base + t.v,
  gr(t, v) { let n = 0; for (const k of [...t.btn].sort((x, y) => y - x)) { n += Math.floor(v / k); v %= k; } return n; }, /* 큰 단추부터 차례로 부을 때의 누름 수(되돌리기 없음) */
  ref(t) { return Math.max(this.min(t), t.dec ? (t.parts || [t.goal]).reduce((s, v) => s + this.gr(t, v), 0) : 0); }, /* 보상 기준: 소수는 '두 수를 차례로 붓기'·'넘기지 않고 채우기'가 손해 보지 않게 */
  why(t) { return `눈금을 다시 읽어 봐요. ${t.v > t.goal ? (t.sub ? '너무 많이 덜었어요' : '너무 많이 부었어요') : (t.sub ? '더 덜어 내야 해요' : '아직 모자라요')}`; },
  auto(t) { t.v = t.goal; t.cnt = this.min(t); },
  sharp(t) { return !t.miss && t.cnt > 0 && t.cnt <= this.ref(t) + 1; }, slow(t) { const pl = t.dec ? (t.parts || [t.goal]).reduce((s, v) => s + (t.dec === 1 ? v : Math.floor(v / 100) + Math.floor(v / 10) % 10 + v % 10), 0) : 0; /* 자리 단추만으로 부은 누름 수 — 읽은 말을 자리대로 옮기는 것이 배우는 내용이라 벌하지 않는다(검증 12/28) */ return t.cnt >= 5 && t.cnt > Math.max(this.ref(t), pl) + 2; },
  expr: t => t.ex,
  mount(t, el) { const M = t.M, y = v => 160 - v / M * 140, lit = this.lit(t), col = t.dec ? '#5eead4' : t.sub ? '#c084fc' : '#a78bfa'; let g = `<rect x="18" y="${y(lit).toFixed(1)}" width="86" height="${(160 - y(lit)).toFixed(1)}" fill="${col}"/>`;
    if (!t.sub && t.base) g += `<rect x="18" y="${y(t.base).toFixed(1)}" width="86" height="${(160 - y(t.base)).toFixed(1)}" fill="#7dd3fc"/>`;
    if (t.sub && t.v) g += `<rect x="18" y="${y(t.base).toFixed(1)}" width="86" height="${(y(lit) - y(t.base)).toFixed(1)}" fill="#c084fc33"/>`;
    if (t.str) g += `<rect class="bk-str" x="56" y="0" width="7" height="${y(lit).toFixed(1)}" rx="3" fill="${col}"/>`;
    for (let v = t.st; v <= M; v += t.st) { const big = v % t.big === 0, mid = v % t.mid === 0, half = t.half && v % t.half === 0; g += `<path d="M104 ${y(v).toFixed(1)}h-${big ? 44 : mid ? 17 : half ? 13 : 9}" stroke="#12304f" stroke-width="${big ? 2.6 : mid ? 1.6 : .9}"/>`; if (mid || big) g += `<text x="111" y="${(y(v) + 3).toFixed(1)}" class="bk-n">${t.dec ? v / t.dec : v % 1000 === 0 ? v / 1000 + 'L' : v}</text>`; } /* 1(1L) 눈금 줄은 길고 굵게 */
    g += `<path d="M16 12V154q0 8 8 8H98q8 0 8-8V12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M9 12H23M99 12H113" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    el.innerHTML = `<div class="bk-sc"><div class="bk-hero hbig">${heroHTML()}</div><svg viewBox="0 0 140 170" class="bk-b${t.pop ? ' shp' : ''}">${g}</svg><img class="bk-mon" src="${A + (F.mn || 'mon-thief')}.webp" alt=""></div>`; t.pop = t.str = 0; },
  act(t, a, b) { if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(`꿀꺽!  ${this.expr(t)}`); } return fire(); }
    const nv = t.v + +b, w = t.dec ? '대롱' : '비커'; if (nv < 0 || nv > t.cap) { if (+b > 0) t.miss = 1; Kit.tone(200, 0, .1); say(nv < 0 ? '더는 못 되돌려요' : t.sub ? '덜어 낼 물약이 모자라요!' : `${w}${t.dec ? '이' : '가'} 넘쳐요!`); return; }
    t.v = nv; t.cnt++; t.pop = 1; t.str = +b > 0 && !t.sub; Kit.tone(380 + nv / t.u * 12, 0, .08); say(+b < 0 ? `${this.fm(t, t.u)} 되돌렸어요. 눈금을 읽어 봐요` : `${this.fm(t, +b)} ${t.sub ? '덜었어요' : '부었어요'}. 눈금을 읽어 봐요`); },
  draw(t) { const w = t.sub ? '덜기' : '붓기'; return `<div class="tl-btns wood sh-btns six"><button data-a="p" data-b="${-t.u}"><span>되돌리기<small>${t.dec ? 1 / t.dec : '50'}</small></span></button>${t.btn.map(k => `<button data-a="p" data-b="${k}" class="gold"><span>${t.dec ? k / t.dec : k}<small>${w}</small></span></button>`).join('')}<button data-a="done"><span>먹이기!</span></button></div>`; } };
// ── 자릿값 판(4학년 큰 수): 자리마다 구슬을 올린다. 한 자리에 10개가 차면 윗자리 구슬 1개로 바뀐다. e0 = 맨 아랫자리의 10의 거듭제곱 ──
TOOLS.beads = { label: '자리 구슬을 올려요', stage: 'wide',
  nm: e => ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억', '백억', '천억', '조'][e],
  kor(n) { if (!n) return '0'; const u = ['', '만', '억', '조'], out = []; for (let i = 3; i >= 0; i--) { const g = Math.floor(n / Math.pow(10000, i)) % 10000; if (g) out.push(g + u[i]); } return out.join(' '); }, /* 3억 5000만 */
  dig(n) { const s = String(n), out = []; for (let i = s.length; i > 0; i -= 4) out.unshift(s.slice(Math.max(0, i - 4), i)); return out.join(' '); }, /* 네 자리씩 띄어 쓰기: 35 0000 */
  make(o) { const m = Array.isArray(o.mode) ? o.mode[rnd(0, o.mode.length - 1)] : o.mode, e0 = o.e0, P = Math.pow(10, e0), ds = x => String(x).split('').reduce((s, c) => s + +c, 0), t = { m, e0, P, B: [0, 0, 0], cnt: 0, undo: [], lab: '자리 구슬을 올려요' };
    if (m === 'ten' && o.mix) { let c, k; do { c = rnd(11, 29); k = rnd(1, 6); } while (c % 10 === 0); t.v = c + 10 * k; t.mn = ds(t.v); t.c = c + k; t.q = `${this.nm(e0)}${this.nm(e0) === '조' ? '가' : '이'} ${c}개, ${this.nm(e0 + 1)}${this.nm(e0 + 1) === '조' ? '가' : '이'} ${k}개인 수`; /* 낱자리가 10개를 넘는다: 숫자를 차례로 옮겨서는 안 맞는다(판정 바퀴 53~55) */ }
    else if (m === 'ten') { const p = rnd(0, 1); let c; do c = rnd(11, 39); while (c % 10 === 0); t.v = c * Math.pow(10, p); t.mn = ds(c); t.c = c; /* 그 자리 구슬만 c번 눌러 10개가 윗자리로 바뀌는 것을 보는 것도 배우는 방법 — 얼음만으로 치지 않는다 */ const nm = p ? this.nm(e0 + 1) : this.nm(e0); t.q = `${nm}${nm === '조' ? '가' : '이'} ${c}개인 수`; }
    else if (m === 'add') { let a, p, k, g = 0; do { a = rnd(11, 899); p = rnd(0, 1); k = rnd(2, 9); } while (g++ < 500 && (Math.floor(a / Math.pow(10, p)) % 10 + k < 10 || a + k * Math.pow(10, p) > 999 || a % 10 === 0)); t.B = [a % 10, Math.floor(a / 10) % 10, Math.floor(a / 100)]; t.a = a; t.v = a + k * Math.pow(10, p); t.mn = k; t.q = `지금 ${this.kor(a * P)}! ${this.kor(k * Math.pow(10, p) * P)} 더 올려요`; }
    else if (o.mix) { let v, ps; do v = rnd(101, 999); while (String(v).replace(/0/g, '').length < 2); ps = [0, 1, 2].filter(i => Math.floor(v / Math.pow(10, i)) % 10); do { for (let i = ps.length - 1; i > 0; i--) { const j = rnd(0, i); [ps[i], ps[j]] = [ps[j], ps[i]]; } } while (ps.every((x, i) => !i || ps[i - 1] > x) || (ps.length > 2 && ps.every((x, i) => !i || ps[i - 1] < x))); /* 고르게 섞는다. 큰 자리부터도, (세 자리일 때) 작은 자리부터도 아닌 순서 — '거꾸로 옮기면 된다'가 안 통하게(검증 12/27) */ t.v = v; t.mn = ds(v); t.q = ps.map(i => `${this.nm(e0 + i)}${this.nm(e0 + i) === '조' ? '가' : '이'} ${Math.floor(v / Math.pow(10, i)) % 10}개`).join(', ') + '인 수'; /* 자리 이름을 큰 자리부터가 아닌 순서로 부른다 — 이름을 읽고 제 자리에 놓아야 한다 */ }
    else { let v; do v = rnd(101, 999); while (v % 10 === 0 && Math.random() < .7); t.v = v; t.mn = ds(v); t.q = e0 > 2 || Math.random() < .5 ? this.kor(v * P) : this.dig(v * P); /* 읽은 수('452만')로 물으면 자리를 읽어야 한다 — 숫자를 받아 적기만 해서는 안 풀리게 */ }
    return t; },
  cur: t => t.B[0] + t.B[1] * 10 + t.B[2] * 100,
  ok(t) { return this.cur(t) === t.v; },
  why(t) { const c = this.cur(t); return !t.cnt ? '자리 단추를 눌러 구슬을 올려요' : `지금 구슬은 ${this.kor(c * t.P)}. ${c > t.v ? '너무 많아요. 되돌려요' : '모자라요'}`; },
  auto(t) { t.B = [t.v % 10, Math.floor(t.v / 10) % 10, Math.floor(t.v / 100)]; t.cnt = t.mn; },
  sharp: t => !t.miss && t.cnt > 0 && t.cnt <= t.mn + 2, slow: t => t.cnt > Math.max(t.mn + 8, (t.c || 0) + 2),
  expr(t) { return /개인 수$/.test(t.q) ? `${t.q.replace('인 수', '')} = ${this.kor(t.v * t.P)}` : t.m === 'add' ? `${this.kor(t.a * t.P)} + ${this.kor((t.v - t.a) * t.P)} = ${this.kor(t.v * t.P)}` : `${this.dig(t.v * t.P)} = ${this.kor(t.v * t.P)}`; },
  mount(t, el) { el.innerHTML = `<div class="pv-sc"><div class="pv-hero hbig">${heroHTML()}</div><div class="pv-bd">${[2, 1, 0].map(i => `<div class="pv-col${t.pop === i ? (t.car ? ' car' : ' shp') : ''}"><div class="pv-beads">${`<img src="${A}blk-1.webp" alt="">`.repeat(t.B[i])}</div><b>${this.nm(t.e0 + i)}</b></div>`).join('')}</div><img class="pv-mon" src="${A + (F.mn || 'mon-thief')}.webp" style="filter:${F.mf || 'none'}" alt=""></div>`; t.pop = -1; t.car = 0; },
  act(t, a, b) { if (a === 'done') { if (this.ok(t)) { F.eq = this.expr(t); say(`딱!  ${this.expr(t)}`); } return fire(); }
    if (a === 'del') { const u = t.undo.pop(); if (!u) return; t.B = u; t.cnt++; Kit.tone(260, 0, .06); say(`한 번 되돌렸어요. 지금 ${this.kor(this.cur(t) * t.P)}`); return; }
    const i = +b, keep = t.B.slice(); let j = i; while (j < 3 && t.B[j] >= 9) j++; if (j >= 3) { t.miss = 1; Kit.tone(200, 0, .1); say('더는 못 올려요'); return; }
    for (let k = i; k < j; k++) t.B[k] = 0; t.B[j]++; t.undo.push(keep); t.cnt++; t.pop = j; t.car = j > i ? 1 : 0;
    if (j > i) { Kit.tone(330, 0, .12); Kit.tone(660, .1, .16); say(j > i + 1 ? `${this.nm(t.e0 + i)} 10개가 찼어요! ${this.nm(t.e0 + i + 1)}도 차서 ${this.nm(t.e0 + j)} 구슬 1개!` : `${this.nm(t.e0 + i)} 구슬 10개가 ${this.nm(t.e0 + j)} 구슬 1개로 바뀌었어요!`); } else { Kit.tone(420 + t.B[i] * 40, 0, .08); say(`${this.nm(t.e0 + i)} 구슬 ${t.B[i]}개`); } },
  draw(t) { return `<div class="tl-btns wood sh-btns six"><button data-a="del"><span>되돌리기</span></button>${[2, 1, 0].map(i => `<button data-a="add" data-b="${i}" class="gold"><span>${this.nm(t.e0 + i)}<small>+1</small></span></button>`).join('')}<button data-a="done"><span>다 됐다!</span></button></div>`; } };
// ── 백분율 막대(6학년 비율): 전체를 10칸으로 나눈 막대. 백분율만큼 칸을 먼저 정하고(한 칸 = 10%), 그만큼이 얼마인지 값을 정해 확인한다 ──
//    칸 값은 틀리기 전에는 보이지 않는다(전체 ÷ 10 을 아이가 한다). 받아 적기로는 못 푼다: 물음의 수(전체·백분율)는 답이 아니다.
TOOLS.pct = { label: '막대를 나눠 담아요', stage: 'wide',
  make(o) { let n, p, v; const sm = (o.u || [10, 1])[1]; do { n = o.ns[rnd(0, o.ns.length - 1)]; p = o.ps[rnd(0, o.ps.length - 1)]; v = n * p / 100; } while (v % 1 || (n - v) % sm || v % sm);
    const off = o.mode === 'off', un = o.won ? '원' : ''; return { m: o.mode, n, p, v, un, u: o.u || [10, 1], half: o.ps.some(x => x % 10) ? 1 : 0, h: 0, val: 0, ph: 1, miss: 0, cnt: 0, gh: p / 5, goal: off ? n - v : v, ch: (g => { const c = [n / 10, off ? v : n - v, g + n / 10, g - n / 10, g + n / 20, g * 2, g / 2, p, n / 5, g + sm, n / 2].filter((x, i, a) => x > 0 && x <= n && x !== g && !(x % sm) && a.indexOf(x) === i); for (let i = c.length - 1; i > 0; i--) { const j = rnd(0, i); [c[i], c[j]] = [c[j], c[i]]; } return c.slice(0, 4).concat(g).sort((a, b) => a - b); })(off ? n - v : v), no: [], q: off ? `${n}원을 ${p}% 깎으면 얼마를 낼까?` : `${n}${un}의 ${p}%는 얼마일까?` }; },
  lab: h => (h >> 1 ? (h >> 1) + '칸' : '') + (h & 1 ? (h >> 1 ? ' 반' : '반 칸') : ''),
  ok: t => t.fin === 1, why: t => t.wm || '아직 다 안 됐어요',
  auto(t) { t.h = t.gh; t.ph = 2; t.val = t.goal; t.fin = 1; t.cnt = Math.ceil(t.gh / 2) + 3; },
  sharp: t => t.fin === 1 && !t.miss, slow: () => false,
  expr: t => t.m === 'off' ? `${t.n}원의 ${t.p}% = ${t.v}원,  ${t.n} − ${t.v} = ${t.n - t.v}원` : `${t.n}${t.un}의 ${t.p}% = ${t.v}${t.un}`,
  mount(t, el) { const off = t.m === 'off', cell = j => { const f = Math.max(0, Math.min(1, t.h / 2 - (off ? 9 - j : j))) * 100; return `<s style="background:linear-gradient(${off ? 270 : 90}deg,${off ? '#475569' : '#fde047'} ${f}%,${off ? '#fde047' : '#2b2f5a'} 0)">${t.vm > 1 && t.gh > 2 ? t.n / 10 : ''}</s>`; };
    el.innerHTML = `<div class="br-sc pc-sc"><div class="pc-ch"><div class="br-hero hbig">${heroHTML()}</div><img class="br-mon" src="${A + (F.mn || 'mon-thief')}.webp" alt=""></div><div class="br-mid"><div class="pc-tot"><span>전체 ${t.n}${t.un} = 100%</span></div><div class="br-bar${t.pop ? ' shp' : ''}"><div class="br-cells pc" style="grid-template-columns:repeat(10,1fr)">${Array.from({ length: 10 }, (_, j) => cell(j)).join('')}</div></div><div class="pc-tk"><b>0%</b><b>50%</b><b>100%</b></div>${t.ph === 1 ? `<i>10칸이 100%! ${t.p}%만큼 ${off ? '떼어 내요' : '담아요'}</i>` : `<i>${off ? '남은 노란 칸은' : '노란 칸은'} 얼마일까요?</i>`}</div></div>`; t.pop = 0; }, /* 주인공·몬스터는 위에 크게, 막대는 아래 전체 폭 */
  act(t, a, b) { const off = t.m === 'off'; t.cnt++;
    if (t.ph === 1) { if (a === 'c') { t.h = +b < 0 ? 0 : Math.min(20, t.h + +b); t.pop = 1; Kit.tone(420 + t.h * 20, 0, .06); say(t.h ? this.lab(t.h) : '처음부터 다시'); return; }
      if (!t.h) { Kit.tone(200, 0, .1); say('먼저 칸을 골라요'); return; }
      if (t.h === t.gh) { t.ph = 2; Kit.tone(660, 0, .12); say(off ? `${t.p}%를 떼어 냈어요! 남은 값은 얼마일까요?` : `${t.p}%를 담았어요! 얼마일까요?`); return; }
      t.miss++; t.wm = `${this.lab(t.h)}은 ${t.h * 5}%예요. ${t.p}%가 아니에요`; return fire(); } /* 틀린 예상은 오답 */
    if (a !== 'v') return; t.val = +b; /* 칸을 담은 뒤 값은 보기 다섯 개에서 고른다(12/27 회장) */
    if (t.val === t.goal) { t.fin = 1; F.eq = this.expr(t); say(`${t.miss ? '' : '한 번에 딱! '}${this.expr(t)}`); return fire(); }
    t.miss++; t.vm = (t.vm || 0) + 1; t.no.push(t.val); t.wm = t.vm > 1 && t.gh > 2 ? `한 칸은 ${t.n} ÷ 10 = ${t.un ? t.n / 10 + t.un + '이에요' : JS(t.n / 10, '이에요', '예요')}. ${off ? '남은' : '담은'} 칸을 세어 봐요` : `전체 ${t.n}${t.un}을 10칸으로 똑같이 나눴어요. 한 칸은 ${t.n} ÷ 10!`; return fire(); }, /* 칸 값은 값 맞히기를 두 번 틀린 뒤에만, 한 칸짜리(10%)는 끝까지 안 적는다 — 칸에 적힌 수가 곧 답이 되던 것(12/27 회장) */
  draw(t) { if (t.ph === 1) return `<div class="tl-btns wood sh-btns"><button data-a="c" data-b="-99"><span>처음부터</span></button><button data-a="c" data-b="2" class="gold"><span>1칸<small>${t.m === 'off' ? '떼기' : '담기'}</small></span></button>${t.half ? `<button data-a="c" data-b="1" class="gold"><span>반 칸<small>${t.m === 'off' ? '떼기' : '담기'}</small></span></button>` : ''}<button data-a="go" class="gold shgo"><span>다 됐다!</span></button></div>`;
    return `<div class="tl-btns wood sh-btns six pc5">${t.ch.map(x => `<button data-a="v" data-b="${x}" class="gold"${t.no.includes(x) ? ' disabled style="opacity:.35"' : ''}><span>${x}${t.un}</span></button>`).join('')}</div>`; } };
// ── 밭 넓히기(5학년 둘레·넓이): 가로는 정해져 있다. 세로 줄 수를 정해 넓이(둘레)가 맞는 밭을 만든 뒤 확인한다. 지금 넓이·둘레는 틀리기 전에는 알려 주지 않는다 ──
TOOLS.field = { label: '길이를 정해요', stage: 'wide',
  make(o) { const m = Array.isArray(o.mode) ? o.mode[rnd(0, o.mode.length - 1)] : o.mode, sh = o.sh ? o.sh[rnd(0, o.sh.length - 1)] : ''; let a, b; do { a = rnd(o.a[0], o.a[1]); b = rnd(2, 8); } while (a === b || (sh === 'tri' && a % 2)); /* 세모는 밑변이 짝수: 틀린 뒤 안내에 4.5㎡ 같은 소수가 안 나오게 */ const A2 = sh === 'tri' ? a * b / 2 : a * b, P = 2 * (a + b); /* sh: 세모(밑변×높이÷2)·평행사변형(밑변×높이) 밭 */
    return { m, sh, a, b, r: 1, cnt: 0, miss: 0, rev: 0, grid: o.grid ? 1 : 0, goal: m === 'area' ? A2 : P, q: sh ? `넓이 ${A2}㎡ ${sh === 'tri' ? '삼각형' : '평행사변형'}! 밑변 ${a}m, 높이는?` : m === 'area' ? `넓이가 ${A2}㎡인 밭! 가로 ${a}m, 세로는?` : `둘레가 ${P}m인 밭! 가로 ${a}m, 세로는?` }; },
  val: t => t.m === 'area' ? (t.sh === 'tri' ? t.a * t.r / 2 : t.a * t.r) : 2 * (t.a + t.r), un: t => t.m === 'area' ? '㎡' : 'm', hn: t => t.sh ? '높이' : '세로',
  ok(t) { return t.r === t.b; },
  why(t) { const v = this.val(t); t.rev = 1; return t.m === 'area' ? `${this.hn(t)} ${t.r}m면 넓이는 ${v}㎡! ${v > t.goal ? '너무 커요' : '아직 작아요'}` : `세로 ${t.r}m면 둘레는 ${v}m! ${v > t.goal ? '너무 길어요' : '아직 짧아요'}`; },
  auto(t) { t.r = t.b; t.cnt = Math.abs(t.b - 1); },
  expr(t) { return t.sh === 'tri' ? `${t.a} × ${t.b} ÷ 2 = ${t.a * t.b / 2}㎡` : t.m === 'area' ? `${t.a} × ${t.b} = ${t.a * t.b}㎡` : `(${t.a} + ${t.b}) × 2 = ${2 * (t.a + t.b)}m`; },
  sharp: t => !t.miss && t.cnt <= Math.abs(t.b - 1) + 2, slow: t => t.miss >= 2, /* 두 번 넘게 틀린 확인 = 찍기: 얼리기만 하고 보물은 없다(판정 바퀴 56·57) */
  mount(t, el) { el.innerHTML = `<div class="br-sc fd-sc"><div class="br-hero hbig">${heroHTML()}</div><div class="fd-wrap"><div class="fd-box${t.grid || t.rev ? ' grid' : ''}${t.pop ? ' shp' : ''}${t.sh ? ' ' + t.sh : ''}" style="--a:${t.sh === 'para' ? t.a * 1.28 : t.a};--r:${t.r}">${t.rev ? `<span>${this.val(t)}${this.un(t)}</span>` : ''}</div><b class="fd-w">${t.sh ? '밑변' : '가로'} ${t.a}m · ${this.hn(t)} <em>${t.r}</em>m</b></div><img class="br-mon" src="${A + (F.mn || 'mon-thief')}.webp" alt=""></div>`; t.pop = 0; }, /* 주인공 — 밭 — 몬스터를 한 줄에: 캐릭터를 크게(판정 바퀴 56) */
  act(t, a, b) { if (a === 'go') { if (this.ok(t)) { F.eq = this.expr(t); say(`${t.miss ? '' : '한 번에 딱! '}${this.expr(t)}`); return fire(); } t.miss++; return fire(); }
    if (a === 'r') { const r = Math.max(1, Math.min(8, t.r + +b)); if (r === t.r) { Kit.tone(200, 0, .08); return; } t.r = r; t.cnt++; t.rev = 0; t.pop = 1; Kit.tone(380 + r * 40, 0, .07); say(`${this.hn(t)} ${r}m`); } },
  draw(t) { return `<div class="tl-btns wood sh-btns"><button data-a="r" data-b="-1"><span>−1m</span></button><button data-a="r" data-b="1" class="gold"><span>+1m</span></button><button data-a="go" class="gold shgo"><span>확인!</span></button></div>`; },
};
// ── 셈 차례 정하기(5학년 혼합 계산): 식의 셈 기호를 셈할 차례대로 누른다. 값은 기계가 셈한다 — 배우는 것은 차례(괄호 → ×÷ → +−, 앞에서부터) ──
TOOLS.order = { label: '셈할 차례를 정해요', stage: 'wide', COL: ['#ef4444', '#3b82f6', '#22c55e', '#a855f7'],
  parse(str, vals) { const toks = [], ops = []; let depth = 0; for (const ch of str) { if (ch === '(') { depth++; toks.push({ p: '(' }); } else if (ch === ')') { depth--; toks.push({ p: ')' }); } else if ('+−×÷'.includes(ch)) { toks.push({ o: ops.length }); ops.push({ s: ch, depth, prec: ch === '×' || ch === '÷' ? 2 : 1 }); } else toks.push({ n: vals[ch] }); }
    const out = [], st = [], pop = () => { const o = st.pop(), b = out.pop(), a = out.pop(); if (!a || !b) return 0; const x = ops[o.o], v = x.s === '+' ? a.v + b.v : x.s === '−' ? a.v - b.v : x.s === '×' ? a.v * b.v : a.v / b.v; x.deps = a.ops.concat(b.ops); x.v = v; x.l = a.v; x.r = b.v; out.push({ v, ops: x.deps.concat(o.o) }); return 1; };
    for (const k of toks) { if (k.n != null) out.push({ v: k.n, ops: [] }); else if (k.p === '(') st.push(k); else if (k.p === ')') { while (st.length && st[st.length - 1].p !== '(') pop(); st.pop(); } else { while (st.length && st[st.length - 1].o != null && ops[st[st.length - 1].o].prec >= ops[k.o].prec) pop(); st.push(k); } } while (st.length) pop();
    return { toks, ops, val: out[0].v }; },
  canon(ops) { const done = [], n = ops.length; while (done.length < n) { let best = -1; for (let i = 0; i < n; i++) { if (done.includes(i) || !ops[i].deps.every(d => done.includes(d))) continue; if (best < 0 || ops[i].depth > ops[best].depth || (ops[i].depth === ops[best].depth && ops[i].prec > ops[best].prec)) best = i; } done.push(best); } return done; }, /* 교과서 차례: 괄호 안 → ×÷ → +−, 같으면 앞에서부터 */
  make(o) { let e, g = 0; do { const tp = o.tpl[rnd(0, o.tpl.length - 1)], vals = {}; for (const ch of 'abcde') vals[ch] = Math.random() < .25 ? rnd(10, o.big || 24) : rnd(2, 9); e = this.parse(tp, vals); e.q = tp.replace(/[a-e]/g, ch => vals[ch]); } while (g++ < 4000 && !(e.ops.every(x => Number.isInteger(x.v) && x.v >= 0 && x.v <= 200 && !(x.s === '÷' && (x.r < 2 || x.l === x.r)) && !(x.s === '×' && (x.l > 20 || x.r > 20))) && e.val >= 1 && e.val <= 150 && new Set(e.ops.map(x => x.v)).size === e.ops.length));
    return { toks: e.toks, ops: e.ops, n: e.val, ord: [], cnt: 0, miss: 0, bad: -1, why0: '', ex: e.q.replace(/([+−×÷])/g, ' $1 '), q: '먼저 셈할 톱니부터 차례로 눌러요' }; }, /* 식은 무대의 기계에 크게 — 물음 말풍선에 또 적지 않는다 */
  ok(t) { return t.ord.length === t.ops.length && t.ord.every((x, k) => t.ops[x].deps.every(d => t.ord.indexOf(d) < k)); }, /* 서로 기대지 않는 셈(3×2 + 8÷4 의 ×와 ÷)은 어느 쪽이 먼저여도 맞다 */
  why(t) { const k = t.ord.findIndex((x, i) => !t.ops[x].deps.every(d => t.ord.indexOf(d) >= 0 && t.ord.indexOf(d) < i)); if (k < 0) return '차례를 모두 정해요'; const X = t.ord[k], c = this.canon(t.ops), D = c.find(d => t.ops[X].deps.includes(d) && !(t.ord.indexOf(d) >= 0 && t.ord.indexOf(d) < k)), a = t.ops[X], b = t.ops[D]; t.bad = X; t.ord = [];
    return b.depth > a.depth ? '괄호 안을 먼저 셈해요!' : b.prec > a.prec ? '곱셈과 나눗셈을 덧셈·뺄셈보다 먼저 셈해요!' : '앞에서부터 차례로 셈해요!'; },
  auto(t) { t.ord = this.canon(t.ops); t.cnt = t.ops.length; },
  expr(t) { return `${t.ex} = ${t.n}`; },
  steps(t) { return t.ord.map(x => `${t.ops[x].l} ${t.ops[x].s} ${t.ops[x].r} = ${t.ops[x].v}`).join(' → '); },
  sharp: t => !t.miss, slow: t => t.miss >= 2,
  mount(t, el) { const N = '①②③④'; el.innerHTML = `<div class="br-sc pc-sc od-sc"><div class="od-ex${t.toks.length > 9 ? ' sm' : ''}">${t.toks.map(k => k.n != null ? `<b>${k.n}</b>` : k.p ? `<i>${k.p}</i>` : `<span class="od-g${t.bad === k.o ? ' bad' : ''}${t.ord.includes(k.o) ? ' on' : ''}" style="--oc:${this.COL[k.o]}">${t.ops[k.o].s}${t.ord.includes(k.o) ? `<em>${N[t.ord.indexOf(k.o)]}</em>` : ''}</span>`).join('')}</div><div class="pc-ch"><div class="br-hero hbig">${heroHTML()}</div><img class="br-mon" src="${A + (F.mn || 'mon-thief')}.webp" alt=""></div></div>`; },
  act(t, a, b) { if (a === 'go') { if (t.ord.length < t.ops.length) { Kit.tone(200, 0, .1); say('셈 기호를 모두 눌러 차례를 정해요'); return; } if (this.ok(t)) { F.eq = this.expr(t); say(`${t.miss ? '' : '한 번에 딱! '}${this.steps(t)}`); return fire(); } t.miss++; return fire(); }
    t.bad = -1; if (a === 'del') { if (t.ord.pop() != null) Kit.tone(260, 0, .06); return; }
    if (a === 'op') { const i = +b; if (t.ord.includes(i)) { Kit.tone(200, 0, .08); return; } t.ord.push(i); t.cnt++; Kit.tone(420 + t.ord.length * 90, 0, .08); say(`${t.ord.length}번째로 ${{ '+': '더하기', '−': '빼기', '×': '곱하기', '÷': '나누기' }[t.ops[i].s]}`); } }, /* 누르는 동안에는 셈한 값을 말하지 않는다(차례가 맞는지 미리 드러난다) */
  draw(t) { const N = '①②③④'; return `<div class="tl-btns wood sh-btns six">${t.ops.map((x, i) => `<button data-a="op" data-b="${i}" class="od-b${t.ord.includes(i) ? ' on' : ''}" style="border-color:${this.COL[i]}"><span>${x.s}${t.ord.includes(i) ? `<small>${N[t.ord.indexOf(i)]}</small>` : ''}</span></button>`).join('')}<button data-a="del"><span>↩</span></button><button data-a="go" class="gold shgo"><span>확인!</span></button></div>`; },
};
if (typeof module !== 'undefined') module.exports = TOOLS;
