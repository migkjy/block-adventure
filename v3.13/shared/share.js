/* 친구에게 보여 주기(1/2 회장 지시·판매 총괄 확정 — docs/friend-viral-plan-20270102.md)
   게임이 그린 고정 그림 + 주소만 나간다. 이름·별명·사진 없음, 아이가 글을 쓰지 않음, 연락처를 받지 않음, 서버에 저장하는 것 없음.
   켜는 곳: 보호자 칸(기본 꺼짐). 앱판(window.APP_SHELL)은 window.APP_SHARE 가 켜져 있을 때만.
   쓰는 법: Share.on(S) → 보일지 · Share.go(d) → 공유 창 · Share.draw(cv, d) → 그림 · Share.parse(search) → 받은 쪽
   d = { t: 'gear'|'mon'|'bomb'|'beat'|'tier', i: 그림 파일 이름(assets/<i>.webp), v: 큰 글자 값, s: 별 개수(0~6), p: 장소 id(있으면) } */
(function () {
  var ORIGIN = 'https://play.blomath.com', KIND = { gear: ['#4a3fb0', '#1c1645'], mon: ['#b0417f', '#3a1240'], bomb: ['#c2571a', '#3d1a08'], beat: ['#1f8a70', '#0b2e2a'], tier: ['#6a1fb0', '#1a0838'] };
  var clean = function (d) { d = d || {}; var o = { t: KIND[d.t] ? d.t : 'gear', i: /^[a-z0-9-]{1,40}$/.test(d.i || '') ? d.i : 'blk-1', v: String(d.v == null ? '' : d.v).replace(/[^0-9a-zA-Z.+×/ -]/g, '').slice(0, 12), s: Math.max(0, Math.min(6, d.s | 0)) }; if (/^[a-z0-9]{1,12}$/.test(d.p || '')) o.p = d.p; return o; };
  var big = function (d) { return d.t === 'bomb' ? '⏱ ' + d.v : d.t === 'beat' ? '★ ' + d.v : d.t === 'tier' ? '👑' : d.t === 'gear' ? (d.v ? '+' + d.v : '') : d.v; };
  var sub = function (d) { return d.t === 'tier' ? new Array(d.s + 1).join('🔥') : d.t === 'bomb' ? '💣' : new Array(d.s + 1).join('★'); };
  var url = function (d) { d = clean(d); return ORIGIN + '/s/?t=' + d.t + '&i=' + d.i + (d.v ? '&v=' + encodeURIComponent(d.v) : '') + (d.s ? '&s=' + d.s : '') + (d.p ? '&p=' + d.p : '') + '&src=friend-' + d.t; };
  var parse = function (q) { var o = {}; String(q || '').replace(/[?&]([a-z]+)=([^&]*)/g, function (m, k, v) { try { o[k] = decodeURIComponent(v); } catch (e) {} }); return o.t && o.i ? clean(o) : null; };
  var load = function (src) { return new Promise(function (r) { var im = new Image(); im.onload = function () { r(im); }; im.onerror = function () { r(null); }; im.src = src; }); };
  function draw(cv, d, A, plain) {
    d = clean(d); A = A || '../../assets/'; var W = cv.width = 1080, H = cv.height = 1350, x = cv.getContext('2d'), c = KIND[d.t];
    var g = x.createRadialGradient(W / 2, H * .4, 40, W / 2, H * .4, H * .75); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, H * .42); x.fillStyle = '#ffffff12'; for (var k = 0; k < 18; k++) { x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1400); x.lineTo(90, -1400); x.closePath(); x.fill(); } x.restore();
    return Promise.all([load(A + d.i + '.webp'), plain ? null : load(A + 'qr/' + (d.p || '_') + '.png')]).then(function (r) {
      var im = r[0], qr = r[1];
      if (im) { var h = 640, w = im.width / im.height * h; if (w > 860) { w = 860; h = im.height / im.width * w; } x.save(); x.shadowColor = '#0007'; x.shadowOffsetY = 26; x.shadowBlur = 0; x.drawImage(im, (W - w) / 2, H * .4 - h / 2, w, h); x.restore(); }
      x.textAlign = 'center'; x.fillStyle = '#0008'; x.font = '900 150px system-ui,sans-serif'; x.fillText(big(d), W / 2, H * .77 + 10); x.fillStyle = '#ffd54a'; x.fillText(big(d), W / 2, H * .77);
      x.fillStyle = '#fff'; x.font = '900 84px system-ui,sans-serif'; x.fillText(sub(d), W / 2, H * .86);
      if (!plain) { x.textAlign = 'left'; x.font = '900 58px system-ui,sans-serif'; x.fillText('Blomath', 54, 104); x.font = '800 44px system-ui,sans-serif'; x.globalAlpha = .85; x.fillText('play.blomath.com', 54, H - 62); x.globalAlpha = 1;
        if (qr) { x.fillStyle = '#fff'; x.fillRect(W - 250, H - 250, 200, 200); x.imageSmoothingEnabled = false; x.drawImage(qr, W - 240, H - 240, 180, 180); } }
      return cv;
    });
  }
  function go(d, A) {
    d = clean(d); var link = url(d), cv = document.createElement('canvas');
    try { window.Account && Account.hit('share', d.t); } catch (e) {}
    return draw(cv, d, A).then(function () { return new Promise(function (r) { try { cv.toBlob(r, 'image/png'); } catch (e) { r(null); } }); }).then(function (b) {
      var f = b && window.File ? new File([b], 'blomath.png', { type: 'image/png' }) : null;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], url: link, text: link }).then(function () { return 'shared'; }, function () { return 'cancel'; });
      if (navigator.share) return navigator.share({ url: link }).then(function () { return 'shared'; }, function () { return 'cancel'; });
      if (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'blomath.png'; a.click(); }
      try { navigator.clipboard.writeText(link); } catch (e) {} return 'saved';
    });
  }
  window.Share = { on: function (S) { return !!(S && S.shareOn) && (!window.APP_SHELL || !!window.APP_SHARE); }, url: url, parse: parse, draw: draw, go: go, clean: clean };
})();
