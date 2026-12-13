// 웨비나 1쪽. 기존 성문 리그와 원형 거울 로컬 MP4 클립을 같은 클릭으로 시작한다.
// 트리 묶음 전체(모든 나무의 솔잎 · 장식 덩어리)의 가로 가운데와 클릭 지점을 비교해 왼쪽 · 오른쪽을 가른다.
//   소나무는 줄기가 휘어 꼭대기가 밑동보다 옆으로 치우치므로 밑동 축이 아니라 보이는 잎 덩어리 가운데를 쓴다(2026-12-13 사용자 지시).
// cover_frozen_tree.js(왼쪽 — 겨울왕국 인물)와 cover_scissor.js(오른쪽 — 가위손)도 이 판정을 쓴다.
// 2026-12-13 사용자 지시('겨울왕국 구간이 왼쪽 끝 조금뿐이고 대부분 가위손이 나온다 — 반으로 갈라 달라') — 누른 나무 한 그루가 아니라 트리 묶음 전체의
//   가로 가운데로 가른다. 나무마다 클릭 영역(투명 삼각형)이 크게 겹쳐 맨 위에 그려진 왼쪽 나무가 클릭을 받는 일이 많았고, 그 나무의 가운데로 가르면 대부분 오른쪽이 됐다.
window.coverTreeSide = function (tree, e) {
  const all = window.__coverGroveTrees && window.__coverGroveTrees.length ? window.__coverGroveTrees : [tree];
  let l = Infinity, r = -Infinity;
  for (const t of all) for (const el of t.leaf || []) {
    const b = el.getBoundingClientRect();
    if (b.width) { l = Math.min(l, b.left); r = Math.max(r, b.right); }
  }
  let axis = (l + r) / 2;
  if (!isFinite(axis)) {
    const treeG = tree.treeG || tree, m = treeG.getScreenCTM(), svg = treeG.ownerSVGElement;
    if (!m || !svg) return 'left';
    axis = svg.createSVGPoint().matrixTransform(m).x;
  }
  return e.clientX < axis ? 'left' : 'right';
};
// 지금 원형 거울에 나오는 영상 쪽('left' · 'right' · null). 인물 연출이 한쪽만 나오도록 서로 확인한다.
window.coverCinemaSide = () => null;
// 로컬 MP4 클립 재생(2026-12-13 사용자 지시 — 유튜브 임베드 렉 제거, file:// · 오프라인 포함 즉시 재생).
window.attachCoverCinema = function (trees, castle) {
  const cover = document.querySelector('.cover1');
  const globe = cover.querySelector('.sdgglobe');
  if (!trees?.length || !castle || !globe) return;
  window.__coverGroveTrees = trees;   // 좌우 판정(coverTreeSide)이 트리 묶음 전체의 가운데를 잰다
  // 트리 왼쪽 절반 = 겨울왕국, 오른쪽 절반 = 가위손. 각 30초 로컬 MP4 클립.
  const clips = {
    left: {src:'video/cover_frozen_clip.mp4', poster:'image/frozen_original_poster.webp', elsa:true, title:'겨울왕국 · 안나의 선택',
      credit:'<strong style="color:#ffe6ad;font-size:1.25em">겨울왕국 · Frozen (2013)</strong><br>감독 크리스 벅 · 제니퍼 리<br>© Disney'},
    right: {src:'video/cover_scissor_clip.mp4', poster:'image/scissorhands_original_poster.jpg', elsa:false, title:'가위손 · 얼음 조각',
      credit:'<strong style="color:#ffe6ad;font-size:1.25em">가위손 · Edward Scissorhands (1990)</strong><br>감독 팀 버튼 · 음악 대니 엘프먼<br>© 20th Century Studios'}
  };
  const cache = window.__coverCinema || (window.__coverCinema = {});
  let enabled = false, cur = null;
  // 영화 포스터 먼저(2026-12-13 사용자 지시) — 거울이 열리면 포스터가 페이드인으로 떠 POSTER_HOLD 동안 머문 뒤, 포스터가 걷히며 영상이 처음부터 재생된다
  const POSTER_IN = 900, POSTER_HOLD = 4000, POSTER_OUT = 900;
  let posterTimer = 0;
  const owner = {};   // 이번 호출의 표식

  function build(side) {
    const old = cache[side];
    // 표지를 떠났다 돌아오면 숲과 함께 이 함수도 다시 불린다 — 앞서 만든 거울은 종료 · 닫기 · 다시 재생 처리가 그때의 상태(cur)에 묶여 있어
    //   재사용하면 영상이 끝나도 닫히지 않는다(2026-12-13 사용자 보고 '영상 끝나고 안 없어지고 멈춰 있다'). 이번에 만든 것만 재사용하고 나머지는 새로 만든다.
    if (old && old.owner === owner && old.el.isConnected && old.el.parentNode === cover) return old;
    if (old) { old.video.pause(); old.el.remove(); }
    const clip = clips[side];
    const el = document.createElement('div');
    el.className = 'cover-cinema';
    el.style.cssText = `position:absolute;z-index:12;translate:-50% -50%;border-radius:50%;color:#fff7da;text-align:center;
      overflow:hidden;opacity:0;pointer-events:none;box-shadow:0 9px 32px #02142b88,0 0 20px #bbebff;
      background:radial-gradient(circle,#0d263f 39%,#193c55 54%,#071726 62%,transparent 62.5%),
      repeating-radial-gradient(circle,transparent 0 63%,#ffecae 63.5%,#75431a 64%,transparent 65%),
      repeating-conic-gradient(#83531d 0deg,#ffedac 3deg,#ae7434 6deg,#fff6cf 9deg,#633f20 12deg)`;
    el.innerHTML = `<div style="position:absolute;inset:3%;border:2px solid #fff1bd;border-radius:50%;box-shadow:inset 0 0 10px #442407"></div>
      <button aria-label="닫기" data-close style="position:absolute;z-index:2;top:8%;left:50%;translate:-50%;cursor:pointer;color:inherit;border:1px solid #dab67b;border-radius:50%;background:#102b4399;font-size:21px;width:32px;height:32px">×</button>
      <div style="position:absolute;inset:6%;border-radius:50%;overflow:hidden;clip-path:circle(50%);isolation:isolate;background:#071726">
      <video aria-label="${clip.title}" src="${clip.src}" muted playsinline preload="auto"
        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0"></video>
      <div data-poster style="position:absolute;inset:0;z-index:1;opacity:0;pointer-events:none;background:radial-gradient(circle,#0d263f,#04101e 78%)">
        <img alt="${clip.title} 포스터" src="${clip.poster}" decoding="async"
          style="position:absolute;left:50%;top:50%;translate:-50% -50%;height:84%;width:auto;max-width:58%;object-fit:contain;box-shadow:0 4px 18px #000a"></div>
      <div style="position:absolute;inset:0;pointer-events:none;border-radius:50%;box-shadow:inset 0 0 0 2px #ffe0a3,inset 0 0 24px #102038aa;background:linear-gradient(transparent 57%,#041831b8 75%,#041831ed 100%)"></div>
      </div>
      <div data-credit style="position:absolute;top:70%;width:100%;font:normal 10px/1.35 sans-serif;color:white;text-shadow:0 1px 4px #001020">
        ${clip.credit}<br>
        <button type="button" data-replay style="cursor:pointer;color:#ffe6ad;background:#112c43;border:1px solid #dab67b;border-radius:1em;padding:.1em .8em;font:inherit">↻ 다시 재생</button>
      </div>`;
    const video = el.querySelector('video');
    const pl = {side, clip, el, video, poster: el.querySelector('[data-poster]'), credit: el.querySelector('[data-credit]'), shown:false, owner};
    for (const type of ['pointerdown','click']) el.addEventListener(type, ev => ev.stopPropagation());
    el.querySelector('[data-close]').onclick = () => close();
    el.querySelector('[data-replay]').onclick = () => {
      if (side === 'right') cover.querySelector('#coverCarver')?.dispatchEvent(new Event('cover:recarve'));
      clearTimeout(posterTimer);
      pl.poster.style.opacity = '0';   // 다시 재생은 포스터 없이 영상만
      pl.credit.style.opacity = '1';
      startClip(pl);
    };
    // 영상이 끝나면 원형 거울이 페이드아웃으로 사라진다(2026-12-13 사용자 지시). 'ended' 가 오지 않고 마지막 화면에 멈춰 서는 일이 있어(겨울왕국 클립)
    //   재생 위치가 끝 0.9초 앞에 닿을 때 걷기 시작하고, 끝에서 멈춘 것(pause · ended)도 같이 받는다.
    //   그래도 닫히지 않았다는 보고가 이어져(같은 날) 두 가지를 더 둔다 — 1 이 거울이 지금 열린 것(cur)이 아니어도 화면에 보이면 스스로 걷는다,
    //   2 영상이 끝 무렵에 멈춰 서서 'ended' · 'timeupdate' 가 오지 않을 때를 대비한 감시(startClip 의 watch).
    const finish = () => {
      clearInterval(pl.watch);
      if (cur === pl) return close(true);
      if (pl.el.style.opacity === '0') return;
      pl.el.style.opacity = '0';
      pl.el.style.pointerEvents = 'none';
      pl.el.animate([{opacity:1}, {opacity:0}], {duration:900, easing:'ease-in-out'}).onfinish = () => { if (cur !== pl) { pl.video.pause(); try { pl.video.currentTime = 0; } catch {} } };
      if (!cur) globe.style.removeProperty('visibility');
    };
    pl.finish = finish;
    video.addEventListener('ended', finish);
    video.addEventListener('timeupdate', () => { if (isFinite(video.duration) && video.duration > 2 && video.currentTime >= video.duration - .9) finish(); });
    video.addEventListener('pause', () => { if (isFinite(video.duration) && video.currentTime >= video.duration - 1.2) finish(); });
    cover.append(el);
    cache[side] = pl;
    return pl;
  }

  function place(pl) {
    const r = globe.getBoundingClientRect(), b = cover.getBoundingClientRect();
    const scale = cover.offsetWidth / b.width;
    const size = Math.max(240, Math.round(r.width * scale * .93));
    Object.assign(pl.el.style, {
      left: (r.left + r.width / 2 - b.left) * scale + 'px', top: (r.top + r.height / 2 - b.top) * scale + 'px',
      width: size + 'px', height: size + 'px'
    });
    pl.el.querySelector('[data-credit]').style.fontSize = size * .025 + 'px';
  }

  // 포스터를 띄우고(페이드인) 머문 뒤 영상으로 넘어간다. 그동안 영상은 첫 화면에서 멈춰 있다
  function showPoster(pl) {
    clearTimeout(posterTimer);
    pl.video.pause();
    try { pl.video.currentTime = 0; } catch {}
    pl.poster.style.opacity = '1';
    pl.credit.style.opacity = '0';   // 포스터가 떠 있는 동안에는 아래 크레딧 · 다시 재생 단추를 감춘다(포스터의 제목을 가리지 않게)
    pl.poster.animate([{opacity:0}, {opacity:1}], {duration:POSTER_IN, easing:'ease-out'});
    posterTimer = setTimeout(() => {
      if (cur !== pl) return;
      startClip(pl);
      pl.poster.style.opacity = '0';
      pl.poster.animate([{opacity:1}, {opacity:0}], {duration:POSTER_OUT, easing:'ease-in-out'});
      pl.credit.style.opacity = '1';
      pl.credit.animate([{opacity:0}, {opacity:1}], {duration:POSTER_OUT, easing:'ease-in-out'});
    }, POSTER_HOLD);
  }
  function startClip(pl) {
    try { pl.video.currentTime = 0; } catch {}
    pl.video.muted = true;
    pl.video.play().catch(() => {});
    // 감시 — 0.5초마다 본다. 영상 길이 + 2초가 지났거나, 끝 6초 안에서 2초 넘게 재생 위치가 나아가지 않으면(끝 무렵에 멈춰 선 것) 걷는다
    clearInterval(pl.watch);
    const t0 = performance.now(); let lastT = -1, stuck = 0;
    pl.watch = setInterval(() => {
      const v = pl.video, dur = isFinite(v.duration) && v.duration > 2 ? v.duration : 30;
      if (cur !== pl && pl.el.style.opacity === '0') return clearInterval(pl.watch);
      stuck = v.currentTime === lastT ? stuck + 1 : 0;
      lastT = v.currentTime;
      if (performance.now() - t0 > (dur + 2) * 1000 || v.ended || (stuck >= 4 && v.currentTime > dur - 6)) pl.finish();
    }, 500);
  }

  const observer = new MutationObserver(() => {
    if (!cover.classList.contains('on') || !trees[0].treeG.isConnected) close();
  });
  function close(fade) {
    if (!cur) return;
    const pl = cur;
    cur = null;
    clearTimeout(posterTimer);
    clearInterval(pl.watch);
    observer.disconnect();
    window.removeEventListener('keydown', escape, true);
    pl.shown = false;
    pl.el.style.opacity = '0';
    pl.el.style.pointerEvents = 'none';
    globe.style.removeProperty('visibility');
    const rewind = () => { if (cur === pl) return; pl.video.pause(); try { pl.video.currentTime = 0; } catch {} pl.poster.style.opacity = '0'; };   // 그새 같은 쪽을 다시 열었으면 건드리지 않는다
    // 지구본이 거울 뒤에서 다시 드러난다. 되감기는 애니메이션 종료 이벤트에 기대지 않고 타이머로 한다(창이 가려져 있으면 종료 이벤트가 늦는다)
    if (fade) { pl.el.animate([{opacity:1}, {opacity:0}], {duration:900, easing:'ease-in-out'}); setTimeout(rewind, 950); }
    else rewind();
  }
  function escape(e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
  }
  function play(e, side) {
    e.stopPropagation();
    if (!enabled) return;
    if (cur && cur.side === side) return;
    if (cur) close();   // 반대쪽을 누르면 지금 영상을 닫고 그쪽 영상으로 바꾼다
    const pl = build(side);
    if (pl.clip.elsa) castle.triggerElsa();
    cur = pl;
    pl.shown = true;
    place(pl);
    pl.el.style.opacity = '1';
    pl.el.style.pointerEvents = 'auto';
    showPoster(pl);
    window.addEventListener('keydown', escape, true);
    globe.style.visibility = 'hidden';
    observer.observe(cover, {attributes:true, attributeFilter:['class'], childList:true});
    pl.el.animate([{opacity:0, scale:'.85'}, {opacity:1, scale:'1'}], {duration:650, easing:'ease-out'});
  }

  // 표지에 들어오면 두 로컬 MP4 클립을 미리 준비해 클릭 즉시 첫 프레임부터 지연 없이 재생한다.
  for (const side of ['left', 'right']) { const pl = build(side); place(pl); }

  window.coverCinemaSide = () => cur ? cur.side : null;
  const targets = trees.map(tree => {
    const {treeG, H} = tree;
    const hit = document.createElementNS(treeG.namespaceURI,'path');
    hit.setAttribute('d',`M0 ${-1.14*H} L${-.36*H} 0 H${.36*H} Z`);
    hit.setAttribute('fill','transparent');
    hit.style.cssText = 'pointer-events:none;cursor:pointer';
    treeG.addEventListener('pointerdown', e => { if (enabled) e.stopPropagation(); }, true);
    treeG.addEventListener('click', e => { if (enabled) play(e, window.coverTreeSide(tree, e)); }, true);
    treeG.addEventListener('contextmenu', e => {
      if (!enabled) return;
      e.preventDefault();
      play(e, 'right');
      cover.querySelector('#coverCarver')?.dispatchEvent(new Event('cover:recarve'));
    }, true);
    treeG.append(hit);
    return hit;
  });
  return {ready(value) {
    if (enabled === value) return;
    enabled = value;
    targets.forEach(hit => hit.style.pointerEvents = enabled ? 'all' : 'none');
    if (!enabled) close();
  }};
};
