// 누리집 언어 넘김(1/2 회장: 해외에서 들어오면 그 언어로): blomath.com 뿌리(/)만 본다.
// 쿠키 blomath_lang(en|ko — 언어 바꾸기 링크가 적는다)이 있으면 그 값, 없으면 브라우저 언어가 한국어일 때 /ko/ 로.
// 검색 로봇은 한국어 언어 머리가 없어 / 에서 영어를 본다. 그 밖의 모든 요청(게임·파일·_redirects)은 그대로 넘긴다.
export default {
  async fetch(req, env) {
    try {
      const u = new URL(req.url);
      if (u.pathname === '/' && /^(www\.)?blomath\.com$/.test(u.hostname) && req.method === 'GET') {
        const c = /(?:^|;\s*)blomath_lang=(en|ko)/.exec(req.headers.get('cookie') || '');
        const ko = c ? c[1] === 'ko' : /^ko/i.test(req.headers.get('accept-language') || '');
        if (ko) return new Response(null, { status: 302, headers: { location: '/ko/' + u.search, 'cache-control': 'no-store', vary: 'Accept-Language, Cookie' } });
      }
    } catch (e) {}
    return env.ASSETS.fetch(req);
  }
};
