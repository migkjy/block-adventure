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
const PACKS = [
  // ── 1학년 ──
  { id: 'add', g: 1, icon: '⛏️', name: '반짝 동굴', learn: '덧셈', levels: [
    { name: '풀잎 굴', learn: '작은 수 모으기', hp: [4, 9], pool: range(1, 6), parts: 2, preview: true, d: 1 },
    { name: '반딧불 굴', learn: '10 만들기', hp: [10, 10], pool: range(1, 9), parts: [2, 3], preview: true, d: 2 },
    { name: '수정 굴', learn: '받아올림', hp: [11, 18], pool: range(2, 9), parts: 2, d: 2 },
    { name: '버섯 굴', learn: '세 수 더하기', hp: [12, 24], pool: range(2, 9), parts: 3, d: 3 },
    { name: '얼음 굴', learn: '몇십 몇', hp: [21, 59], pool: [10, 10, 20, 20, ...range(1, 9)], parts: 3, d: 3 },
    { name: '번개 굴', learn: '두 자리 수 더하기', hp: [40, 99], pool: [10, 20, 30, 40, 5, 6, 7, 8, 9], parts: 3, d: 4 },
    { name: '용암 굴', learn: '백 넘기기', hp: [100, 180], pool: [10, 20, 30, 50, 60, 70, 80, 90], parts: 2, d: 5 },
    { name: '별빛 굴', learn: '세 자리 수 더하기', hp: [110, 250], pool: range(1, 9).map(k => k * 10).concat([15, 25, 35, 45]), parts: 3, d: 6 },
  ] },
  { id: 'sub', g: 1, icon: '🧊', name: '얼음 호수', learn: '뺄셈', levels: [
    { name: '살얼음 길', learn: '한 자리 수 뺄셈', hp: [3, 12], pool: gen(range(3, 9), range(1, 8), (a, b) => a > b && [`${a}−${b}`, a - b]), parts: 2, preview: true, d: 1 },
    { name: '눈사람 언덕', learn: '10에서 빼기', hp: [4, 14], pool: gen([10, 10, 9, 8], range(1, 7), (a, b) => a > b && [`${a}−${b}`, a - b]), parts: 2, preview: true, d: 2 },
    { name: '고드름 숲', learn: '받아내림(십몇 − 몇)', hp: [6, 18], pool: gen(range(11, 18), range(2, 9), (a, b) => a - b < 10 && a - b > 1 && [`${a}−${b}`, a - b]), parts: 2, d: 3 },
    { name: '펭귄 마을', learn: '몇십 몇 − 몇', hp: [11, 58], pool: gen(range(20, 59), range(2, 9), (a, b) => [`${a}−${b}`, a - b]), parts: 1, d: 3 },
    { name: '오로라 들판', learn: '두 자리 수끼리 빼기', hp: [11, 60], pool: gen(range(35, 99), [10, 20, 30, 12, 21, 23, 14], (a, b) => a % 10 >= b % 10 && a - b > 10 && [`${a}−${b}`, a - b]), parts: 1, d: 4 },
    { name: '빙하 꼭대기', learn: '받아내림 있는 두 자리 수 뺄셈', hp: [5, 70], pool: gen(range(31, 95), [15, 16, 17, 18, 19, 27, 28, 29], (a, b) => a % 10 < b % 10 && a - b > 4 && [`${a}−${b}`, a - b]), parts: 1, d: 5 },
  ] },
  { id: 'tri', g: 1, icon: '🌰', name: '도토리 숲', learn: '세 수의 덧셈과 뺄셈', levels: [
    { name: '다람쥐 길', learn: '세 수 더하기', hp: [3, 9], pool: gen3(range(1, 4), range(1, 4), range(1, 3), (a, b, c) => a + b + c < 10 && [`${a}+${b}+${c}`, a + b + c]), parts: 1, preview: true, d: 1 },
    { name: '도토리 창고', learn: '더하고 빼기', hp: [1, 9], pool: gen3(range(2, 6), range(1, 4), range(1, 5), (a, b, c) => a + b < 10 && a + b > c && [`${a}+${b}−${c}`, a + b - c]), parts: 1, d: 2 },
    { name: '참나무 다리', learn: '빼고 빼기', hp: [1, 7], pool: gen3(range(6, 9), range(1, 4), range(1, 3), (a, b, c) => a - b - c > 0 && [`${a}−${b}−${c}`, a - b - c]), parts: 1, d: 2 },
    { name: '올빼미 둥지', learn: '10을 만들어 더하기', hp: [11, 19], pool: gen(range(1, 9), range(1, 9), (a, c) => [`${a}+${10 - a}+${c}`, 10 + c]).concat(gen(range(1, 9), range(2, 9), (a, c) => c !== a && c !== 10 - a && [`${a}+${c}+${10 - a}`, 10 + c])), parts: 1, d: 3 },
  ] },
  // ── 2학년 ──
  { id: 'place', g: 2, icon: '🪙', name: '보물 시장', learn: '세 자리·네 자리 수(자릿값)', fmt: FM.won, bomb: 100, levels: [
    { name: '동전 골목', learn: '몇백 몇십', hp: [110, 590], pool: [100, 200, 300, 400, 500, ...range(1, 9).map(k => k * 10)], parts: 2, d: 2 },
    { name: '은화 거리', learn: '세 자리 수 = 백·십·일', hp: [111, 999], pool: [...range(1, 9).map(k => k * 100), ...range(1, 9).map(k => k * 10), ...range(1, 9)], parts: 3, d: 3 },
    { name: '금화 광장', learn: '네 자리 수 = 천·백·십', hp: [1110, 5990], pool: [...range(1, 5).map(k => k * 1000), ...range(1, 9).map(k => k * 100), ...range(1, 9).map(k => k * 10)], parts: 3, d: 4 },
    { name: '보석 상점', learn: '네 자리 수 = 천·백·십·일', hp: [1111, 9999], pool: [...range(1, 9).map(k => k * 1000), ...range(1, 9).map(k => k * 100), ...range(1, 9).map(k => k * 10), ...range(1, 9)], parts: 4, d: 5 },
    { name: '왕의 금고', learn: '동전 세기(뛰어 세기)', hp: [200, 1700], pool: [500, 500, 100, 100, 50, 50, 10, 1000], parts: [3, 4], d: 5 },
  ] },
  { id: 'mul', g: 2, icon: '🌋', name: '불꽃 화산', learn: '곱셈구구', levels: [
    { name: '잿빛 언덕', learn: '2단·5단', hp: [4, 40], pool: table([2, 5]).filter(p => p[1] <= 25), parts: 2, d: 2 },
    { name: '불씨 고개', learn: '3단·4단', hp: [6, 60], pool: table([3, 4]), parts: 2, d: 3 },
    { name: '용암 다리', learn: '6단·7단', hp: [12, 99], pool: table([6, 7]), parts: 2, d: 4 },
    { name: '불꽃 봉우리', learn: '8단·9단', hp: [16, 140], pool: table([8, 9]), parts: 2, d: 5 },
    { name: '화산 꼭대기', learn: '구구단 섞기', hp: [20, 160], pool: table([3, 4, 6, 7, 8, 9]), parts: 3, d: 6 },
  ] },
  { id: 'time', g: 2, icon: '🕰️', name: '시계탑', learn: '시각과 시간', fmt: FM.min, levels: [
    { name: '째깍 계단', learn: '분 모으기', hp: [15, 55], pool: [5, 10, 15, 20, 25, 30], parts: 2, preview: true, d: 2 },
    { name: '종소리 방', learn: '60분 = 1시간', hp: [60, 95], pool: [10, 15, 20, 30, 40, 45, 50], parts: 2, d: 3 },
    { name: '톱니 방', learn: '몇 시간 몇 분', hp: [75, 180], pool: [60, 60, 30, 15, 45, 20, 10], parts: [2, 3], d: 4 },
    { name: '달력 방', learn: '하루 = 24시간', fmt: FM.day, hp: [24, 48], pool: [24, 12, 12, 6, 3, 2, 5, 8, 10], parts: [2, 3], d: 4 },
    { name: '시계탑 꼭대기', learn: '1주일 = 7일', fmt: FM.week, hp: [8, 25], pool: [7, 7, 14, 1, 2, 3, 5, 4], parts: [2, 3], d: 4 },
  ] },
  { id: 'len', g: 2, icon: '🌳', name: '거인의 숲', learn: '길이 재기', fmt: FM.cm, levels: [
    { name: '새싹 길', learn: 'cm 더하기', hp: [20, 95], pool: [10, 20, 30, 40, 50, 5, 15, 25], parts: 2, d: 2 },
    { name: '덩굴 다리', learn: '100cm = 1m', hp: [100, 150], pool: [50, 50, 30, 70, 20, 80, 40, 60], parts: 2, d: 3 },
    { name: '거인 발자국', learn: '몇 m 몇 cm', hp: [130, 400], pool: [100, 100, 200, 50, 30, 20, 70, 150], parts: [2, 3], d: 4 },
    { name: '개미 굴', learn: '10mm = 1cm (3학년)', fmt: FM.mm, hp: [10, 45], pool: [5, 10, 10, 20, 3, 7, 15, 8, 2], parts: [2, 3], d: 4 },
    { name: '구름 나무', learn: '1000m = 1km (3학년)', fmt: FM.km, bomb: 100, hp: [1000, 3500], pool: [1000, 500, 500, 200, 300, 700, 2000, 800], parts: [2, 3], d: 5 },
  ] },
  { id: 'box', g: 2, icon: '🚪', name: '수수께끼 문', learn: '□의 값 구하기', levels: [
    { name: '첫째 문', learn: '덧셈식의 □', hp: [1, 9], pool: gen(range(1, 8), range(3, 10), (a, b) => b > a && [`□+${a}=${b}`, b - a]).concat(gen(range(1, 8), range(3, 10), (a, b) => b > a && [`${a}+□=${b}`, b - a])), parts: 1, d: 2 },
    { name: '둘째 문', learn: '뺄셈식의 □', hp: [2, 18], pool: gen(range(2, 9), range(1, 9), (a, b) => [`□−${a}=${b}`, a + b]).concat(gen(range(8, 17), range(2, 8), (c, b) => c - b > 1 && [`${c}−□=${b}`, c - b])), parts: 1, d: 3 },
    { name: '셋째 문', learn: '두 자리 수 식의 □', hp: [5, 45], pool: gen(range(5, 19), range(21, 50), (a, b) => (a + b) % 3 === 0 && [`□+${a}=${b}`, b - a]).concat(gen(range(5, 19), range(21, 50), (a, b) => (a + b) % 4 === 0 && [`${b}−□=${a}`, b - a])), parts: 1, d: 4 },
    { name: '황금 문', learn: '곱셈식·나눗셈식의 □ (3학년)', hp: [2, 81], pool: gen(range(2, 9), range(2, 9), (a, b) => [`${a}×□=${a * b}`, b]).concat(gen(range(2, 9), range(2, 9), (a, b) => [`□÷${a}=${b}`, a * b])), parts: 1, d: 5 },
  ] },
  // ── 3학년 ──
  { id: 'div', g: 3, icon: '🌬️', name: '바람 협곡', learn: '나눗셈', levels: [
    { name: '산들바람 길', learn: '2·5로 나누기', hp: [3, 18], pool: divt([2, 5]), parts: 2, d: 2 },
    { name: '회오리 고개', learn: '3·4로 나누기', hp: [3, 18], pool: divt([3, 4]), parts: 2, d: 3 },
    { name: '돌풍 다리', learn: '6·7로 나누기', hp: [3, 18], pool: divt([6, 7]), parts: 2, d: 4 },
    { name: '폭풍 절벽', learn: '8·9로 나누기', hp: [3, 18], pool: divt([8, 9]), parts: 2, d: 5 },
    { name: '바람의 왕좌', learn: '나눗셈 섞기', hp: [6, 27], pool: divt([3, 4, 6, 7, 8, 9]), parts: 3, d: 6 },
  ] },
  { id: 'frac', g: 3, icon: '🌙', name: '달빛 정원', learn: '분수(분모가 같은 분수의 덧셈)', bomb: 0, levels: [
    { name: '꽃잎 길', learn: '4조각으로 나눈 것', fmt: FM.frac(4), hp: [2, 4], pool: [1, 1, 2, 3], parts: 2, d: 2 },
    { name: '분수대', learn: '8조각으로 나눈 것', fmt: FM.frac(8), hp: [3, 8], pool: range(1, 5), parts: 2, d: 3 },
    { name: '달맞이 언덕', learn: '1보다 큰 분수(대분수)', fmt: FM.frac(5), hp: [5, 10], pool: range(1, 4), parts: [2, 3], d: 4 },
    { name: '별꽃 온실', learn: '분모 10 (4학년)', fmt: FM.frac(10), hp: [10, 20], pool: range(1, 9), parts: [2, 3], d: 4 },
    { name: '달빛 연못', learn: '세 분수 더하기 (4학년)', fmt: FM.frac(12), hp: [12, 30], pool: range(1, 11), parts: 3, d: 5 },
    { name: '그믐달 동굴', learn: '분모가 같은 분수의 뺄셈 (4학년)', fmt: FM.frac(9), hp: [1, 8], pool: gen(range(3, 8), range(1, 6), (a, b) => a > b && [`${a}/9−${b}/9`, a - b]).concat(range(1, 8).map(b => [`1−${b}/9`, 9 - b])), parts: 1, d: 5 },
  ] },
  { id: 'dec', g: 3, icon: '🌫️', name: '안개 늪', learn: '소수', fmt: FM.dec(10), levels: [
    { name: '물안개 길', learn: '0.1이 몇 개', hp: [3, 9], pool: range(1, 5), parts: 2, d: 2 },
    { name: '개구리 섬', learn: '1을 넘는 소수', hp: [10, 18], pool: range(1, 9), parts: [2, 3], d: 3 },
    { name: '갈대 숲', learn: '소수 한 자리 덧셈 (4학년)', hp: [15, 45], pool: [10, 20, 5, 3, 4, 6, 7, 8, 15], parts: 3, d: 4 },
    { name: '도깨비불 늪', learn: '소수 두 자리 (4학년)', fmt: FM.dec(100), hp: [50, 150], pool: [25, 50, 75, 10, 5, 15, 20, 30], parts: [2, 3], d: 5 },
    { name: '물뱀 굴', learn: '소수 한 자리 뺄셈 (4학년)', hp: [1, 30], pool: gen(range(5, 35), range(2, 9), (a, b) => a > b && a % 10 && (a - b) % 3 === 0 && [`${a / 10}−${b / 10}`, a - b]), parts: 1, d: 5 },
    { name: '늪의 심장', learn: '소수 두 자리 덧셈 (4학년)', fmt: FM.dec(100), hp: [101, 250], pool: [100, 100, 1, 2, 5, 10, 25, 50, 75], parts: 3, d: 6 },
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
  { id: 'ang', g: 4, icon: '🔮', name: '수정 탑', learn: '각도', fmt: FM.deg, bomb: 0, levels: [
    { name: '모서리 방', learn: '직각 = 90°', hp: [90, 180], pool: [['직각', 90], 30, 60, 45, 45, 90, 120], parts: 2, d: 3 },
    { name: '세모 방', learn: '삼각형의 세 각의 합 = 180°', hp: [180, 180], pool: range(2, 10).map(k => k * 10), parts: 3, d: 4 },
    { name: '네모 방', learn: '사각형의 네 각의 합 = 360°', hp: [360, 360], pool: range(6, 13).map(k => k * 10), parts: 4, d: 5 },
    { name: '탑 꼭대기', learn: '한 바퀴 = 360°', hp: [270, 360], pool: [['직각', 90], 180, 270, 45, 135, 30, 60, 120], parts: [2, 3], d: 5 },
  ] },
  { id: 'mul2', g: 4, icon: '⚙️', name: '강철 요새', learn: '큰 수의 곱셈과 나눗셈', levels: [
    { name: '성문', learn: '몇십 × 몇 (3학년)', hp: [20, 250], pool: gen(range(1, 5), range(2, 5), (a, b) => [`${a * 10}×${b}`, a * 10 * b]), parts: 1, d: 3 },
    { name: '대포 광장', learn: '두 자리 × 한 자리 (3학년)', hp: [22, 96], pool: gen(range(11, 24), range(2, 4), (a, b) => a % 10 && a % 10 * b < 10 && [`${a}×${b}`, a * b]), parts: 1, d: 4 },
    { name: '무기고', learn: '올림 있는 두 자리 × 한 자리', hp: [39, 203], pool: gen(range(13, 29), range(3, 7), (a, b) => a % 10 * b >= 10 && [`${a}×${b}`, a * b]), parts: 1, d: 5 },
    { name: '지하 창고', learn: '두 자리 ÷ 한 자리', hp: [11, 50], pool: gen(range(11, 25), range(2, 5), (q, d) => q * d < 100 && [`${q * d}÷${d}`, q]), parts: [1, 2], d: 5 },
    { name: '사령탑', learn: '몇십 × 몇십', hp: [200, 2500], pool: gen(range(1, 5), range(2, 5), (a, b) => [`${a * 10}×${b * 10}`, a * b * 100]), parts: 1, bomb: 100, d: 5 },
    { name: '강철 왕좌', learn: '두 자리 × 두 자리', hp: [121, 400], pool: gen(range(11, 16), range(11, 25), (a, b) => a <= b && [`${a}×${b}`, a * b]), parts: 1, d: 6 },
  ] },
  // ── 5학년 ──
  { id: 'mix', g: 5, icon: '🏭', name: '톱니 공장', learn: '자연수의 혼합 계산', levels: [
    { name: '컨베이어', learn: '덧셈과 곱셈이 섞인 식', hp: [5, 34], pool: gen(range(1, 9), range(2, 5), (a, b) => [`${a}+${b}×${b + 1 > 5 ? 2 : b + 1}`, a + b * (b + 1 > 5 ? 2 : b + 1)]), parts: 1, d: 4 },
    { name: '괄호 기계', learn: '괄호가 있는 식', hp: [6, 60], pool: gen(range(1, 6), range(2, 5), (a, b) => [`(${a}+${b})×${b}`, (a + b) * b]).concat(gen(range(1, 6), range(2, 5), (a, b) => [`${a}+${b}×${b}`, a + b * b])), parts: 1, d: 5 },
    { name: '증기 탱크', learn: '뺄셈과 나눗셈이 섞인 식', hp: [2, 40], pool: gen(range(10, 30), range(2, 5), (a, b) => a > b + 2 && [`${a}−${b * 3}÷${b}`, a - 3]).concat(gen(range(4, 12), range(2, 4), (a, b) => [`(${a * b}−${b})÷${b}`, a - 1])), parts: 1, d: 5 },
    { name: '공장 꼭대기', learn: '네 가지가 섞인 식', hp: [8, 70], pool: gen(range(2, 6), range(2, 5), (a, b) => [`${a}×${b}+${b * 4}÷${b}`, a * b + 4]).concat(gen(range(2, 6), range(2, 5), (a, b) => [`${a * 3}×${b}−${a * b}÷${a}`, a * 3 * b - b])), parts: [1, 2], d: 6 },
  ] },
  { id: 'frac2', g: 5, icon: '🌌', name: '별자리 다리', learn: '분모가 다른 분수의 덧셈(통분)', bomb: 0, levels: [
    { name: '첫째 별', learn: '1/2·1/4·1/8', fmt: FM.red(8), hp: [3, 8], pool: [4, 2, 1, 6, 3], parts: 2, d: 4 },
    { name: '둘째 별', learn: '1/2·1/3·1/6', fmt: FM.red(6), hp: [3, 6], pool: [3, 2, 1, 4], parts: 2, d: 4 },
    { name: '셋째 별', learn: '분모 12로 통분', fmt: FM.red(12), hp: [5, 12], pool: [6, 4, 3, 2, 1, 8, 9], parts: 2, d: 5 },
    { name: '넷째 별', learn: '분모 20으로 통분', fmt: FM.red(20), hp: [7, 25], pool: [10, 5, 4, 2, 15, 1, 8], parts: [2, 3], d: 6 },
    { name: '은하수 끝', learn: '세 분수 더하기(대분수)', fmt: FM.red(12), hp: [12, 24], pool: [6, 4, 3, 2, 1, 8, 9, 10], parts: 3, d: 6 },
  ] },
  { id: 'fmul', g: 5, icon: '🌈', name: '무지개 폭포', learn: '분수·소수의 곱셈', levels: [
    { name: '물보라 길', learn: '(자연수)의 1/n', hp: [4, 18], pool: gen(range(2, 5), range(1, 9), (d, k) => [`${d * k}의 1/${d}`, k]), parts: 2, d: 4 },
    { name: '빨강 다리', learn: '(자연수) × (진분수)', hp: [4, 30], pool: gen(range(3, 5), range(2, 6), (d, k) => [`${d * k}의 ${d - 1}/${d}`, (d - 1) * k]).concat(gen([3, 5], range(2, 6), (d, k) => [`${d * k}의 2/${d}`, 2 * k])), parts: [1, 2], d: 5 },
    { name: '파랑 다리', learn: '(소수) × (자연수)', fmt: FM.dec(10), hp: [4, 40], pool: gen(range(2, 9), range(2, 6), (a, b) => [`0.${a}×${b}`, a * b]), parts: 1, d: 5 },
    { name: '폭포 꼭대기', learn: '(소수) × (소수)', fmt: FM.dec(100), hp: [4, 81], pool: gen(range(2, 9), range(2, 9), (a, b) => a <= b && [`0.${a}×0.${b}`, a * b]), parts: 1, d: 6 },
  ] },
  { id: 'num', g: 5, icon: '💎', name: '쌍둥이 광산', learn: '약수와 배수·평균', levels: [
    { name: '갱도 입구', learn: '최대공약수', hp: [2, 16], pool: [[4, 6], [6, 9], [8, 12], [10, 15], [12, 18], [9, 12], [6, 8], [12, 16], [15, 20], [14, 21], [16, 24], [18, 24], [20, 30], [9, 15], [10, 25]].map(([a, b]) => [`${a}, ${b}의 최대공약수`, gcd(a, b)]), parts: [1, 2], d: 4 },
    { name: '수정 갱도', learn: '최소공배수', hp: [6, 40], pool: [[2, 3], [2, 5], [3, 4], [4, 6], [6, 9], [3, 5], [4, 10], [6, 8], [5, 10], [2, 7], [4, 5], [3, 6], [6, 10], [8, 12], [3, 7]].map(([a, b]) => [`${a}, ${b}의 최소공배수`, a * b / gcd(a, b)]), parts: 1, d: 5 },
    { name: '저울 방', learn: '평균 (5학년 2학기)', hp: [3, 30], pool: gen3(range(2, 12), [1, 2, 3, 4], [2, 4, 6], (m, x, y) => m - x > 0 && x !== y && [`${m - x}, ${m + x - y > 0 ? m + x - y : m}, ${m + x - y > 0 ? m + y : m + x}의 평균`, m]), parts: 1, d: 5 },
  ] },
  { id: 'area', g: 5, icon: '🌾', name: '네모 농장', learn: '둘레와 넓이·부피', bomb: 0, levels: [
    { name: '울타리 길', learn: '직사각형의 둘레', fmt: FM.cmu, hp: [8, 40], pool: gen(range(3, 12), range(2, 8), (a, b) => a > b && [`가로 ${a} 세로 ${b} 둘레`, 2 * (a + b)]), parts: 1, d: 4 },
    { name: '밀밭', learn: '직사각형의 넓이', fmt: FM.cm2, hp: [6, 72], pool: gen(range(3, 9), range(2, 8), (a, b) => a > b && [`가로 ${a} 세로 ${b} 넓이`, a * b]), parts: 1, d: 4 },
    { name: '세모 밭', learn: '삼각형·평행사변형의 넓이', fmt: FM.cm2, hp: [4, 60], pool: gen(range(3, 10), range(2, 8), (a, b) => a * b % 2 === 0 && [`밑변 ${a} 높이 ${b} 삼각형`, a * b / 2]).concat(gen(range(4, 9), range(3, 7), (a, b) => a !== b && [`밑변 ${a} 높이 ${b} 평행사변형`, a * b])), parts: 1, d: 5 },
    { name: '창고', learn: '직육면체의 부피 (6학년)', fmt: FM.cm3, hp: [8, 120], pool: gen3(range(2, 5), range(2, 5), range(2, 6), (a, b, c) => a <= b && b <= c && [`가로 ${a} 세로 ${b} 높이 ${c} 부피`, a * b * c]), parts: 1, d: 6 },
    { name: '물레방아', learn: '원주 (6학년, 원주율 3)', fmt: FM.cmu, hp: [6, 60], pool: range(2, 20).map(d => [`지름 ${d} 원주 (원주율 3)`, 3 * d]), parts: 1, d: 6 },
  ] },
  // ── 6학년 ──
  { id: 'ratio', g: 6, icon: '⚖️', name: '황금 저울', learn: '비율과 백분율', levels: [
    { name: '저울 방', learn: '50%·25%·10%', hp: [3, 40], pool: gen([20, 40, 60, 80, 100, 120], [50, 25, 10], (n, p) => [`${n}의 ${p}%`, n * p / 100]), parts: [1, 2], d: 4 },
    { name: '금가루 방', learn: '20%·30%·75%', hp: [4, 90], pool: gen([20, 40, 60, 80, 100, 120], [20, 30, 75, 5], (n, p) => [`${n}의 ${p}%`, n * p / 100]), parts: [1, 2], d: 5 },
    { name: '상인의 방', learn: '할인한 값', fmt: FM.won, bomb: 100, hp: [100, 950], pool: gen([200, 400, 500, 800, 1000], [10, 20, 25, 50], (n, p) => [`${n}원 ${p}% 할인`, n * (100 - p) / 100]), parts: 1, d: 6 },
  ] },
  { id: 'fdiv', g: 6, icon: '🏛️', name: '시간의 신전', learn: '분수·소수의 나눗셈', levels: [
    { name: '모래 계단', learn: '(자연수) ÷ (단위분수)', hp: [4, 40], pool: gen(range(2, 8), range(2, 5), (a, b) => [`${a}÷1/${b}`, a * b]), parts: [1, 2], d: 5 },
    { name: '기둥의 방', learn: '분모가 같은 분수의 나눗셈', hp: [3, 12], pool: gen(range(2, 6), range(1, 3), (q, b) => q * b < 10 && [`${q * b}/${q * b + 1}÷${b}/${q * b + 1}`, q]), parts: 2, d: 5 },
    { name: '물시계 방', learn: '(소수) ÷ (소수)', hp: [3, 16], pool: gen(range(2, 8), range(2, 6), (q, b) => [`${+(q * b / 10).toFixed(1)}÷0.${b}`, q]), parts: 2, d: 6 },
    { name: '신전 꼭대기', learn: '(자연수) ÷ (소수)', hp: [4, 45], pool: gen(range(1, 9), [2, 5], (a, b) => [`${a}÷0.${b}`, a * 10 / b]), parts: [1, 2], d: 6 },
  ] },
  { id: 'prop', g: 6, icon: '🐉', name: '용의 둥지', learn: '비례식', levels: [
    { name: '알 둥지', learn: '비례식의 뒤 항 찾기', hp: [4, 45], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]], range(2, 6), (r, k) => [`${r[0]}:${r[1]} = ${r[0] * k}:□`, r[1] * k]), parts: 1, d: 5 },
    { name: '비늘 동굴', learn: '비례식의 앞 항 찾기', hp: [2, 30], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]], range(2, 6), (r, k) => [`${r[0]}:${r[1]} = □:${r[1] * k}`, r[0] * k]), parts: 1, d: 6 },
    { name: '용의 보물방', learn: '간단한 자연수의 비', hp: [2, 12], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]], range(2, 6), (r, k) => [`${r[0] * k}:${r[1] * k} = ${r[0]}:□`, r[1]]).concat(gen([[1, 2], [2, 3], [3, 4], [3, 5], [4, 5]], range(2, 6), (r, k) => [`${r[0] * k}:${r[1] * k} = □:${r[1]}`, r[0]])), parts: [1, 2], d: 6 },
    { name: '용의 왕좌', learn: '비례배분', hp: [4, 40], pool: gen([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5]], range(2, 6), (r, k) => [`${(r[0] + r[1]) * k}개를 ${r[0]}:${r[1]}${r[1] === 3 ? '으로' : '로'} 나눈 큰 쪽`, r[1] * k]).concat(gen([[1, 2], [1, 3], [2, 3], [3, 4]], range(2, 6), (r, k) => [`${(r[0] + r[1]) * k}개를 ${r[0]}:${r[1]}${r[1] === 3 ? '으로' : '로'} 나눈 작은 쪽`, r[0] * k])), parts: 1, d: 6 },
  ] },
];
if (typeof module !== 'undefined') module.exports = PACKS;
