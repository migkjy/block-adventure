/* 블로매스 랜딩(blomath.com) 이용 횟수 — 게임 /hit 집계에 같은 방식으로 더한다(kids-game 12/31).
   보내는 것: 이름 · 들어온 경로(?src= 또는 ?utm_source=) · 장소 뿐. 쿠키·기기 식별값·저장소 사용 없음. (방문 통계는 shared/ga.js 가 따로 한다.)
   land = 열람(한 번 열 때 1회) · land_full = 정식판 구역 #full 이 화면에 들어옴(1회) · land_cta = [data-cta] 단추 누름(place = data-cta 값)
   blomath.com·www.blomath.com 에서만 동작. 자동 브라우저(navigator.webdriver)는 보내지 않는다. 실패는 조용히 버린다.
   API 주소·규칙은 shared/account.js 의 hit 과 같다(window.ACCOUNT_API 로 바꿀 수 있음). */
(function () {
  try {
    if (!/^(www\.)?blomath\.com$/.test(location.hostname) || navigator.webdriver) return;
    var API = window.ACCOUNT_API || 'https://block-adventure-api.migkjy.workers.dev';
    var m = /[?&](?:src|utm_source)=([a-z0-9_-]{1,40})/i.exec(location.search), src = m ? m[1] : '';
    var send = function (name, place) {
      try {
        var b = JSON.stringify({ name: name, src: src, place: typeof place === 'string' ? place.slice(0, 40) : '' });
        if (!(navigator.sendBeacon && navigator.sendBeacon(API + '/hit', new Blob([b], { type: 'text/plain' }))) && window.fetch) fetch(API + '/hit', { method: 'POST', body: b, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(function () {});
      } catch (e) {}
    };
    send('land', '');
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('[data-cta]') : null;
      if (a) send('land_cta', a.getAttribute('data-cta') || '');
    }, true);
    var watch = function () {
      var full = document.getElementById('full');
      if (!full || !window.IntersectionObserver) return;
      var io = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { io.disconnect(); send('land_full', ''); return; }
      });
      io.observe(full);
    };
    // 게임으로 가는 링크(play.blomath.com)에 들어온 경로를 붙인다 — 게임이 기기 기록 src 로 받는다(0007). 링크에 이미 src 가 있으면 그대로, 이 페이지 경로가 없으면 'land'
    var tag = function () {
      var as = document.querySelectorAll('a[href*="play.blomath.com"]');
      for (var i = 0; i < as.length; i++) {
        try { var u = new URL(as[i].href); if (!u.searchParams.has('src')) { u.searchParams.set('src', (src || 'land').toLowerCase()); as[i].href = u.toString(); } } catch (e) {}
      }
    };
    var ready = function () { watch(); tag(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  } catch (e) {}
})();
