/* 용어 풀이(웨비나 쉬운 판, 2026-11-30 사용자 지시 — AI · 물리모델 · 에뮬레이터 개념이 없는 평가 전문가용).
   장마다 아래 용어가 본문에 처음 나오는 곳 하나에 점선 밑줄을 긋고, 포인터를 올리면 뜻을 띄운다.
   제목(h2) · 머리 · 발 · 그림(svg · canvas) · 단추 안은 건드리지 않는다. 뜻은 발표자 정리(교과서 수준의 일반 정의)다.
   웨비나 판 HTML 만 부른다(원본 덱은 부르지 않는다). */
(function () {
  'use strict';
  const G = [
    ['머신러닝', '데이터에서 입력과 결과의 관계를 학습하는 방법 — 평가서의 회귀식 · 경험식과 같은 출발점'],
    ['딥러닝', '여러 층의 신경망으로 복잡한 비선형 관계를 학습하는 머신러닝'],
    ['신경망', '입력의 가중합과 비선형 함수를 층층이 쌓은 계산 구조'],
    ['은닉층', '신경망에서 입력층과 출력층 사이의 중간 계산층'],
    ['ReLU', '음수는 0, 양수는 그대로 내보내는 비선형 함수'],
    ['에뮬레이터', '물리모델의 입력 → 출력 관계를 학습해 계산을 대신하는 AI 대리모델'],
    ['대리모델', '원래 모델 대신 결과를 빠르게 근사 계산하는 모델(surrogate)'],
    ['추론', '학습을 마친 모델로 새 입력의 결과를 계산하는 단계'],
    ['CTM', '화학수송모델 — 배출 · 기상 자료로 오염물질의 이동 · 확산 · 화학반응을 계산하는 물리모델(예 CMAQ)'],
    ['CMAQ', '미국 EPA 의 화학수송모델 — 대기질 예보 · 평가에 쓰는 대표 물리모델'],
    ['LUR', '토지이용회귀 — 토지이용 · 도로 등 공간 변수로 농도를 추정하는 회귀모형'],
    ['앙상블', '조건을 바꿔 여러 번 계산한 결과의 묶음 — 결과의 범위 · 불확실성 파악'],
    ['다운스케일링', '거친 해상도의 계산 결과를 세밀한 해상도로 내리는 계산'],
    ['파운데이션 모델', '대규모 자료로 미리 학습한 뒤 여러 과제에 맞춰 조정해 쓰는 범용 모델'],
    ['그래프 신경망', '점(측정소)과 선(관계)으로 된 자료에서 이웃의 정보를 모아 학습하는 신경망'],
    ['GNN', '그래프 신경망 — 점(측정소)과 선(관계)으로 된 자료에서 이웃의 정보를 모아 학습'],
    ['LSTM', '시간 순서 자료(유량 · 농도 시계열)의 앞선 흐름을 기억하며 학습하는 신경망'],
    ['BERT', '문장의 의미를 미리 학습한 초기 언어모델(2018년 공개)'],
    ['PINN', '물리 방정식을 학습 조건에 넣은 신경망 — 물리 법칙을 어기는 결과를 줄임'],
    ['어텐션', '여러 입력 가운데 중요한 것에 더 큰 가중치를 두어 모으는 계산'],
    ['트랜스포머', '어텐션으로 입력 전체의 관계를 계산하는 신경망 구조 — LLM 의 기본 구조'],
    ['메쉬', '지구 표면을 덮는 계산용 점 · 면의 그물'],
    ['RAG', '검색 결합 생성 — 관련 문서를 먼저 찾고 그 내용을 근거로 답하는 방식'],
    ['LLM', '대규모 언어모델 — 대량의 글로 학습해 문서를 읽고 쓰는 AI'],
    ['에이전트', '계획을 세우고 검색 · 계산 · 파일 작성 같은 도구를 호출해 여러 단계 업무를 수행하는 AI'],
    ['human-in-the-loop', '사람이 검토 · 승인 단계로 참여하는 운영 방식'],
    ['NSE', '내시 - 서트클리프 효율 — 유량 예측의 정확도 지표, 1 이 완벽'],
    ['R²', '결정계수 — 예측이 실제 변동을 설명하는 비율, 1 이 완벽'],
    ['표본오차', '일부만 측정해 생기는 추정값과 실제값의 차이'],
    ['표집분포', '표본을 여러 번 뽑았을 때 추정값이 퍼지는 분포'],
    ['99퍼센타일', '값을 크기순으로 놓았을 때 상위 1 % 의 경계값'],
    ['불확실성', '예측값이 실제와 다를 수 있는 범위'],
    ['물리모델', '물리 · 화학 법칙(방정식)으로 계산하는 모델 — 평가서의 대기 · 수질 · 소음 예측모델'],
  ].sort((a, b) => b[0].length - a[0].length);   // 긴 용어 먼저(그래프 신경망 > 신경망)

  const css = document.createElement('style');
  css.textContent = `
    abbr.wb-g{text-decoration:none;border-bottom:2px dotted rgba(21,101,192,.65);cursor:help}
    .wb-tip{position:fixed;z-index:200;max-width:360px;padding:10px 14px;border-radius:10px;background:rgba(18,22,28,.94);color:#eef3f7;
      font:500 14px/1.5 'Noto Sans KR',system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);pointer-events:none;opacity:0;transition:opacity .12s}
    .wb-tip b{display:block;margin-bottom:2px;color:#9fd6ff;font-weight:800}
    .wb-tip.on{opacity:1}
    @media print{abbr.wb-g{border-bottom:0}.wb-tip{display:none}}`;
  document.head.appendChild(css);

  const SKIP = 'script,style,svg,canvas,button,h2,.head,.foot,abbr,iframe,video,.wb-tip,.cm-map th,.avz';   // .avz — 10쪽 비교 확대판(2026-12-01)
  function mark(sec) {
    const used = new Set();
    const walk = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (!n.nodeValue.trim() || (n.parentElement && (n.parentElement.closest(SKIP) || /flex|grid/.test(getComputedStyle(n.parentElement).display)))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });   // flex · grid 상자의 맨 글은 감싸면 따로 떨어진 칸이 된다 — 건너뜀
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    for (const node of nodes) {
      let t = node.nodeValue, best = null;
      for (const [k, d] of G) {
        if (used.has(k)) continue;
        const i = t.indexOf(k); if (i < 0) continue;
        if (k === 'LLM' && /LLM\w/.test(t.slice(i, i + 4))) continue;
        if (!best || i < best.i) best = { i, k, d };
      }
      if (!best) continue;
      // 같은 뜻의 짝(그래프 신경망 · GNN)은 하나만
      used.add(best.k); if (best.k === 'GNN') used.add('그래프 신경망'); if (best.k === '그래프 신경망') used.add('GNN');
      const a = document.createElement('abbr'); a.className = 'wb-g'; a.dataset.def = best.d; a.dataset.k = best.k; a.textContent = best.k;
      const rest = node.splitText(best.i); rest.nodeValue = rest.nodeValue.slice(best.k.length);
      node.parentNode.insertBefore(a, rest);
      nodes.push(rest);   // 남은 글에서 다른 용어를 더 찾는다
    }
  }
  function boot() {
    document.querySelectorAll('section.slide:not([data-key="cover"]):not([data-key="thanks"]):not(.divider)').forEach(mark);   // 표지 · 맺음 · 갑지는 제외
    const tip = document.createElement('div'); tip.className = 'wb-tip'; document.body.appendChild(tip);
    document.addEventListener('mouseover', e => {
      const a = e.target.closest && e.target.closest('abbr.wb-g'); if (!a) { tip.classList.remove('on'); return; }
      tip.innerHTML = `<b>${a.dataset.k}</b>${a.dataset.def}`;
      const r = a.getBoundingClientRect(); tip.classList.add('on');
      const w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      tip.style.top = (r.top - h - 10 < 8 ? r.bottom + 10 : r.top - h - 10) + 'px';
    });
    document.addEventListener('deck:slidechange', () => tip.classList.remove('on'));
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
