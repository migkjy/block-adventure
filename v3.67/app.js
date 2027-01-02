// 학년 탭 · 각도기 · 움직임 줄이기. 스크립트가 꺼져도 글은 전부 보인다.
(function(){
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  if(tabs.length){
    document.querySelectorAll('[data-collapsed]').forEach(function(p){p.hidden=true});
    tabs.forEach(function(t){t.addEventListener('click',function(){
      tabs.forEach(function(o){var on=o===t;o.setAttribute('aria-selected',on);o.tabIndex=on?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!on;});
    });
    t.addEventListener('keydown',function(ev){var i=tabs.indexOf(t),n=ev.key==='ArrowRight'?i+1:ev.key==='ArrowLeft'?i-1:-1;if(n<0||n>=tabs.length)return;ev.preventDefault();tabs[n].focus();tabs[n].click();});
    });
  }
  var toy=document.querySelector('[data-toy=protractor]');
  if(toy){
    var targets=[160,60,130,30],ti=0,ang=20;
    var needle=toy.querySelector('[data-needle]'),say=toy.querySelector('[data-say]'),tg=toy.querySelector('[data-target]'),dial=toy.querySelector('[data-dial]'),mon=toy.querySelector('[data-monster]'),body=toy.querySelector('[data-monster-body]');
    var cx=Number(dial.dataset.cx),cy=Number(dial.dataset.cy),drag=false;
    function draw(){needle.style.transform='rotate('+(-ang)+'deg)';dial.setAttribute('aria-valuenow',ang);dial.setAttribute('aria-valuetext',ang+toy.dataset.deg);}
    function set(a){ang=Math.max(0,Math.min(180,Math.round(a/5)*5));draw();}
    function fromEvent(ev){var r=dial.getBoundingClientRect(),vb=dial.viewBox.baseVal,x=(ev.clientX-r.left)/r.width*vb.width-cx,y=cy-(ev.clientY-r.top)/r.height*vb.height;set(Math.atan2(Math.max(y,0),x)*180/Math.PI);}
    dial.addEventListener('pointerdown',function(ev){drag=true;dial.setPointerCapture(ev.pointerId);fromEvent(ev);ev.preventDefault();});
    dial.addEventListener('pointermove',function(ev){if(drag)fromEvent(ev);});
    ['pointerup','pointercancel'].forEach(function(n){dial.addEventListener(n,function(){drag=false;});});
    dial.addEventListener('keydown',function(ev){if(ev.key==='ArrowLeft'||ev.key==='ArrowUp'){set(ang+5);ev.preventDefault();}if(ev.key==='ArrowRight'||ev.key==='ArrowDown'){set(ang-5);ev.preventDefault();}});
    toy.querySelector('[data-fire]').addEventListener('click',function(){
      var t=targets[ti];
      if(ang===t){
        body.style.transform='scale(0)';say.style.cssText='color:#FFC53D;font-weight:700;font-size:17px';setTimeout(function(){say.style.cssText='';},1600);say.textContent=toy.dataset.hit.replace('{t}',t);
        setTimeout(function(){ti=(ti+1)%targets.length;tg.textContent=targets[ti];mon.style.transform='rotate('+(-targets[ti])+'deg)';body.style.transform='scale(1)';},900);
      }else{say.textContent=toy.dataset.miss.replace('{a}',ang).replace('{t}',t);}
    });
  }
  // 게임 화면 모음: 스크롤 막대를 감추고 화살표 단추·마우스 끌기로 넘긴다. 터치·키보드 넘김은 브라우저 그대로.
  var rail=document.querySelector('[data-rail]'),nav=document.querySelector('[data-rail-nav]');
  if(rail&&nav){
    rail.classList.add('rail-js');nav.hidden=false;
    var prev=nav.querySelector('[data-rail-prev]'),next=nav.querySelector('[data-rail-next]');
    var step=function(){var li=rail.querySelector('li');return li?li.getBoundingClientRect().width+20:280;};
    var sync=function(){var max=rail.scrollWidth-rail.clientWidth;prev.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft>=max-2;nav.style.visibility=max<=2?'hidden':'';};
    prev.addEventListener('click',function(){rail.scrollBy({left:-step()*2,behavior:'smooth'});});
    next.addEventListener('click',function(){rail.scrollBy({left:step()*2,behavior:'smooth'});});
    rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();
    var down=false,sx=0,sl=0,moved=false;
    rail.addEventListener('pointerdown',function(ev){if(ev.pointerType!=='mouse'||ev.button!==0)return;down=true;moved=false;sx=ev.clientX;sl=rail.scrollLeft;});
    window.addEventListener('pointermove',function(ev){if(!down)return;var dx=ev.clientX-sx;if(Math.abs(dx)>4&&!moved){moved=true;rail.classList.add('dragging');}if(moved){rail.scrollLeft=sl-dx;ev.preventDefault();}});
    window.addEventListener('pointerup',function(){if(!down)return;down=false;rail.classList.remove('dragging');});
    rail.addEventListener('dragstart',function(ev){ev.preventDefault();});
  }
  // 아래쪽 영상: 화면에 들어올 때 불러와 돌리고, 나가면 멈춘다.
  var lazy=[].slice.call(document.querySelectorAll('video[data-inview]'));
  if(lazy.length&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){var v=en.target;if(en.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){});}else{v.pause();}});},{rootMargin:'200px'});lazy.forEach(function(v){io.observe(v);});}
    else{lazy.forEach(function(v){v.autoplay=true;v.load();});}
  }
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.querySelectorAll('video').forEach(function(v){v.removeAttribute('autoplay');v.pause();v.controls=true;});}
  // 종이 QR·수업 주소로 들어온 길(?src=checklist·class·print-*)을 이 쪽의 게임 링크로 넘긴다(src 가 있으면 바꾸고 없으면 붙인다). 저장하지 않는다(이 쪽 안에서만)
  // 언어 바꾸기: 고른 값을 기기에 적는다(쿠키 blomath_lang 은 배포 쪽 넘김이 읽는다). 여기서는 넘기지 않는다
  // 보내기 단추: 기기 공유 창, 없으면 주소를 복사하고 단추 글을 잠깐 바꾼다
  [].forEach.call(document.querySelectorAll('button[data-share]'),function(s){var label=s.textContent;s.addEventListener('click',function(){
    var u=s.getAttribute('data-share'),tx=s.getAttribute('data-text');
    function copied(){s.textContent=s.getAttribute('data-done');setTimeout(function(){s.textContent=label;},2000);}
    function copy(){
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(copied,function(){});return;}
      try{var ta=document.createElement('textarea');ta.value=u;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();if(document.execCommand('copy'))copied();document.body.removeChild(ta);}catch(e){}
    }
    if(navigator.share){navigator.share({title:'Blomath',text:tx,url:u}).catch(function(err){if(!err||err.name!=='AbortError')copy();});}else{copy();}
  });});
  [].forEach.call(document.querySelectorAll('a[data-setlang]'),function(a){a.addEventListener('click',function(){
    var v=a.getAttribute('data-setlang');
    try{document.cookie='blomath_lang='+v+';path=/;max-age=31536000;SameSite=Lax';}catch(e){}
    try{localStorage.setItem('blomath.lang',v);}catch(e){}
  });});
  try{
    if(/^\/(en\/)?(guide|units|for-creators)(\/|$)/.test(location.pathname)){
      var sm=/[?&]src=([^&#]*)/.exec(location.search),sv=sm?sm[1]:'';
      if(sv==='checklist'||sv==='class'||/^print-[A-Za-z0-9-]{1,34}$/.test(sv)){
        if(sv==='class')sv='class-home';
        [].forEach.call(document.querySelectorAll('a[href*="play.blomath.com"]'),function(a){
          try{var u=new URL(a.href);if(u.hostname==='play.blomath.com'){u.searchParams.set('src',sv);a.href=u.toString();}}catch(e){}
        });
      }
    }
  }catch(e){}
})();