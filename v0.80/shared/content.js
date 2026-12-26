// 학습 내용 자료. 새 영역은 여기에 묶음(pack)만 추가한다 — 게임 코드는 건드리지 않는다.
// 관계 = "모아 맞추기": 조각(pool)을 모아 목표 수(hp)를 딱 맞춘다.
//  pool 조각: 숫자 그대로(7) 또는 [보이는 글, 값] (예: ['3×4', 12])
//  name: 아이에게 보이는 이름(공부 느낌이 안 나는 장소 이름) · learn: 배우는 것(어른용 기록, 화면에 안 나옴)
//  g: 학년(캠프에서 학년별로 묶어 보여 준다)
//  parts: 정답에 필요한 조각 수(숫자 또는 [최소, 최대]). 1이면 "값이 같은 조각 찾기"
//  preview: 쏠 만큼 미리 보여 주기 · d: 어려움 1~6(측정 봇의 실수 확률에 쓰임)
//  fmt: 값을 보여 주는 방법(예: 90 → '1시간 30분'). 묶음에 두면 모든 단계에, 단계에 두면 그 단계에만 쓰인다
//  bomb: 폭탄 한 개가 깎는 값(기본 10). 0이면 그 영역에서는 폭탄을 쓰지 않는다
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const table = dans => dans.flatMap(d => range(1, 9).map(k => [`${d}×${k}`, d * k]));
const divt = dans => dans.flatMap(d => range(1, 9).map(k => [`${d * k}÷${d}`, k]));
const gen = (as, bs, f) => as.flatMap(a => bs.map(b => f(a, b))).filter(Boolean); // 두 범위를 짝지어 조각을 만든다
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const gen3 = (as, bs, cs, f) => as.flatMap(a => bs.flatMap(b => cs.map(c => f(a, b, c)))).filter(Boolean); // 세 범위를 짝지어 조각을 만든다
const noCarry = (a, b) => [1, 10, 100].every(k => Math.floor(a / k) % 10 + Math.floor(b / k) % 10 < 10), noBorrow = (a, b) => [1, 10, 100].every(k => Math.floor(a / k) % 10 >= Math.floor(b / k) % 10);
const two = (v, k, big, small) => v < k ? v + small : Math.floor(v / k) + big + (v % k ? ' ' + v % k + small : ''); // 큰 단위 + 작은 단위
const wa = n => n + ('2459'.includes(('' + n).slice(-1)) ? '와' : '과'); // 2와 1/3, 1과 1/3
const FM = {
  won: v => v + '원', deg: v => v + '°', cmu: v => v + 'cm', cm2: v => v + 'cm²', cm3: v => v + 'cm³',
  min: v => two(v, 60, '시간', '분'), day: v => two(v, 24, '일', '시간'), week: v => two(v, 7, '주일', '일'),
  cm: v => two(v, 100, 'm', 'cm'), mm: v => two(v, 10, 'cm', 'mm'), km: v => two(v, 1000, 'km', 'm'),
  mL: v => two(v, 1000, 'L', 'mL'), gram: v => two(v, 1000, 'kg', 'g'), ton: v => two(v, 1000, 't', 'kg'),
  man: v => !v ? '0' : v < 10 ? v + '천' : Math.floor(v / 10) + '만' + (v % 10 ? ' ' + v % 10 + '천' : ''), // 값 1 = 천
  man2: v => v + '만', // 값 1 = 만
  eok: v => !v ? '0' : v < 10 ? v + '000만' : Math.floor(v / 10) + '억' + (v % 10 ? ' ' + v % 10 + '000만' : ''), // 값 1 = 천만
  jo: v => !v ? '0' : v < 10 ? v + '000억' : Math.floor(v / 10) + '조' + (v % 10 ? ' ' + v % 10 + '000억' : ''), // 값 1 = 천억
  frac: den => v => v % den === 0 ? '' + v / den : v < den ? `${v}/${den}` : `${wa(Math.floor(v / den))} ${v % den}/${den}`, // 분모가 같은 분수
  red: den => v => { const k = gcd(v, den), n = v / k, d = den / k; return d === 1 ? '' + n : n < d ? `${n}/${d}` : `${wa(Math.floor(n / d))} ${n % d}/${d}`; }, // 약분해서 보여 준다
  dec: k => v => '' + +(v / k).toFixed(2),
};
// ── 그림 조각: 물음이나 조각에 글 대신 그림(SVG)을 쓸 수 있다. 모두 문자열을 돌려준다 ──
const svg = (inner, w = 64, h = 64) => `<svg class="pic" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
const pts = a => a.map(p => p.join(',')).join(' '), ST = 'stroke="#12304f" stroke-width="2.5" stroke-linejoin="round"';
const PIC = {
  poly: (n, fill = '#7dd3fc') => svg(`<polygon points="${pts(range(0, n - 1).map(i => [32 + 26 * Math.sin(i * 2 * Math.PI / n), 34 - 26 * Math.cos(i * 2 * Math.PI / n)].map(v => +v.toFixed(1))))}" fill="${fill}" ${ST}/>`), // 정n각형
  shape: (points, fill = '#7dd3fc') => svg(`<polygon points="${pts(points)}" fill="${fill}" ${ST}/>`), // 꼭짓점을 직접 주는 도형(0~64 좌표)
  tri: (fill = '#fda4af') => PIC.shape([[32, 8], [58, 54], [6, 54]], fill), rtri: (fill = '#fda4af') => PIC.shape([[10, 8], [10, 54], [56, 54]], fill), otri: (fill = '#fda4af') => PIC.shape([[4, 14], [60, 54], [26, 54]], fill), // 예각·직각·둔각삼각형
  rect: (fill = '#86efac') => PIC.shape([[6, 16], [58, 16], [58, 48], [6, 48]], fill), sq: (fill = '#86efac') => PIC.shape([[10, 10], [54, 10], [54, 54], [10, 54]], fill),
  para: (fill = '#fcd34d') => PIC.shape([[18, 16], [60, 16], [46, 48], [4, 48]], fill), trap: (fill = '#fcd34d') => PIC.shape([[20, 16], [44, 16], [58, 48], [6, 48]], fill), rhom: (fill = '#fcd34d') => PIC.shape([[32, 6], [56, 32], [32, 58], [8, 32]], fill), // 평행사변형·사다리꼴·마름모
  circle: (fill = '#c4b5fd') => svg(`<circle cx="32" cy="32" r="25" fill="${fill}" ${ST}/>`), semi: (fill = '#c4b5fd') => svg(`<path d="M7 42 A25 25 0 0 1 57 42 Z" fill="${fill}" ${ST}/>`),
  box: (fill = '#fdba74') => svg(`<polygon points="8,22 40,22 40,56 8,56" fill="${fill}" ${ST}/><polygon points="8,22 24,8 56,8 40,22" fill="#fff3" ${ST}/><polygon points="40,22 56,8 56,42 40,56" fill="#0002" ${ST}/>`), // 상자 모양(직육면체)
  cyl: (fill = '#fdba74') => svg(`<path d="M12 16 V48 A20 8 0 0 0 52 48 V16" fill="${fill}" ${ST}/><ellipse cx="32" cy="16" rx="20" ry="8" fill="#fff3" ${ST}/>`), // 둥근기둥 모양(원기둥)
  ball: (fill = '#fdba74') => svg(`<circle cx="32" cy="32" r="25" fill="${fill}" ${ST}/><path d="M7 32 A25 9 0 0 0 57 32" fill="none" ${ST} stroke-dasharray="4 4"/>`), // 공 모양(구)
  cone: (fill = '#fdba74') => svg(`<path d="M32 6 L12 50 A20 7 0 0 0 52 50 Z" fill="${fill}" ${ST}/>`), // 원뿔
  pyr: (fill = '#fdba74') => svg(`<polygon points="32,6 8,48 36,58" fill="${fill}" ${ST}/><polygon points="32,6 36,58 58,44" fill="#0002" ${ST}/>`), // 각뿔(사각뿔)
  prism: (fill = '#fdba74') => svg(`<polygon points="22,20 44,12 56,46 34,54" fill="#0002" ${ST}/><polygon points="22,20 44,12 56,46 34,54" fill="${fill}" fill-opacity=".55" ${ST}/><polygon points="10,54 34,54 22,20" fill="${fill}" ${ST}/>`), // 각기둥(삼각기둥)
  clock: (h, m) => svg(`<circle cx="32" cy="32" r="29" fill="#fff" ${ST}/>${range(1, 12).map(k => `<text x="${(32 + 22 * Math.sin(k * Math.PI / 6)).toFixed(1)}" y="${(35.5 - 22 * Math.cos(k * Math.PI / 6)).toFixed(1)}" font-size="8" font-weight="700" text-anchor="middle" fill="#12304f">${k}</text>`).join('')}<line x1="32" y1="32" x2="${(32 + 13 * Math.sin((h % 12 + m / 60) * Math.PI / 6)).toFixed(1)}" y2="${(32 - 13 * Math.cos((h % 12 + m / 60) * Math.PI / 6)).toFixed(1)}" stroke="#12304f" stroke-width="3.5" stroke-linecap="round"/><line x1="32" y1="32" x2="${(32 + 20 * Math.sin(m * Math.PI / 30)).toFixed(1)}" y2="${(32 - 20 * Math.cos(m * Math.PI / 30)).toFixed(1)}" stroke="#e11d48" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="32" r="2.2" fill="#12304f"/>`), // 시계(시, 분)
  pie: (n, d, fill = '#fb7185') => svg(`<circle cx="32" cy="32" r="26" fill="#fff" ${ST}/>${range(0, d - 1).map(i => { const a0 = i * 2 * Math.PI / d, a1 = (i + 1) * 2 * Math.PI / d; return `<path d="M32 32 L${(32 + 26 * Math.sin(a0)).toFixed(1)} ${(32 - 26 * Math.cos(a0)).toFixed(1)} A26 26 0 0 1 ${(32 + 26 * Math.sin(a1)).toFixed(1)} ${(32 - 26 * Math.cos(a1)).toFixed(1)} Z" fill="${i < n ? fill : '#fff'}" stroke="#12304f" stroke-width="1.5"/>`; }).join('')}`), // 분수 원(n/d 색칠)
  bar: (n, d, fill = '#fb7185') => svg(range(0, d - 1).map(i => `<rect x="${4 + i * 56 / d}" y="22" width="${56 / d}" height="20" fill="${i < n ? fill : '#fff'}" stroke="#12304f" stroke-width="1.5"/>`).join('')), // 분수 띠(n/d 색칠)
  dots: (n, fill = '#f59e0b') => svg(range(0, n - 1).map(i => `<circle cx="${10 + (i % 5) * 11}" cy="${12 + Math.floor(i / 5) * 11}" r="4.5" fill="${fill}" stroke="#12304f" stroke-width="1"/>`).join('')), // 낱개 n개(최대 25)
  angle: deg => { const vx = deg > 90 ? 32 : 10, r = deg > 90 ? 26 : 46, a = deg * Math.PI / 180, ex = (vx + r * Math.cos(a)).toFixed(1), ey = (52 - r * Math.sin(a)).toFixed(1); return svg(`<line x1="${vx}" y1="52" x2="${vx + r}" y2="52" stroke="#12304f" stroke-width="3" stroke-linecap="round"/><line x1="${vx}" y1="52" x2="${ex}" y2="${ey}" stroke="#12304f" stroke-width="3" stroke-linecap="round"/><path d="M${vx + 12} 52 A12 12 0 0 0 ${(vx + 12 * Math.cos(a)).toFixed(1)} ${(52 - 12 * Math.sin(a)).toFixed(1)}" fill="none" stroke="#e11d48" stroke-width="2"/>`); }, // 각(도). 90°가 넘으면 꼭짓점을 가운데로 옮겨 잘리지 않게 한다
  graph: (vals, labels) => { const mx = Math.max(...vals), n = vals.length, w = 100 / n, st = mx > 6 ? 2 : 1; return svg(`<rect x="0" y="0" width="120" height="84" rx="6" fill="#fff"/>${range(1, mx).map(k => `<line x1="16" y1="${66 - k * 56 / mx}" x2="118" y2="${66 - k * 56 / mx}" stroke="${k % st ? '#e2e8f0' : '#cbd5e1'}" stroke-width="1"/>${k % st ? '' : `<text x="13" y="${68.5 - k * 56 / mx}" font-size="8" font-weight="700" text-anchor="end" fill="#475569">${k}</text>`}`).join('')}<line x1="16" y1="66" x2="118" y2="66" stroke="#12304f" stroke-width="2"/>${vals.map((v, i) => `<rect x="${18 + i * w + w * .15}" y="${66 - v * 56 / mx}" width="${w * .7}" height="${v * 56 / mx}" fill="${['#fb7185', '#38bdf8', '#4ade80', '#fbbf24', '#a78bfa'][i % 5]}"/><text x="${18 + i * w + w / 2}" y="79" font-size="${labels[i].length > 2 ? 8 : 10}" font-weight="700" text-anchor="middle" fill="#12304f">${labels[i]}</text>`).join('')}`, 120, 84); }, // 막대그래프(값, 이름). 세로 눈금에 숫자가 있다
  sym: (points, fill = '#7dd3fc') => PIC.shape(points, fill), // 대칭 문제용 도형
};
// 찾기 문제(과학·영어): 위에 물음이 나오고, 맞는 조각 하나를 고른다. pairs = [물음, 답]
const quiz = (name, learn, d, pairs, listen) => ({ name, learn, d, listen, ask: true, parts: 1, hp: [1000, 999 + pairs.length], pool: pairs.map((p, i) => [p[1], 1000 + i]), fmt: v => (pairs[v - 1000] || [''])[0] });
// 이어 만들기: 조각을 순서대로 눌러 잇는다(영어 철자·문장, 과학의 순서). items = [물음, [순서대로 놓을 조각], [헷갈리는 조각]], join = 잇는 글자
const build = (name, learn, d, items, join = '', hear) => ({ name, learn, d, ask: true, kind: 'seq', join, items, hear, /* hear = 듣고 받아 잇기: 완성할 영어를 소리로 들려주고 조립하게 한다 */ parts: 1, hp: [1000, 999 + items.length], pool: items.flatMap(it => it[1].concat(it[2] || [])).map(t => [t, 1]), fmt: v => (items[v - 1000] || [''])[0] });
// 모두 고르기: 해당하는 것을 전부 고른다(분류). items = [물음, [해당하는 것], [해당하지 않는 것]]
const sort = (name, learn, d, items) => ({ name, learn, d, ask: true, kind: 'set', items, parts: 1, hp: [1000, 999 + items.length], pool: items.flatMap(it => it[1].concat(it[2])).map(t => [t, 1]), fmt: v => (items[v - 1000] || [''])[0] });
// 조작 놀이: 조각을 고르지 않고 도구(블록·수직선·시계·도형)를 직접 움직여 푼다. tool = 도구 이름, o = 그 단계의 설정
const play = (name, learn, d, tool, o) => ({ name, learn, d, ask: true, kind: 'play', tool, o: o || {}, parts: 1, hp: [1000, 1000], pool: [['', 1]], fmt: () => (typeof F !== 'undefined' && F.task ? F.task.q : '') });
const PACKS = [
  // ── 1학년 ──
  { id: 'add', g: 1, icon: '⛏️', name: '반짝 동굴', learn: '덧셈', levels: [
    { name: '풀잎 굴', learn: '작은 수 모으기', hp: [4, 9], pool: range(1, 6), parts: 2, preview: true, d: 1 },
    { name: '반딧불 굴', learn: '10 만들기', hp: [10, 10], pool: range(1, 9), parts: [2, 3], preview: true, d: 2 },
    { name: '수정 굴', learn: '받아올림', hp: [11, 18], pool: range(2, 9), parts: 2, d: 2 },
    { name: '버섯 굴', learn: '세 수 더하기', hp: [12, 19], pool: range(2, 9), parts: 3, d: 3 },
    { name: '얼음 굴', learn: '몇십 몇', hp: [21, 59], pool: [10, 10, 20, 20, 30, 1, 2, 3, 4], /* 1학년: 받아올림 없이 */ parts: 3, d: 3 },
    { name: '번개 굴', learn: '두 자리 수 더하기', hp: [40, 99], pool: [10, 20, 30, 40, 50, 1, 2, 3, 4], /* 1학년: 받아올림 없이 */ parts: 3, d: 4 },
  ], legend: [ /* 전설 겹: 1학년 범위 안에서 실제로 더 어려운 셈(세 수·네 수, 10 을 먼저 만들기, 1 차이 함정 조각) */
    { name: '전설 굴', learn: '10 을 만들어 세 수 더하기', hp: [13, 19], pool: range(1, 9), parts: 3, ten: true, trap: true, d: 4 },
    { name: '전설 굴', learn: '네 수 더하기', hp: [14, 24], pool: range(1, 9), parts: 4, ten: true, trap: true, d: 4 },
    { name: '전설 굴', learn: '두 자리 수 더하기', hp: [40, 99], pool: [10, 20, 30, 40, 50, 1, 2, 3, 4], parts: 3, trap: true, d: 4 },
  ] },
  { id: 'sub', g: 1, icon: '🧊', name: '얼음 호수', learn: '뺄셈', levels: [
    { name: '살얼음 길', learn: '한 자리 수 뺄셈', hp: [1, 8], pool: gen(range(3, 9), range(1, 8), (a, b) => a > b && [`${a}−${b}`, a - b]), parts: 1, d: 1 },
    { name: '눈사람 언덕', learn: '10에서 빼기', hp: [2, 9], pool: gen([10, 10, 9, 8], range(1, 7), (a, b) => a > b && [`${a}−${b}`, a - b]), parts: 1, d: 2 },
    { name: '고드름 숲', learn: '받아내림(십몇 − 몇)', hp: [2, 9], pool: gen(range(11, 18), range(2, 9), (a, b) => a - b < 10 && a - b > 1 && [`${a}−${b}`, a - b]), parts: 1, d: 3 },
    { name: '펭귄 마을', learn: '몇십 몇 − 몇', hp: [11, 58], pool: gen(range(20, 59), range(2, 9), (a, b) => a % 10 >= b && [`${a}−${b}`, a - b]), parts: 1, d: 3 },
    { name: '오로라 들판', learn: '두 자리 수끼리 빼기', hp: [11, 60], pool: gen(range(35, 99), [10, 20, 30, 12, 21, 23, 14], (a, b) => a % 10 >= b % 10 && a - b > 10 && [`${a}−${b}`, a - b]), parts: 1, d: 4 },
  ] },
  { id: 'tri', g: 1, icon: '🌰', name: '도토리 숲', learn: '세 수의 덧셈과 뺄셈', levels: [
    { name: '다람쥐 길', learn: '세 수 더하기', hp: [3, 9], pool: gen3(range(1, 4), range(1, 4), range(1, 3), (a, b, c) => a + b + c < 10 && [`${a}+${b}+${c}`, a + b + c]), parts: 1, preview: true, d: 1 },
    { name: '도토리 창고', learn: '더하고 빼기', hp: [1, 9], pool: gen3(range(2, 6), range(1, 4), range(1, 5), (a, b, c) => a + b < 10 && a + b > c && [`${a}+${b}−${c}`, a + b - c]), parts: 1, d: 2 },
    { name: '참나무 다리', learn: '빼고 빼기', hp: [1, 7], pool: gen3(range(6, 9), range(1, 4), range(1, 3), (a, b, c) => a - b - c > 0 && [`${a}−${b}−${c}`, a - b - c]), parts: 1, d: 2 },
    { name: '올빼미 둥지', learn: '10을 만들어 더하기', hp: [11, 19], pool: gen(range(1, 9), range(1, 9), (a, c) => [`${a}+${10 - a}+${c}`, 10 + c]).concat(gen(range(1, 9), range(2, 9), (a, c) => c !== a && c !== 10 - a && [`${a}+${c}+${10 - a}`, 10 + c])), parts: 1, d: 3 },
  ] },
  // ── 2학년 ──
  { id: 'as2', g: 2, icon: '⚡', name: '천둥 고개', learn: '받아올림·받아내림이 있는 덧셈과 뺄셈', intro: '식을 풀어 몬스터 체력과 딱 맞혀요!', levels: [
    play('올림 길', '받아올림: 몇십 몇 + 몇 (낱개 10개를 십 막대로 묶기)', 3, 'blocks', { lo: 15, hi: 88, calc: '+', gift: '낱개를 얹다가 10개가 되면 십 막대 1개로 묶여요!' }),
    play('겹올림 길', '받아올림: 두 자리 수끼리 더하기', 4, 'blocks', { lo: 15, hi: 69, calc: '+', two: 1 }),
    play('풀어 내림 길', '받아내림: 십 막대 1개를 낱개 10개로 풀어서 빼기', 5, 'blocks', { lo: 31, hi: 95, calc: '−', two: 1, gift: '낱개가 모자라면 십 막대 1개를 풀어 낱개 10개로 만들어요!' }),
    { name: '용암 굴', learn: '백 넘기기', hp: [100, 180], pool: [10, 20, 30, 50, 60, 70, 80, 90], parts: 2, d: 5 },
    { name: '별빛 굴', learn: '세 자리 수 더하기', hp: [110, 250], pool: range(1, 9).map(k => k * 10).concat([15, 25, 35, 45]), parts: 3, d: 6 },
  ] },
  { id: 'place', g: 2, icon: '🪙', name: '보물 시장', learn: '세 자리·네 자리 수(자릿값)', fmt: FM.won, bomb: 100, levels: [
    { name: '동전 골목', learn: '몇백 몇십', hp: [110, 590], pool: [100, 200, 300, 400, 500, ...range(1, 9).map(k => k * 10)], parts: 2, d: 2 },
    { name: '은화 거리', learn: '세 자리 수 = 백·십·일', hp: [111, 999], pool: [...range(1, 9).map(k => k * 100), ...range(1, 9).map(k => k * 10), ...range(1, 9)], parts: 3, d: 3 },
    { name: '금화 광장', learn: '네 자리 수 = 천·백', hp: [1100, 5900], pool: [...range(1, 5).map(k => k * 1000), ...range(1, 9).map(k => k * 100)], parts: 2, d: 3 },
    { name: '보석 상점', learn: '네 자리 수 = 천·백·십', hp: [1110, 9990], pool: [...range(1, 9).map(k => k * 1000), ...range(1, 9).map(k => k * 100), ...range(1, 9).map(k => k * 10)], parts: 3, d: 4 },
    { name: '왕의 금고', learn: '동전 세기(뛰어 세기)', hp: [200, 1700], pool: [500, 500, 100, 100, 50, 50, 10, 1000], parts: [2, 3], d: 4 },
  ] },
  { id: 'mul', g: 2, icon: '🌋', name: '불꽃 화산', learn: '곱셈구구', bomb: 0, levels: [
    { name: '잿빛 언덕', learn: '2단·5단', hp: [2, 25], pool: table([2, 5]).filter(p => p[1] <= 25), parts: 1, d: 2 },
    { name: '불씨 고개', learn: '3단·4단', hp: [3, 36], pool: table([3, 4]), parts: 1, d: 3 },
    { name: '용암 다리', learn: '6단·7단', hp: [6, 63], pool: table([6, 7]), parts: 1, d: 4 },
    { name: '불꽃 봉우리', learn: '8단·9단', hp: [8, 81], pool: table([8, 9]), parts: 1, d: 5 },
    { name: '화산 꼭대기', learn: '구구단 섞기', hp: [3, 81], pool: table([3, 4, 6, 7, 8, 9]), parts: 1, d: 6 },
  ] },
  { id: 'time', g: 2, icon: '🕰️', name: '시계탑', learn: '시각과 시간: 몇 분 뒤', fmt: FM.min, bomb: 0, intro: '바늘을 돌려 시각을 맞춰요!', levels: [
    play('째깍 계단', '몇 분 뒤: 긴바늘이 숫자 한 칸 가면 5분', 2, 'dial', { lo: 5, hi: 30, zero: 1, u: [5] }),
    play('종소리 방', '몇 분 뒤(시를 넘어가요): 60분 = 1시간', 3, 'dial', { lo: 15, hi: 55, u: [10, 5], gift: '긴바늘이 한 바퀴 돌면 60분, 1시간이에요!' }),
    play('톱니 방', '몇 시간 몇 분 뒤', 4, 'dial', { lo: 65, hi: 150, u: [60, 10, 5] }),
  ] },
  { id: 'len', g: 2, icon: '🌳', name: '거인의 숲', learn: '길이 재기: cm와 m', fmt: FM.cm, bomb: 0, intro: '길이에 딱 맞게 막대를 놓아요!', levels: [
    play('새싹 길', '몇 cm: 10cm 막대와 1cm 막대', 2, 'ruler', { lo: 12, hi: 59, u: [10, 1] }),
    play('덩굴 다리', '100cm = 1m: 1m 막대와 10cm 막대', 3, 'ruler', { lo: 110, hi: 190, step: 10, u: [100, 10], gift: '10cm 막대 10개는 1m 막대 하나와 같아요!' }),
    play('거인 발자국', '몇 m 몇 cm', 4, 'ruler', { lo: 105, hi: 199, u: [100, 10, 1] }),
  ] },
  { id: 'box', g: 2, icon: '🚪', name: '수수께끼 문', learn: '□의 값 구하기', levels: [
    { name: '첫째 문', learn: '덧셈식의 □', hp: [1, 9], pool: gen(range(1, 8), range(3, 10), (a, b) => b > a && [`□+${a}=${b}`, b - a]).concat(gen(range(1, 8), range(3, 10), (a, b) => b > a && [`${a}+□=${b}`, b - a])), parts: 1, d: 2 },
    { name: '둘째 문', learn: '뺄셈식의 □', hp: [2, 18], pool: gen(range(2, 9), range(1, 9), (a, b) => [`□−${a}=${b}`, a + b]).concat(gen(range(8, 17), range(2, 8), (c, b) => c - b > 1 && [`${c}−□=${b}`, c - b])), parts: 1, d: 3 },
    { name: '셋째 문', learn: '두 자리 수 식의 □', hp: [5, 45], pool: gen(range(5, 19), range(21, 50), (a, b) => (a + b) % 3 === 0 && [`□+${a}=${b}`, b - a]).concat(gen(range(5, 19), range(21, 50), (a, b) => (a + b) % 4 === 0 && [`${b}−□=${a}`, b - a])), parts: 1, d: 4 },
    { name: '황금 문', learn: '곱셈식의 □', hp: [2, 9], pool: gen(range(2, 9), range(2, 9), (a, b) => [`${a}×□=${a * b}`, b]), parts: 1, d: 5 },
  ] },
  // ── 3학년 ──
  { id: 'div', g: 3, icon: '🌬️', name: '바람 협곡', learn: '나눗셈', levels: [
    { name: '산들바람 길', learn: '2·5로 나누기', hp: [3, 18], pool: divt([2, 5]), parts: 2, d: 2 },
    { name: '회오리 고개', learn: '3·4로 나누기', hp: [3, 18], pool: divt([3, 4]), parts: 2, d: 3 },
    { name: '돌풍 다리', learn: '6·7로 나누기', hp: [3, 18], pool: divt([6, 7]), parts: 2, d: 4 },
    { name: '폭풍 절벽', learn: '8·9로 나누기', hp: [3, 18], pool: divt([8, 9]), parts: 2, d: 5 },
    { name: '바람의 왕좌', learn: '나눗셈 섞기', hp: [6, 27], pool: divt([3, 4, 6, 7, 8, 9]), parts: 3, d: 6 },
  ] },
  { id: 'frac', g: 4, icon: '🌙', name: '달빛 정원', learn: '분수(분모가 같은 분수의 덧셈)', bomb: 0, levels: [
    { name: '꽃잎 길', learn: '분모가 같은 분수의 덧셈(분모 4)', fmt: FM.frac(4), hp: [2, 4], pool: [1, 1, 2, 3], parts: 2, d: 2 },
    { name: '분수대', learn: '분모가 같은 분수의 덧셈(분모 8)', fmt: FM.frac(8), hp: [3, 8], pool: range(1, 5), parts: 2, d: 3 },
    { name: '달맞이 언덕', learn: '1보다 큰 분수(대분수)', fmt: FM.frac(5), hp: [5, 10], pool: range(1, 4), parts: [2, 3], d: 4 },
    { name: '별꽃 온실', learn: '분모 10', fmt: FM.frac(10), hp: [10, 20], pool: range(1, 9), parts: [2, 3], d: 4 },
    { name: '달빛 연못', learn: '세 분수 더하기', fmt: FM.frac(12), hp: [12, 30], pool: range(1, 11), parts: 3, d: 5 },
    { name: '그믐달 동굴', learn: '분모가 같은 분수의 뺄셈', fmt: FM.frac(9), hp: [1, 8], pool: gen(range(3, 8), range(1, 6), (a, b) => a > b && [`${a}/9−${b}/9`, a - b]).concat(range(1, 8).map(b => [`1−${b}/9`, 9 - b])), parts: 1, d: 5 },
  ] },
  { id: 'dec', g: 3, icon: '🌫️', name: '안개 늪', learn: '소수', fmt: FM.dec(10), levels: [
    { name: '물안개 길', learn: '0.1이 몇 개', hp: [3, 9], pool: range(1, 5), parts: 2, d: 2 },
    { name: '개구리 섬', learn: '1을 넘는 소수', hp: [10, 18], pool: range(1, 9), parts: [2, 3], d: 3 },
    { hold: 1, name: '갈대 숲', learn: '소수 한 자리 덧셈 (4학년)', hp: [15, 45], pool: [10, 20, 5, 3, 4, 6, 7, 8, 15], parts: 3, d: 4 },
    { hold: 1, name: '도깨비불 늪', learn: '소수 두 자리 (4학년)', fmt: FM.dec(100), hp: [50, 150], pool: [25, 50, 75, 10, 5, 15, 20, 30], parts: [2, 3], d: 5 },
    { hold: 1, name: '물뱀 굴', learn: '소수 한 자리 뺄셈 (4학년)', hp: [1, 30], pool: gen(range(5, 35), range(2, 9), (a, b) => a > b && a % 10 && (a - b) % 3 === 0 && [`${a / 10}−${b / 10}`, a - b]), parts: 1, d: 5 },
    { hold: 1, name: '늪의 심장', learn: '소수 두 자리 덧셈 (4학년)', fmt: FM.dec(100), hp: [101, 250], pool: [100, 100, 1, 2, 5, 10, 25, 50, 75], parts: 3, d: 6 },
  ] },
  { id: 'vol', g: 3, icon: '🧪', name: '마법 약방', learn: '들이와 무게', fmt: FM.mL, bomb: 100, levels: [
    { name: '물약 선반', learn: 'mL 더하기', hp: [200, 950], pool: [100, 200, 300, 500, 50, 150, 250], parts: 2, d: 3 },
    { name: '큰 가마솥', learn: '1000mL = 1L', hp: [1000, 2000], pool: [500, 500, 300, 700, 200, 800, 1000], parts: [2, 3], d: 4 },
    { name: '약초 저울', learn: '1000g = 1kg', fmt: FM.gram, hp: [1000, 2500], pool: [500, 500, 250, 750, 1000, 200, 300], parts: [2, 3], d: 4 },
    { name: '코끼리 저울', learn: '1000kg = 1t', fmt: FM.ton, hp: [1000, 3000], pool: [1000, 500, 500, 2000, 300, 700], parts: [2, 3], d: 5 },
  ] },
  { id: 'add3', g: 3, icon: '⚓', name: '해적 항구', learn: '세 자리 수의 덧셈과 뺄셈', bomb: 100, levels: [
    { name: '선착장', learn: '받아올림 없는 덧셈', hp: [200, 999], pool: gen([121, 232, 314, 403, 152, 245, 326, 510], [112, 231, 143, 254, 325, 410, 236, 163], (a, b) => noCarry(a, b) && [`${a}+${b}`, a + b]), parts: 1, d: 4 },
    { name: '돛대 위', learn: '받아올림 있는 덧셈', hp: [200, 999], pool: gen([158, 267, 376, 485, 249, 138, 367, 529], [165, 274, 156, 238, 347, 129, 383], (a, b) => !noCarry(a, b) && a + b < 1000 && [`${a}+${b}`, a + b]), parts: 1, d: 5 },
    { name: '보물 창고', learn: '받아내림 없는 뺄셈', hp: [100, 900], pool: gen([578, 689, 796, 865, 947, 658, 479], [123, 234, 345, 251, 412, 136, 325], (a, b) => a > b && noBorrow(a, b) && [`${a}−${b}`, a - b]), parts: 1, d: 4 },
    { name: '선장실', learn: '받아내림 있는 뺄셈', hp: [50, 900], pool: gen([521, 632, 743, 854, 915, 603, 710, 842], [178, 269, 387, 159, 246, 358, 465], (a, b) => a - b > 50 && !noBorrow(a, b) && [`${a}−${b}`, a - b]), parts: 1, d: 6 },
  ] },
  // ── 4학년 ──
  { id: 'big', g: 4, icon: '🏰', name: '구름 성', learn: '큰 수(만·억·조)', levels: [
    { name: '구름 계단', learn: '만', fmt: FM.man, hp: [12, 95], pool: [10, 20, 30, 50, 5, 2, 3, 4], parts: [2, 3], d: 3 },
    { name: '무지개 문', learn: '십만·백만', fmt: FM.man2, hp: [30, 900], pool: [10, 20, 50, 100, 200, 300, 500, 5], parts: [2, 3], d: 4 },
    { name: '하늘 정원', learn: '천만과 억', fmt: FM.eok, hp: [10, 45], pool: [1, 2, 3, 5, 5, 10, 20], parts: [2, 3], d: 5 },
    { name: '별의 옥좌', learn: '조', fmt: FM.jo, hp: [10, 45], pool: [1, 2, 3, 5, 5, 10, 20], parts: [2, 3], d: 5 },
  ] },
  { id: 'ang', g: 4, icon: '🔮', name: '수정 탑', learn: '각도', fmt: FM.deg, bomb: 0, aid: 'pro', levels: [
    { name: '모서리 방', learn: '직각 = 90°', hp: [90, 180], pool: [['직각', 90], 30, 60, 45, 45, 90, 120], parts: 2, d: 3 },
    { name: '세모 방', learn: '삼각형의 세 각의 합 = 180°', hp: [180, 180], pool: range(2, 10).map(k => k * 10), parts: 3, d: 4 },
    { name: '네모 방', learn: '사각형의 네 각의 합 = 360°', hp: [360, 360], pool: range(6, 13).map(k => k * 10), parts: 4, d: 5 },
    { name: '탑 꼭대기', learn: '한 바퀴 = 360°', hp: [270, 360], pool: [['직각', 90], 180, 270, 45, 135, 30, 60, 120], parts: [2, 3], d: 5 },
  ] },
  { id: 'mul2', g: 4, icon: '⚙️', name: '강철 요새', learn: '큰 수의 곱셈과 나눗셈', levels: [
    { name: '성문', learn: '몇십 × 몇 (3학년)', hp: [20, 250], pool: gen(range(1, 5), range(2, 5), (a, b) => [`${a * 10}×${b}`, a * 10 * b]), parts: 1, d: 3 },
    { name: '대포 광장', learn: '두 자리 × 한 자리 (3학년)', hp: [22, 96], pool: gen(range(11, 24), range(2, 4), (a, b) => a % 10 && a % 10 * b < 10 && [`${a}×${b}`, a * b]), parts: 1, d: 4 },
    { name: '무기고', learn: '올림 있는 두 자리 × 한 자리 (3학년)', hp: [39, 203], pool: gen(range(13, 29), range(3, 7), (a, b) => a % 10 * b >= 10 && [`${a}×${b}`, a * b]), parts: 1, d: 5 },
    { name: '지하 창고', learn: '두 자리 ÷ 한 자리 (3학년)', hp: [11, 50], pool: gen(range(11, 25), range(2, 5), (q, d) => q * d < 100 && [`${q * d}÷${d}`, q]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 5 },
    { name: '사령탑', learn: '몇십 × 몇십 (3학년)', hp: [200, 2500], pool: gen(range(1, 5), range(2, 5), (a, b) => [`${a * 10}×${b * 10}`, a * b * 100]), parts: 1, bomb: 100, d: 5 },
    { name: '강철 왕좌', learn: '두 자리 × 두 자리 (3학년)', hp: [121, 400], pool: gen(range(11, 16), range(11, 25), (a, b) => a <= b && [`${a}×${b}`, a * b]), parts: 1, d: 6 },
    { name: '화약고', learn: '세 자리 × 몇십', bomb: 0, hp: [2000, 12000], pool: gen([120, 150, 200, 250, 300, 125, 140], [20, 30, 40], (a, b) => [`${a}×${b}`, a * b]), parts: 1, d: 6 },
    { name: '요새 꼭대기', learn: '두 자리 수로 나누기', hp: [2, 18], pool: gen([11, 12, 13, 15, 20, 25], range(2, 9), (d, q) => [`${q * d}÷${d}`, q]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 6 },
  ] },
  // ── 5학년 ──
  { id: 'mix', g: 5, icon: '🏭', name: '톱니 공장', learn: '자연수의 혼합 계산', levels: [
    { name: '컨베이어', learn: '덧셈과 곱셈이 섞인 식', hp: [5, 34], pool: gen(range(1, 9), range(2, 5), (a, b) => [`${a}+${b}×${b + 1 > 5 ? 2 : b + 1}`, a + b * (b + 1 > 5 ? 2 : b + 1)]), parts: 1, d: 4 },
    { name: '괄호 기계', learn: '괄호가 있는 식', hp: [6, 60], pool: gen(range(1, 6), range(2, 5), (a, b) => [`(${a}+${b})×${b}`, (a + b) * b]).concat(gen(range(1, 6), range(2, 5), (a, b) => [`${a}+${b}×${b}`, a + b * b])), parts: 1, d: 5 },
    { name: '증기 탱크', learn: '뺄셈과 나눗셈이 섞인 식', hp: [2, 40], pool: gen(range(10, 30), range(2, 5), (a, b) => a > b + 2 && [`${a}−${b * 3}÷${b}`, a - 3]).concat(gen(range(4, 12), range(2, 4), (a, b) => [`(${a * b}−${b})÷${b}`, a - 1])), parts: 1, d: 5 },
    { name: '공장 꼭대기', learn: '네 가지가 섞인 식', hp: [8, 70], pool: gen(range(2, 6), range(2, 5), (a, b) => [`${a}×${b}+${b * 4}÷${b}`, a * b + 4]).concat(gen(range(2, 6), range(2, 5), (a, b) => [`${a * 3}×${b}−${a * b}÷${a}`, a * 3 * b - b])), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 6 },
  ] },
  { id: 'frac2', g: 5, icon: '🌌', name: '별자리 다리', learn: '분모가 다른 분수의 덧셈(통분)', bomb: 0, levels: [
    { name: '첫째 별', learn: '1/2·1/4·1/8', fmt: FM.red(8), hp: [3, 8], pool: [4, 2, 1, 6, 3], parts: 2, d: 4 },
    { name: '둘째 별', learn: '1/2·1/3·1/6', fmt: FM.red(6), hp: [3, 6], pool: [3, 2, 1, 4], parts: 2, d: 4 },
    { name: '셋째 별', learn: '분모 12로 통분', fmt: FM.red(12), hp: [5, 12], pool: [6, 4, 3, 2, 1, 8, 9], parts: 2, d: 5 },
    { name: '넷째 별', learn: '분모 20으로 통분', fmt: FM.red(20), hp: [7, 25], pool: [10, 5, 4, 2, 15, 1, 8], parts: [2, 3], d: 6 },
    { name: '은하수 끝', learn: '세 분수 더하기(대분수)', fmt: FM.red(12), hp: [12, 24], pool: [6, 4, 3, 2, 1, 8, 9, 10], parts: 3, d: 6 },
  ] },
  { id: 'fmul', g: 5, icon: '🌈', name: '무지개 폭포', learn: '분수·소수의 곱셈', levels: [
    { name: '물보라 길', learn: '(자연수)의 1/n', hp: [4, 18], pool: gen(range(2, 5), range(1, 9), (d, k) => [`${d * k}의 1/${d}`, k]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 4 },
    { name: '빨강 다리', learn: '(자연수) × (진분수)', hp: [4, 30], pool: gen(range(3, 5), range(2, 6), (d, k) => [`${d * k}의 ${d - 1}/${d}`, (d - 1) * k]).concat(gen([3, 5], range(2, 6), (d, k) => [`${d * k}의 2/${d}`, 2 * k])), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 5 },
    { name: '파랑 다리', learn: '(소수) × (자연수)', fmt: FM.dec(10), hp: [4, 40], pool: gen(range(2, 9), range(2, 6), (a, b) => [`0.${a}×${b}`, a * b]), parts: 1, d: 5 },
    { name: '폭포 꼭대기', learn: '(소수) × (소수)', fmt: FM.dec(100), hp: [4, 81], pool: gen(range(2, 9), range(2, 9), (a, b) => a <= b && [`0.${a}×0.${b}`, a * b]), parts: 1, d: 6 },
  ] },
  { id: 'num', g: 5, icon: '💎', name: '쌍둥이 광산', learn: '약수와 배수·평균', levels: [
    { name: '갱도 입구', learn: '최대공약수', aid: 'gcd', short: 1, wide: 1, how: '조각을 눌러 약수를 보고, 최대공약수가 체력인 조각을 쏴요', hp: [2, 16], pool: [[4, 6], [6, 9], [8, 12], [10, 15], [12, 18], [9, 12], [6, 8], [12, 16], [15, 20], [14, 21], [16, 24], [18, 24], [20, 30], [9, 15], [10, 25]].map(([a, b]) => [`${a}, ${b}의 최대공약수`, gcd(a, b)]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 4 },
    { name: '수정 갱도', learn: '최소공배수', aid: 'lcm', short: 1, wide: 1, how: '조각을 눌러 배수를 보고, 최소공배수가 체력인 조각을 쏴요', hp: [6, 40], pool: [[2, 3], [2, 5], [3, 4], [4, 6], [6, 9], [3, 5], [4, 10], [6, 8], [5, 10], [2, 7], [4, 5], [3, 6], [6, 10], [8, 12], [3, 7]].map(([a, b]) => [`${a}, ${b}의 최소공배수`, a * b / gcd(a, b)]), parts: 1, d: 5 },
    { name: '저울 방', learn: '평균 (5학년 2학기)', aid: 'avg', short: 1, wide: 1, how: '세 수의 평균이 체력인 조각을 쏴요', hp: [3, 30], pool: gen3(range(2, 12), [1, 2, 3, 4], [2, 4, 6], (m, x, y) => m - x > 0 && x !== y && [`${m - x}, ${m + x - y > 0 ? m + x - y : m}, ${m + x - y > 0 ? m + y : m + x}의 평균`, m]), parts: 1, d: 5 },
  ] },
  { id: 'area', g: 5, icon: '🌾', name: '네모 농장', learn: '둘레와 넓이·부피', bomb: 0, levels: [
    { name: '울타리 길', learn: '직사각형의 둘레', aid: 'rp', wide: 1, how: '둘레가 체력과 같은 밭을 골라 쏴요', fmt: FM.cmu, hp: [8, 40], pool: gen(range(3, 12), range(2, 8), (a, b) => a > b && [`가로 ${a} 세로 ${b} 둘레`, 2 * (a + b)]), parts: 1, d: 4 },
    { name: '밀밭', learn: '직사각형의 넓이', aid: 'ra', wide: 1, how: '넓이가 체력과 같은 밭을 골라 쏴요', fmt: FM.cm2, hp: [6, 72], pool: gen(range(3, 9), range(2, 8), (a, b) => a > b && [`가로 ${a} 세로 ${b} 넓이`, a * b]), parts: 1, d: 4 },
    { name: '세모 밭', learn: '삼각형·평행사변형의 넓이', aid: 'tri', wide: 1, how: '넓이가 체력과 같은 밭을 골라 쏴요', fmt: FM.cm2, hp: [4, 60], pool: gen(range(3, 10), range(2, 8), (a, b) => a * b % 2 === 0 && [`밑변 ${a} 높이 ${b} 삼각형 넓이`, a * b / 2]).concat(gen(range(4, 9), range(3, 7), (a, b) => a !== b && [`밑변 ${a} 높이 ${b} 평행사변형 넓이`, a * b])), parts: 1, d: 5 },
    { hold: 1, name: '창고', learn: '직육면체의 부피 (6학년)', fmt: FM.cm3, hp: [8, 120], pool: gen3(range(2, 5), range(2, 5), range(2, 6), (a, b, c) => a <= b && b <= c && [`가로 ${a} 세로 ${b} 높이 ${c} 부피`, a * b * c]), parts: 1, d: 6 },
    { hold: 1, name: '물레방아', learn: '원주 (6학년, 원주율 3)', fmt: FM.cmu, hp: [6, 60], pool: range(2, 20).map(d => [`지름 ${d} 원주 (원주율 3)`, 3 * d]), parts: 1, d: 6 },
  ] },
  // ── 6학년 ──
  { id: 'ratio', g: 6, icon: '⚖️', name: '황금 저울', learn: '비율과 백분율', levels: [
    { name: '저울 방', learn: '50%·25%·10%', hp: [3, 40], pool: gen([20, 40, 60, 80, 100, 120], [50, 25, 10], (n, p) => [`${n}의 ${p}%`, n * p / 100]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 4 },
    { name: '금가루 방', learn: '20%·30%·75%', hp: [4, 90], pool: gen([20, 40, 60, 80, 100, 120], [20, 30, 75, 5], (n, p) => [`${n}의 ${p}%`, n * p / 100]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 5 },
    { name: '상인의 방', learn: '할인한 값', fmt: FM.won, bomb: 100, hp: [100, 950], pool: gen([200, 400, 500, 800, 1000], [10, 20, 25, 50], (n, p) => [`${n}원 ${p}% 할인`, n * (100 - p) / 100]), parts: 1, d: 6 },
  ] },
  { id: 'fdiv', g: 6, icon: '🏛️', name: '시간의 신전', learn: '분수·소수의 나눗셈', levels: [
    { name: '모래 계단', learn: '(자연수) ÷ (단위분수)', hp: [4, 40], pool: gen(range(2, 8), range(2, 5), (a, b) => [`${a}÷(1/${b})`, a * b]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 5 },
    { name: '기둥의 방', learn: '분모가 같은 분수의 나눗셈', hp: [3, 12], pool: gen(range(2, 6), range(1, 3), (q, b) => q * b < 10 && [`(${q * b}/${q * b + 1})÷(${b}/${q * b + 1})`, q]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 5 },
    { name: '물시계 방', learn: '(소수) ÷ (소수)', hp: [3, 16], pool: gen(range(2, 8), range(2, 6), (q, b) => [`${+(q * b / 10).toFixed(1)}÷0.${b}`, q]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 6 },
    { name: '신전 꼭대기', learn: '(자연수) ÷ (소수)', hp: [4, 45], pool: gen(range(1, 9), [2, 5], (a, b) => [`${a}÷0.${b}`, a * 10 / b]), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 6 },
  ] },
  { id: 'prop', g: 6, icon: '🐉', name: '용의 둥지', learn: '비례식', levels: [
    { name: '알 둥지', learn: '비례식의 뒤 항 찾기', hp: [4, 45], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]], range(2, 6), (r, k) => [`${r[0]}:${r[1]} = ${r[0] * k}:□`, r[1] * k]), parts: 1, d: 5 },
    { name: '비늘 동굴', learn: '비례식의 앞 항 찾기', hp: [2, 30], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]], range(2, 6), (r, k) => [`${r[0]}:${r[1]} = □:${r[1] * k}`, r[0] * k]), parts: 1, d: 6 },
    { name: '용의 보물방', learn: '간단한 자연수의 비', hp: [2, 12], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]], range(2, 6), (r, k) => [`${r[0] * k}:${r[1] * k} = ${r[0]}:□`, r[1]]).concat(gen([[1, 2], [2, 3], [3, 4], [3, 5], [4, 5]], range(2, 6), (r, k) => [`${r[0] * k}:${r[1] * k} = □:${r[1]}`, r[0]])), parts: 1, /* 식 조각은 하나만 계산해 고른다(여러 식을 암산해 더하는 것은 교과보다 어렵다 — 회장 12/27) */ d: 6 },
    { name: '용의 왕좌', learn: '비례배분', hp: [4, 40], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5]], range(2, 6), (r, k) => [`${(r[0] + r[1]) * k}개를 ${r[0]}:${r[1]}${r[1] === 3 ? '으로' : '로'} 나눈 큰 쪽`, r[1] * k]).concat(gen([[1, 2], [1, 3], [2, 3], [3, 4]], range(2, 6), (r, k) => [`${(r[0] + r[1]) * k}개를 ${r[0]}:${r[1]}${r[1] === 3 ? '으로' : '로'} 나눈 작은 쪽`, r[0] * k])), parts: 1, d: 6 },
  ] },
  // ══ 과학 (1·2학년은 통합교과의 자연 주제, 3~6학년은 과학 교과) ══
  { id: 's12', sub: 'sci', g: 1, icon: '🌱', name: '숲속 관찰소', learn: '계절·동식물·우리 몸(통합교과)', bomb: 0, levels: [
    quiz('사계절 길', '계절의 모습', 1, [['봄에 피는 노란 꽃', '개나리'], ['여름에 먹는 큰 과일', '수박'], ['가을에 빨갛게 물드는 것', '단풍잎'], ['겨울에 하늘에서 내리는 것', '눈'], ['여름에 우는 곤충', '매미'], ['가을에 익는 열매', '밤'], ['겨울에 만드는 것', '눈사람'], ['봄에 돋아나는 것', '새싹']]),
    quiz('우리 몸 길', '몸의 하는 일', 1, [['냄새를 맡는 곳', '코'], ['소리를 듣는 곳', '귀'], ['보는 곳', '눈'], ['맛을 보는 곳', '혀'], ['걷고 뛰는 곳', '다리'], ['물건을 잡는 곳', '손'], ['음식을 씹는 것', '이'], ['생각하는 곳', '머리']]),
    sort('나누기 길', '동물 분류', 2, [['다리가 4개인 동물을 모두 골라요', ['강아지', '고양이', '소', '토끼'], ['참새', '개미', '붕어', '뱀', '거미']], ['날개가 있는 동물을 모두 골라요', ['참새', '나비', '잠자리', '비둘기'], ['강아지', '붕어', '뱀', '토끼', '개구리']], ['물에서 사는 동물을 모두 골라요', ['붕어', '고래', '오징어', '상어'], ['참새', '토끼', '개미', '나비', '고양이']]]),
    build('자라는 길', '자라는 순서', 2, [['개구리가 자라는 순서', ['알', '올챙이', '개구리'], ['번데기', '병아리']], ['닭이 자라는 순서', ['달걀', '병아리', '닭'], ['올챙이', '애벌레']], ['나비가 자라는 순서', ['알', '애벌레', '번데기', '나비'], ['올챙이']], ['꽃이 피는 순서', ['씨앗', '새싹', '꽃'], ['얼음', '구름']]]),
    quiz('동물 길', '동물의 특징', 2, [['다리가 6개인 동물', '개미'], ['다리가 8개인 동물', '거미'], ['알을 낳고 날아다니는 동물', '참새'], ['물속에서 아가미로 숨 쉬는 동물', '붕어'], ['새끼에게 젖을 먹이는 동물', '강아지'], ['올챙이가 자라면', '개구리'], ['애벌레가 자라면', '나비'], ['등에 딱딱한 집이 있는 동물', '달팽이']]),
  ] },
  { id: 's12b', sub: 'sci', g: 2, icon: '🌦️', name: '날씨 언덕', learn: '날씨·식물·생활(통합교과)', bomb: 0, levels: [
    quiz('구름 길', '날씨', 1, [['비 올 때 쓰는 것', '우산'], ['비 온 뒤 하늘에 뜨는 것', '무지개'], ['바람의 세기를 느끼게 해 주는 것', '바람개비'], ['하늘에서 번쩍하는 것', '번개'], ['아주 추운 날 물이 변한 것', '얼음'], ['해가 진 뒤 하늘', '밤하늘'], ['낮에 하늘에 떠 있는 것', '해'], ['밤하늘에 모양이 바뀌는 것', '달']]),
    quiz('텃밭 길', '식물', 2, [['식물이 물을 빨아들이는 곳', '뿌리'], ['식물이 햇빛을 받는 곳', '잎'], ['씨를 만드는 곳', '꽃'], ['잎과 꽃을 받쳐 주는 곳', '줄기'], ['씨를 심으면 처음 나오는 것', '싹'], ['식물이 자라는 데 꼭 필요한 것', '물과 햇빛'], ['땅속에서 자라는 채소', '당근'], ['나무에서 열리는 과일', '사과']]),
  ] },
  { id: 's3', sub: 'sci', g: 3, icon: '🧲', name: '자석 동굴', learn: '물질의 성질·자석·동물의 한살이', bomb: 0, levels: [
    quiz('끌림 길', '자석의 이용', 2, [['자석에 붙는 것', '쇠못'], ['자석에서 가장 세게 끌어당기는 곳', '극'], ['자석의 같은 극끼리는', '밀어 낸다'], ['자석의 다른 극끼리는', '끌어당긴다'], ['나침반 바늘의 N극이 가리키는 쪽', '북쪽'], ['자석의 극은 몇 개', '2개'], ['자석에 붙지 않는 것', '고무지우개'], ['방향을 찾을 때 쓰는 도구', '나침반']]),
    quiz('물질 길', '고체·액체·기체', 3, [['모양과 부피가 변하지 않는 상태', '고체'], ['그릇에 따라 모양이 변하는 상태', '액체'], ['공간을 가득 채우는 상태', '기체'], ['고체인 것', '나무 막대'], ['액체인 것', '우유'], ['기체인 것', '공기'], ['풍선 속을 채우는 것', '공기 (기체)'], ['단단하고 광택이 있는 물질', '금속']]),
    quiz('한살이 길', '동물의 한살이', 3, [['배추흰나비의 알 다음 단계', '애벌레'], ['배추흰나비의 애벌레 다음 단계', '번데기'], ['배추흰나비의 번데기 다음 단계', '어른벌레'], ['번데기 단계가 없는 곤충', '잠자리'], ['알을 낳는 동물', '닭'], ['새끼를 낳는 동물', '개'], ['곤충의 다리 수', '6개 (세 쌍)'], ['곤충의 몸은 몇 부분', '머리·가슴·배']]),
  ] },
  { id: 's4', sub: 'sci', g: 4, icon: '🌋', name: '화산 연구소', learn: '지층과 화석·물의 상태 변화·화산과 지진', bomb: 0, levels: [
    quiz('물방울 길', '물의 상태 변화', 3, [['물이 얼면', '얼음'], ['물이 끓어 기체가 된 것', '수증기'], ['얼음이 녹으면', '물'], ['물이 표면에서 천천히 기체가 되는 것', '증발'], ['물이 속에서부터 기체가 되는 것', '끓음'], ['수증기가 차가운 컵에 닿아 물이 되는 것', '응결'], ['물이 얼 때 부피는', '늘어난다'], ['젖은 빨래가 마르는 까닭', '증발 때문']]),
    quiz('화석 길', '지층과 화석', 3, [['옛날 생물의 몸이나 흔적이 남은 것', '화석'], ['자갈·모래·진흙이 쌓여 굳은 줄무늬', '지층'], ['진흙이 굳어 된 암석', '이암'], ['모래가 굳어 된 암석', '사암'], ['자갈이 섞여 굳은 암석', '역암'], ['지층에서 먼저 쌓인 층은', '아래쪽 층'], ['고사리 화석이 알려 주는 옛 환경', '따뜻하고 습한 곳'], ['조개 화석이 알려 주는 옛 환경', '물속']]),
    quiz('불구덩이 길', '화산과 지진', 4, [['땅속 깊은 곳에 암석이 녹아 있는 것', '마그마'], ['화산에서 흘러나온 마그마', '용암'], ['마그마가 식어 굳은 암석', '화성암'], ['색이 어둡고 구멍이 많은 화성암', '현무암'], ['색이 밝고 알갱이가 큰 화성암', '화강암'], ['땅이 흔들리는 현상', '지진'], ['지진의 세기를 나타내는 수', '규모'], ['지진이 나면 먼저 할 일', '머리를 보호하고 탁자 아래로']]),
  ] },
  { id: 's5', sub: 'sci', g: 5, icon: '🔭', name: '별 관측소', learn: '태양계와 별·온도와 열·용해와 용액', bomb: 0, levels: [
    quiz('행성 길', '태양계', 3, [['태양계에서 가장 큰 행성', '목성'], ['뚜렷한 고리가 있는 행성', '토성'], ['태양에서 가장 가까운 행성', '수성'], ['붉게 보이는 행성', '화성'], ['우리가 사는 행성', '지구'], ['지구 둘레를 도는 것', '달'], ['태양계의 중심', '태양'], ['태양에서 가장 먼 행성', '해왕성']]),
    quiz('별자리 길', '별과 별자리', 4, [['스스로 빛을 내는 천체', '별'], ['북쪽 하늘에서 거의 움직이지 않는 별', '북극성'], ['국자 모양의 별 일곱 개', '북두칠성'], ['W자 모양의 별자리', '카시오페이아자리'], ['태양 주위를 도는 천체', '행성'], ['별을 이어 이름 붙인 것', '별자리'], ['북극성을 찾으면 알 수 있는 것', '북쪽 방향'], ['행성이 빛나 보이는 까닭', '태양 빛을 반사해서']]),
    quiz('열 길', '온도와 열·용해', 4, [['차갑고 따뜻한 정도를 나타낸 수', '온도'], ['온도를 재는 도구', '온도계'], ['열은 어느 쪽으로 이동하나', '온도가 높은 곳에서 낮은 곳으로'], ['고체에서 열이 전달되는 방법', '전도'], ['액체와 기체에서 열이 전달되는 방법', '대류'], ['설탕이 물에 녹는 현상', '용해'], ['설탕물에서 설탕은', '용질'], ['설탕물에서 물은', '용매']]),
  ] },
  { id: 's6', sub: 'sci', g: 6, icon: '⚡', name: '번개 실험실', learn: '전기·지구와 달의 운동·연소·우리 몸', bomb: 0, levels: [
    quiz('회로 길', '전기의 이용', 4, [['전지·전선·전구를 끊기지 않게 이은 것', '전기 회로'], ['전구 두 개를 한 줄로 이은 것', '직렬연결'], ['전구 두 개를 나란히 이은 것', '병렬연결'], ['전기가 잘 통하는 물질', '도체'], ['전기가 통하지 않는 물질', '부도체'], ['전기가 흐를 때 자석이 되는 것', '전자석'], ['더 밝은 전구 연결', '병렬연결 쪽'], ['전기를 아끼는 방법', '쓰지 않는 전등 끄기']]),
    quiz('지구 길', '지구와 달의 운동', 4, [['낮과 밤이 생기는 까닭', '지구의 자전'], ['계절이 바뀌는 까닭', '자전축이 기울어진 채 공전해서'], ['지구가 하루에 한 바퀴 도는 것', '자전'], ['지구가 태양 둘레를 일 년에 한 바퀴 도는 것', '공전'], ['달의 모양이 바뀌는 주기', '약 30일'], ['둥근 달', '보름달'], ['오른쪽 반이 밝은 달', '상현달'], ['태양이 동쪽에서 뜨는 까닭', '지구가 서쪽에서 동쪽으로 자전해서']]),
    quiz('우리 몸 길', '연소와 우리 몸', 4, [['물질이 빛과 열을 내며 타는 것', '연소'], ['불을 끄는 것', '소화'], ['연소에 꼭 필요한 기체', '산소'], ['피를 온몸으로 보내는 기관', '심장'], ['숨을 쉴 때 공기가 드나드는 기관', '폐'], ['음식물을 잘게 부수고 녹이는 기관', '위'], ['몸을 지탱하는 것', '뼈'], ['오줌을 만드는 기관', '콩팥']]),
  ] },
  // ══ 영어 (1·2학년은 알파벳과 기초 낱말, 3~6학년은 영어 교과) ══
  { id: 'e1', sub: 'eng', g: 1, icon: '🔤', name: '알파벳 섬', learn: '알파벳 대문자와 소문자', bomb: 0, levels: [
    quiz('A 해변', '대문자 → 소문자 (A~M)', 1, 'ABCDEFGHIJKLM'.split('').map(c => [c, c.toLowerCase()])),
    quiz('N 해변', '대문자 → 소문자 (N~Z)', 1, 'NOPQRSTUVWXYZ'.split('').map(c => [c, c.toLowerCase()])),
    quiz('소문자 숲', '소문자 → 대문자', 2, 'abdefghijlmnqrty'.split('').map(c => [c, c.toUpperCase()])),
    quiz('첫소리 동굴', '낱말의 첫 글자', 2, [['apple', 'a'], ['ball', 'b'], ['cat', 'c'], ['dog', 'd'], ['egg', 'e'], ['fish', 'f'], ['hat', 'h'], ['milk', 'm'], ['sun', 's'], ['tiger', 't'], ['pig', 'p'], ['zoo', 'z']]),
  ] },
  { id: 'e2', sub: 'eng', g: 2, icon: '🏖️', name: '낱말 해변', learn: '기초 낱말(동물·색·수)', bomb: 0, levels: [
    build('철자 해변', '낱말 철자 만들기', 1, [['강아지', ['d', 'o', 'g'], ['a', 'b']], ['고양이', ['c', 'a', 't'], ['o', 'k']], ['해', ['s', 'u', 'n'], ['a', 'm']], ['돼지', ['p', 'i', 'g'], ['e', 'b']], ['버스', ['b', 'u', 's'], ['a', 'z']], ['모자', ['h', 'a', 't'], ['o', 'd']]]),
    quiz('귀 해변', '듣고 뜻 고르기', 1, [['dog', '강아지'], ['cat', '고양이'], ['fish', '물고기'], ['bird', '새'], ['pig', '돼지'], ['cow', '소'], ['bear', '곰'], ['lion', '사자']], true),
    quiz('동물 해변', '동물 낱말', 1, [['강아지', 'dog'], ['고양이', 'cat'], ['물고기', 'fish'], ['새', 'bird'], ['돼지', 'pig'], ['소', 'cow'], ['말', 'horse'], ['토끼', 'rabbit'], ['곰', 'bear'], ['사자', 'lion']]),
    quiz('색깔 해변', '색 낱말', 1, [['빨강', 'red'], ['파랑', 'blue'], ['노랑', 'yellow'], ['초록', 'green'], ['검정', 'black'], ['하양', 'white'], ['분홍', 'pink'], ['주황', 'orange']]),
    quiz('숫자 해변', '수 낱말', 2, [['1', 'one'], ['2', 'two'], ['3', 'three'], ['4', 'four'], ['5', 'five'], ['6', 'six'], ['7', 'seven'], ['8', 'eight'], ['9', 'nine'], ['10', 'ten']]),
    quiz('과일 해변', '음식 낱말', 2, [['사과', 'apple'], ['바나나', 'banana'], ['우유', 'milk'], ['달걀', 'egg'], ['빵', 'bread'], ['물', 'water'], ['포도', 'grape'], ['케이크', 'cake']]),
  ] },
  { id: 'e3', sub: 'eng', g: 3, icon: '👋', name: '인사 마을', learn: '인사와 기초 표현', bomb: 0, levels: [
    quiz('인사 길', '인사 표현', 2, [['안녕', 'Hello'], ['잘 가', 'Goodbye'], ['고마워', 'Thank you'], ['미안해', "I'm sorry"], ['좋은 아침', 'Good morning'], ['잘 자', 'Good night'], ['만나서 반가워', 'Nice to meet you'], ['괜찮아', "It's okay"]]),
    quiz('가족 길', '가족·몸 낱말', 2, [['엄마', 'mom'], ['아빠', 'dad'], ['언니·누나·여동생', 'sister'], ['오빠·형·남동생', 'brother'], ['눈', 'eye'], ['코', 'nose'], ['입', 'mouth'], ['손', 'hand'], ['발', 'foot'], ['머리', 'head']]),
    build('문장 길', '문장 만들기', 3, [['나는 학생이야.', ['I', 'am', 'a', 'student.'], ['is']], ['너 수영할 수 있니?', ['Can', 'you', 'swim?'], ['Do', 'is']], ['나는 사과를 좋아해.', ['I', 'like', 'apples.'], ['am', 'likes']], ['이것은 연필이야.', ['This', 'is', 'a', 'pencil.'], ['are']], ['만나서 반가워.', ['Nice', 'to', 'meet', 'you.'], ['am']]], ' '),
    quiz('물음 길', '묻고 답하기', 3, [["What's your name?", "I'm Mina."], ['How are you?', "I'm fine."], ["What's this?", "It's a pencil."], ['How old are you?', "I'm nine years old."], ['Do you like apples?', 'Yes, I do.'], ['Can you swim?', 'Yes, I can.'], ['What color is it?', "It's blue."], ['How many apples?', 'Three apples.']]),
  ] },
  { id: 'e4', sub: 'eng', g: 4, icon: '📅', name: '낱말 시장', learn: '요일·날씨·동작 낱말', bomb: 0, levels: [
    quiz('요일 골목', '요일', 2, [['월요일', 'Monday'], ['화요일', 'Tuesday'], ['수요일', 'Wednesday'], ['목요일', 'Thursday'], ['금요일', 'Friday'], ['토요일', 'Saturday'], ['일요일', 'Sunday']]),
    quiz('날씨 골목', '날씨와 시간', 3, [['맑은', 'sunny'], ['비 오는', 'rainy'], ['눈 오는', 'snowy'], ['바람 부는', 'windy'], ['흐린', 'cloudy'], ['더운', 'hot'], ['추운', 'cold'], ['지금 몇 시야?', 'What time is it?']]),
    quiz('동작 골목', '동작 낱말', 3, [['달리다', 'run'], ['뛰어오르다', 'jump'], ['수영하다', 'swim'], ['노래하다', 'sing'], ['춤추다', 'dance'], ['읽다', 'read'], ['쓰다', 'write'], ['먹다', 'eat'], ['마시다', 'drink'], ['자다', 'sleep']]),
  ] },
  { id: 'e5', sub: 'eng', g: 5, icon: '⛵', name: '이야기 항구', learn: '달 이름·반대말·직업', bomb: 0, levels: [
    quiz('달력 부두', '달 이름', 3, [['1월', 'January'], ['2월', 'February'], ['3월', 'March'], ['4월', 'April'], ['5월', 'May'], ['6월', 'June'], ['7월', 'July'], ['8월', 'August'], ['9월', 'September'], ['10월', 'October'], ['11월', 'November'], ['12월', 'December']]),
    quiz('거울 부두', '반대말', 3, [['big', 'small'], ['hot', 'cold'], ['long', 'short'], ['fast', 'slow'], ['happy', 'sad'], ['old', 'new'], ['up', 'down'], ['open', 'close'], ['day', 'night'], ['heavy', 'light']]),
    quiz('일터 부두', '직업', 3, [['선생님', 'teacher'], ['의사', 'doctor'], ['요리사', 'cook'], ['경찰관', 'police officer'], ['소방관', 'firefighter'], ['가수', 'singer'], ['농부', 'farmer'], ['조종사', 'pilot']]),
  ] },
  { id: 'e6', sub: 'eng', g: 6, icon: '🏯', name: '문장 성', learn: 'be 동사·과거형·비교 표현', bomb: 0, levels: [
    quiz('빈칸의 방', 'be 동사', 4, [['I ___ a student.', 'am'], ['She ___ my sister.', 'is'], ['They ___ my friends.', 'are'], ['I ___ sick yesterday.', 'was'], ['We ___ at the park yesterday.', 'were'], ['___ you ready?', 'Are'], ['___ he your brother?', 'Is'], ['I ___ not tired now.', "'m"]]),
    quiz('어제의 방', '동사의 과거형', 4, [['go', 'went'], ['eat', 'ate'], ['see', 'saw'], ['have', 'had'], ['make', 'made'], ['play', 'played'], ['come', 'came'], ['buy', 'bought'], ['read', 'read (레드)'], ['watch', 'watched']]),
    quiz('견주기 방', '비교 표현', 4, [['tall', 'taller'], ['big', 'bigger'], ['fast', 'faster'], ['good', 'better'], ['small', 'smaller'], ['long', 'longer'], ['strong', 'stronger'], ['heavy', 'heavier']]),
  ] },
];
if (typeof module !== 'undefined') module.exports = PACKS;
