// 언어 갈아 끼우기(12/29 회장: 영어판을 기본으로, 이후 언어 추가).
// 한국어 코드는 그대로 두고, 화면에 나온 글을 사전으로 바꿔 끼운다. 한국어(기본)일 때는 아무 일도 하지 않는다.
// 켜기: 주소 끝 ?lang=en (기기에 기억) · 끄기: ?lang=ko
// 사전: shared/lang-<언어>.js 가 window.LANGS.<언어> = { exact: {한국어: 번역}, rules: [[정규식, 바꿀 글]] } 를 채운다.
(() => {
  const m = /[?&]lang=([a-z]{2})\b/.exec(location.search);
  if (m) { try { localStorage.setItem('kidsgame.lang', m[1]); } catch (e) {} }
  let lang = 'ko'; try { lang = (m && m[1]) || localStorage.getItem('kidsgame.lang') || 'ko'; } catch (e) {}
  const D = (window.LANGS || {})[lang];
  window.I18N = { lang, miss: new Set(), t: s => s };
  if (lang === 'ko' || !D) return;
  const KO = /[가-힣]/, exact = D.exact || {}, rules = (D.rules || []).map(r => [r[0] instanceof RegExp ? r[0] : new RegExp(r[0]), r[1]]);
  const t = s => {
    if (s && D.any && !KO.test(s)) { const k = s.trim(); for (const [re, to] of D.any) if (re.test(k)) return s.replace(k, k.replace(re, to)); return s; } /* 한글이 없어도 바꿔야 하는 글(네 자리씩 끊은 큰 수) */
    if (!s || !KO.test(s)) return s;
    const k = s.trim(); if (!k) return s;
    if (exact[k] != null) return s.replace(k, exact[k]);
    for (const [re, to] of rules) if (re.test(k)) { const out = k.replace(re, to); if (!KO.test(out)) return s.replace(k, out); }
    I18N.miss.add(k); return s; /* 아직 사전에 없는 글 — 모아서 번역 목록으로 쓴다 */
  };
  I18N.t = t; I18N.voice = D.voice || 'en-US';
  const ATTR = ['aria-label', 'alt', 'placeholder', 'title', 'data-k']; /* data-k = CSS 로 그리는 딱지 글 */
  const walk = n => {
    if (n.nodeType === 3) { const p = n.parentNode; if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) return; const v = t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    for (const a of ATTR) { const v = n.getAttribute && n.getAttribute(a); if (v && KO.test(v)) { const w = t(v); if (w !== v) n.setAttribute(a, w); } }
    for (const c of n.childNodes) walk(c);
  };
  const start = () => {
    document.documentElement.lang = lang; if (D.css) { const st = document.createElement('style'); st.textContent = D.css; document.head.appendChild(st); } walk(document.body);
    new MutationObserver(ms => { for (const x of ms) { if (x.type === 'characterData') walk(x.target); else if (x.type === 'attributes') { const v = x.target.getAttribute(x.attributeName); if (v && KO.test(v)) { const w = t(v); if (w !== v) x.target.setAttribute(x.attributeName, w); } } else x.addedNodes.forEach(walk); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
