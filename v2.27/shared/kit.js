// 공통 부품: 저장 · 소리 · 읽어주기 · 칭찬 효과 · 문제 생성기
// 모든 게임이 <script src="../../shared/kit.js"> 로 불러 쓴다.
const Kit = (() => {
  const KEY = 'kidsgame.v1';
  const hasDom = typeof document !== 'undefined';

  // ── 저장 (이 기기에만) ──
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const set = patch => { const s = Object.assign(get(), patch); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} return s; };
  const blocks = () => { const s = get(); return s.blocks == null ? 5 : s.blocks; }; // 처음 선물 5개
  const addBlocks = n => set({ blocks: Math.max(0, blocks() + n) }).blocks;

  // ── 소리 (Web Audio) ──
  let ac;
  const tone = (f, t0, d, type = 'square', v = 0.1) => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  };
  const ok = () => { tone(523, 0, .12); tone(659, .09, .12); tone(784, .18, .2); };
  const no = () => { tone(196, 0, .18, 'triangle', .12); };
  const pop = () => { tone(880, 0, .06); };
  const win = () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .13, .22)); };

  // ── 읽어주기 (브라우저 내장 음성) ──
  const say = (text, lang = 'ko-KR') => {
    try {
      const I = typeof window !== 'undefined' && window.I18N; /* 다른 언어판: 옮긴 글을 그 언어 목소리로. 못 옮긴 한국어는 읽지 않는다 */
      if (I && I.lang !== 'ko' && lang === 'ko-KR') { text = I.t(String(text)); if (/[가-힣]/.test(text)) return; lang = I.voice || 'en-US'; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = 0.95; speechSynthesis.speak(u);
    } catch (e) {}
  };

  // ── 칭찬 효과 ──
  if (hasDom) {
    const st = document.createElement('style');
    st.textContent = `
.kit-p{position:fixed;pointer-events:none;font-size:28px;z-index:99;animation:kitp .8s ease-out forwards}
@keyframes kitp{to{transform:translate(var(--dx),var(--dy)) rotate(200deg) scale(.4);opacity:0}}
.shake{animation:kitshake .35s}
@keyframes kitshake{25%{margin-left:-10px}50%{margin-left:10px}75%{margin-left:-6px}}`;
    document.head.appendChild(st);
  }
  const burst = (x, y, emoji = '⭐', n = 10) => {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'kit-p'; p.textContent = emoji;
      p.style.left = x - 14 + 'px'; p.style.top = y - 14 + 'px';
      const a = Math.PI * 2 * i / n, r = 70 + Math.random() * 60;
      p.style.setProperty('--dx', Math.cos(a) * r + 'px');
      p.style.setProperty('--dy', Math.sin(a) * r + 'px');
      document.body.appendChild(p); setTimeout(() => p.remove(), 850);
    }
  };

  // ── 도구 ──
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const eul = n => '을을를을를를을을을를'[n % 10]; // 숫자 뒤 을/를

  // ── 문제 생성기: 받아올림·받아내림 덧셈 뺄셈 (단계 1~6) ──
  const addsub = level => {
    let a, b, op = level % 2 ? '+' : '-', hint;
    if (level === 1) do { a = rnd(2, 9); b = rnd(2, 9); } while (a + b < 11);
    else if (level === 2) do { a = rnd(11, 18); b = rnd(2, 9); } while (a % 10 >= b);
    else if (level === 3) do { a = rnd(12, 88); b = rnd(2, 9); } while (a % 10 === 0 || a % 10 + b < 11 || a + b > 99);
    else if (level === 4) do { a = rnd(21, 98); b = rnd(2, 9); } while (a % 10 === 0 || a % 10 >= b);
    else if (level === 5) do { a = rnd(12, 78); b = rnd(11, 78); } while (a % 10 + b % 10 < 11 || a + b > 99);
    else do { a = rnd(31, 98); b = rnd(12, a - 2); } while (a % 10 === 0 || b % 10 === 0 || a % 10 >= b % 10);
    const ans = op === '+' ? a + b : a - b, o = a % 10;
    if (level === 5) hint = `일의 자리 먼저! ${o} + ${b % 10} = ${o + b % 10}. 10은 십의 자리로 올려요.`;
    else if (level === 6) hint = `일의 자리가 모자라요. 10을 빌려와요. ${10 + o} - ${b % 10} = ${10 + o - b % 10}`;
    else if (op === '+') { // 한 자리끼리는 큰 수부터 10 만들기
      const x = level === 1 ? Math.max(a, b) : a, y = a + b - x, need = 10 - x % 10;
      hint = `${x}에 ${need}${eul(need)} 더하면 ${x + need}! 남은 ${y - need}도 더해요.`;
    }
    else hint = `${a}에서 ${o}${eul(o)} 빼면 ${a - o}! 남은 ${b - o}도 빼요.`;
    return { a, b, op, ans, hint, text: `${a} ${op} ${b} = ?`, say: `${a} ${op === '+' ? '더하기' : '빼기'} ${b}${'는은는은는는은은은는'[b % 10]}?` };
  };
  const speakable = s => s.replace(/\+/g, '더하기').replace(/-/g, '빼기').replace(/=/g, '은');
  // 헷갈리는 오답 k개 (정답과 1·2·10 차이)
  const distract = (ans, k) => shuffle([ans - 1, ans + 1, ans - 2, ans + 2, ans - 10, ans + 10].filter(v => v > 0)).slice(0, k);

  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
  return { tone, buzz, get, set, blocks, addBlocks, ok, no, pop, win, say, burst, rnd, shuffle, addsub, speakable, distract };
})();
if (typeof module !== 'undefined') module.exports = Kit;
