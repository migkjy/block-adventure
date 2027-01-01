/* 홈페이지(blomath.com) 방문 통계 — Google Analytics 4 (회장 2026-12-31 지시).
   blomath.com·www 에서만 싣는다. 게임 주소(play)와 게임 파일에는 넣지 않는다. 광고 맞춤 신호는 끈다. 자동 브라우저는 제외. */
(function () {
  try {
    if (!/^(www\.)?blomath\.com$/.test(location.hostname) || navigator.webdriver) return;
    var ID = 'G-4F965NF59L', s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-cta]'); if (a) gtag('event', 'cta_click', { cta: a.getAttribute('data-cta') }); });
  } catch (e) {}
})();
