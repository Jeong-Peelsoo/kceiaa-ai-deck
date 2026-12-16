/* AI 질문 — 지금 장과 조사 자료에 대해 묻고, 답을 흘려 받는다. 선도대학 강의 1교시 ai-tutor/tutor.js 를 옮겼다(2026-11-26).
   바꾼 것 — 덱 ID · 문구, 모델 목록을 패널을 열 때마다 · MODELS_EVERY 마다 다시 받는다(서버가 최신 모델로 갈아 끼운다).
   질문은 글로 치거나 말로 한다(마이크 → 서버 받아쓰기). 답은 글로 흐르고, '읽어 주기'를 켜면 문장마다 소리로도 읽는다.
   ⚠ 마이크는 단추를 눌렀을 때만 켠다. 읽어 주기는 기본 꺼짐이고, 켰을 때만 읽는다 — 말로 물어도 마찬가지다(읽기 비용, 2026-10-27 사용자 결정).
   ⚠ 덱 엔진은 건드리지 않는다. 엔진이 내보내는 두 이벤트와 window.DECK 만 쓴다.
       deck:slidechange { index }  — 장이 바뀌었다
       deck:film        { on }     — 영상이 열렸다 · 닫혔다
   ⚠ file:// 와 정지 반출(html.static)에서는 아무것도 만들지 않는다 — 오프라인 발표와 정지 반출은 지금과 똑같아야 한다.
   ⚠ 브라우저는 장의 키(data-key)와 질문만 보낸다. 장 내용은 서버가 제 사본(ai-server/slide-contexts.json)에서 꺼낸다.
   ⚠ 답은 textContent 로만 넣는다(innerHTML 금지).
   문서 기반 답변(RAG, 2026-12-14) — 아래 '문서' 단추로 창을 열어 켜고, 문서(PDF · TXT · MD)를 올린다. 켜 두면 질문에 rag:true 를 붙이고,
   서버가 질문과 가까운 문서 조각을 맥락에 붙인 뒤 'sources' 이벤트로 알려 준 근거 문서를 답 아래에 적는다. 문서는 서버 폴더(ai-server/rag-docs)에 남는다. */
(function(){
  'use strict';
  if (document.documentElement.classList.contains('static')) return;
  if (!/^https?:$/.test(location.protocol)) return;
  const D = window.DECK;
  if (!D || typeof D.index !== 'function') return;

  /* 덱 ID — 원본(8787)과 웨비나 판(8788)이 이 파일을 함께 쓰므로 고정하지 않는다. 서버의 api/health 가 준 deck_id 를 쓰고,
     받기 전에는 주소로 짐작한다(2026-12-07 — 고정값 때문에 웨비나 판 질문이 '모르는 덱이다'로 모두 거절됐다) */
  let deckId = /_웨비나/.test(decodeURIComponent(location.pathname)) || location.port === '8788' ? 'kceiaa-20261217-webinar' : 'kceiaa-20261217-eia-ai';
  const MAX_Q = 500, KEEP = 6;                  // 질문 길이 상한(서버와 같다) · 서버로 보내는 앞 대화 수
  const S = [...document.querySelectorAll('.slide')];
  const keyOf = k => (S[k] && S[k].dataset.key) || '';
  const pnoOf = k => (typeof D.pno === 'function' ? D.pno(k) : String(k + 1));   // 화면의 쪽 번호 — 덧장은 '10-1'(2026-11-27)
  const titleOf = k => {
    let h = S[k] && S[k].querySelector('h2, h1, blockquote p');
    if (h && h.querySelector('.sub')) { h = h.cloneNode(true); h.querySelectorAll('.sub').forEach(x => x.remove()); }   // 제목 안의 부제(.sub)는 뺀다
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : ((S[k] && S[k].dataset.title) || '');   // 제목 태그가 없는 장(통합 환경 두 장)은 data-title
  };

  /* ── 화면 ─────────────────────────────────────────────────────── */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const root = el('div'); root.id = 'ai-tutor-root';
  const btn = el('button', 'ai-btn', 'AI 질문'); btn.type = 'button'; btn.setAttribute('aria-label', '현재 슬라이드에 질문하기');
  const panel = el('div', 'ai-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'AI 질문');
  panel.tabIndex = -1;                         // 답 글 · 머리 같은 빈 곳을 눌러도 포커스가 패널에 남는다(키가 덱으로 새어 장이 넘어가지 않게)
  const head = el('div', 'ai-head'), title = el('div', 'ai-title'), tNo = el('b'), tName = el('span');
  title.append(tNo, tName);
  const xBtn = el('button', 'ai-x', '✕'); xBtn.type = 'button'; xBtn.setAttribute('aria-label', '닫기');
  head.append(title, xBtn);
  let log = el('div', 'ai-log');                // 지금 장의 대화 목록 — 장마다 따로 있고(threads) 패널에는 지금 장의 것을 끼운다
  const form = el('form', 'ai-form');
  const ta = el('textarea'); ta.maxLength = MAX_Q; ta.placeholder = '이 장이나 매체별 AI 연구에 대해 질문하세요 (Enter 전송 · Shift+Enter 줄바꿈)';
  const mic = el('button', 'ai-mic', '말하기'); mic.type = 'button'; mic.hidden = true; mic.setAttribute('aria-label', '말로 질문하기');
  const send = el('button', 'ai-send', '전송'); send.type = 'submit';
  const stop = el('button', 'ai-stop', '취소'); stop.type = 'button';
  form.append(ta, mic, send, stop);
  const foot = el('div', 'ai-foot');
  const pick = el('select', 'ai-model'); pick.setAttribute('aria-label', 'AI 모델'); pick.hidden = true;
  const readLab = el('label', 'ai-read'); readLab.hidden = true;
  const readBox = el('input'); readBox.type = 'checkbox';
  readLab.append(readBox, document.createTextNode(' 읽어 주기'));
  const enginePick = el('select', 'ai-engine'); enginePick.setAttribute('aria-label', '읽기 엔진'); enginePick.hidden = true;
  const voicePick = el('select', 'ai-voice'); voicePick.setAttribute('aria-label', '읽는 목소리'); voicePick.hidden = true;
  [['male', '남성 목소리'], ['female', '여성 목소리']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; voicePick.appendChild(o); });
  /* 읽기 속도 — '속도 1.0×' 단추 하나만 보이고, 누르면 7단계 선택 창이 열린다(2026-10-27 사용자 지시). 고르면 닫힌다.
     창 밖을 누르거나 Esc 를 눌러도 닫힌다. 고른 단계는 단추 글자와 창 안의 색으로 표시한다 */
  const RATES = ['1.0', '1.1', '1.2', '1.3', '1.5', '1.7', '2.0'];
  const ratePick = el('div', 'ai-rate'); ratePick.hidden = true;
  const rateBtn = el('button', 'ai-rate-btn'); rateBtn.type = 'button'; rateBtn.setAttribute('aria-haspopup', 'true'); rateBtn.setAttribute('aria-expanded', 'false');
  const rateMenu = el('div', 'ai-rate-menu'); rateMenu.setAttribute('role', 'group'); rateMenu.setAttribute('aria-label', '읽기 속도'); rateMenu.hidden = true;
  RATES.forEach(v => { const b = el('button', null, v + '×'); b.type = 'button'; b.dataset.r = v; rateMenu.appendChild(b); });
  ratePick.append(rateBtn, rateMenu);
  ratePick.value = '1.0';
  function setRate(v){
    ratePick.value = v;
    rateBtn.textContent = `속도 ${v}×`;
    rateMenu.querySelectorAll('button').forEach(b => { const on = b.dataset.r === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function rateOpen(on){ rateMenu.hidden = !on; rateBtn.setAttribute('aria-expanded', on); }
  setRate('1.0');
  /* 모델 목록 갱신 표시 — 서버가 두 회사의 모델 목록 API 에서 고른 최신 모델이다. 시각과 '다시 받기' 단추를 작게 둔다 */
  const modelInfo = el('span', 'ai-model-info'); modelInfo.hidden = true;
  const modelRe = el('button', 'ai-model-re', '↻'); modelRe.type = 'button'; modelRe.hidden = true; modelRe.title = '모델 목록 다시 받기'; modelRe.setAttribute('aria-label', '모델 목록 다시 받기');
  /* 문서 창 — 문서 기반 답변 켜기 · 문서 목록 · 올리기 · 다시 읽기. '문서' 단추로 여닫는다 */
  const docBtn = el('button', 'ai-docbtn', '문서'); docBtn.type = 'button'; docBtn.hidden = true; docBtn.setAttribute('aria-expanded', 'false');
  const docs = el('div', 'ai-docs'); docs.hidden = true;
  const ragLab = el('label', 'ai-rag'), ragBox = el('input'); ragBox.type = 'checkbox';
  ragLab.append(ragBox, document.createTextNode(' 문서 기반 답변'));
  const docState = el('span', 'ai-docstate');
  const docTop = el('div', 'ai-doctop'); docTop.append(ragLab, docState);
  const docList = el('ul', 'ai-doclist');
  const fileIn = el('input'); fileIn.type = 'file'; fileIn.multiple = true; fileIn.accept = '.pdf,.txt,.md'; fileIn.hidden = true;
  const upBtn = el('button', 'ai-docup', '파일 올리기'); upBtn.type = 'button';
  const reBtn = el('button', 'ai-docre', '폴더 다시 읽기'); reBtn.type = 'button';
  const docAct = el('div', 'ai-docact'); docAct.append(upBtn, reBtn, el('span', 'ai-dochint', 'PDF · TXT · MD — 질문과 가까운 부분만 찾아 답에 쓴다'), fileIn);
  docs.append(docTop, docList, docAct);
  foot.append(pick, modelRe, modelInfo, readLab, enginePick, voicePick, ratePick, docBtn, el('span', 'ai-warn', 'AI 답변은 틀릴 수 있다. 발표 자료 · 원문과 대조한다.'));
  /* 읽기 상태 — 음성을 만드는 중(점 네 개가 출렁인다) · 읽는 중(막대가 오르내린다) · 일시정지. 읽기가 없으면 숨는다.
     단추 — 일시정지 / 이어 듣기, 처음부터, 정지 */
  const mkVoiceBar = () => {
    const bar = el('div', 'ai-vbar'); bar.hidden = true; bar.setAttribute('aria-live', 'polite');
    const anim = el('span', 'ai-vanim'); for (let i = 0; i < 4; i++) anim.appendChild(el('i'));
    const txt = el('span', 'ai-vtxt');
    const mk = (cls, t, fn) => {
      const b = el('button', cls, t); b.type = 'button';
      b.addEventListener('click', e => { e.stopPropagation(); fn(); if (!open) { b.blur(); window.focus(); } });   // 패널이 닫혀 있으면 키를 덱에 돌려준다
      return b;
    };
    const pp = mk('ai-vpause', '일시정지', () => speech.paused() ? speech.resume() : speech.pause());
    const again = mk('ai-vagain', '처음부터', () => speech.restart());
    const halt = mk('ai-vstop', '정지', () => speech.stop());
    /* 문장 슬라이드바 — 끌면 그 문장부터 읽는다. 답이 흐르는 동안에는 끝이 늘어난다 */
    const seek = el('input', 'ai-vseek'); seek.type = 'range'; seek.min = '1'; seek.max = '1'; seek.step = '1'; seek.value = '1';
    seek.setAttribute('aria-label', '읽는 문장');
    const pos = el('span', 'ai-vpos');
    seek.addEventListener('input', () => { pos.textContent = `${seek.value} / ${seek.max} 문장`; });
    seek.addEventListener('change', e => { e.stopPropagation(); speech.seek(Number(seek.value) - 1); if (!open) { seek.blur(); window.focus(); } });
    bar.append(anim, txt, seek, pos, pp, again, halt); return { bar, txt, pp, seek, pos };
  };
  const vbar = mkVoiceBar(), vbarBig = mkVoiceBar(), vbarMini = mkVoiceBar();
  /* 미니 상태 줄 — 패널을 닫아도 읽기는 계속된다. 그동안 창 오른쪽 아래(AI 질문 단추 위)에 읽기 상태와 단추를 띄운다 */
  vbarMini.bar.classList.add('ai-vmini');
  function voiceState(st){
    [vbar, vbarBig, vbarMini].forEach(v => {
      v.bar.hidden = st === 'idle';
      v.bar.dataset.st = st;
      v.txt.textContent = st === 'gen' ? '음성 만드는 중' : st === 'play' ? '읽는 중' : st === 'pause' ? '일시정지됨' : '';
      v.pp.textContent = st === 'pause' ? '이어 듣기' : '일시정지';
    });
  }
  function voicePos(k, n){                       // 지금 읽는 문장(0부터) · 모두 몇 문장
    [vbar, vbarBig, vbarMini].forEach(v => {
      v.seek.max = String(Math.max(1, n)); v.seek.value = String(Math.min(n, k + 1) || 1);
      v.pos.textContent = n ? `${Math.min(n, k + 1)} / ${n} 문장` : '';
    });
  }
  panel.append(head, log, vbar.bar, docs, form, foot);
  /* 크게 보기 — 답 하나를 화면 전체에 큰 글자로 띄운다(웨비나 화면 공유에서도 읽히게). 흐르는 중이면 큰 창도 따라 채운다 */
  const big = el('div', 'ai-big'); big.setAttribute('role', 'dialog'); big.setAttribute('aria-label', 'AI 답변 크게 보기'); big.hidden = true;
  big.tabIndex = -1;
  const bigBox = el('div', 'ai-big-box'), bigHead = el('div', 'ai-big-head'), bigLabel = el('b'), bigQ = el('div', 'ai-big-q');
  const bigX = el('button', 'ai-big-x', '✕ 닫기 (Esc)'); bigX.type = 'button';
  bigHead.append(bigLabel, vbarBig.bar, bigX);
  const bigA = el('div', 'ai-big-a');
  bigBox.append(bigHead, bigQ, bigA);
  big.appendChild(bigBox);
  root.append(panel, vbarMini.bar, btn, big);
  document.body.appendChild(root);

  /* ── 상태 ─────────────────────────────────────────────────────── */
  let open = false, at = -1, history = [], ctl = null, conv = '', models = null, bigOf = null;
  /* 장마다 대화 하나 — 질문 · 답 목록(DOM)과 앞 대화(history). 다른 장에 다녀와도 이어서 묻는다. 이 페이지 메모리에만 있다(새로고침하면 사라진다) */
  const threads = new Map(); let thread = null;
  function showBig(q, a){
    bigOf = a;
    bigLabel.textContent = `${pnoOf(at)}장 · ${titleOf(at)}`;
    bigQ.textContent = q; bigA.replaceChildren(...[...a.childNodes].map(n => n.cloneNode(true)));   // 강조 중인 문장도 그대로
    big.hidden = false; bigA.scrollTop = 0; bigX.focus();
  }
  function hideBig(){
    if (big.hidden) return false;
    big.hidden = true; bigOf = null;
    if (open) ta.focus();
    return true;
  }
  const newConv = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

  /* 서버 상태 — 모델 목록(서버가 허용한 것만, 첫째가 기본)과 음성 가능 여부. 고른 모델 · 읽어 주기는 이 브라우저에 기억한다(없어도 기본으로 돈다) */
  const PICK_KEY = 'kceiaa-ai-model', READ_KEY = 'kceiaa-ai-read', VOICE_KEY = 'kceiaa-ai-voice', ENGINE_KEY = 'kceiaa-ai-engine', RATE_KEY = 'kceiaa-ai-rate', RAG_KEY = 'kceiaa-ai-rag';
  const remember = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 기억만 못 한다 */ } };
  const recall = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  /* 모델 목록 — 서버가 최신 모델로 갈아 끼우므로 한 번만 받지 않는다. 패널을 열 때마다, 그리고 MODELS_EVERY 마다 다시 받는다
     (같은 컴퓨터의 서버라 싸다). force 는 '↻' 단추 — 서버에 두 회사 목록을 다시 조회하게 한다(서버가 1분에 한 번으로 묶는다).
     고른 모델이 새 목록에 없으면 기본 모델(목록 맨 위)로 돌아간다. 음성 설정은 처음 받을 때만 채운다. */
  const MODELS_EVERY = 10 * 60 * 1000;
  let healthP = null, healthAt = 0, voiceReady = false;
  const hhmm = iso => { const d = new Date(iso); return isNaN(d) ? '' : String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function fillModels(list, def){
    const was = pick.value || recall(PICK_KEY), same = [...pick.options].map(o => o.value).join('\n') === list.join('\n');   // 화면의 칸과 견준다
    models = list;
    if (!same) pick.replaceChildren(...models.map(m => { const o = el('option', null, m); o.value = m; return o; }));
    const want = models.includes(was) ? was : (models.includes(def) ? def : models[0] || '');
    if (want) pick.value = want;
    if (was && want !== was) { remember(PICK_KEY, ''); return was; }   // 고른 모델이 목록에서 사라졌다 — 기본 모델로
    return '';
  }
  async function loadModels(force){
    if (healthP) return healthP;
    if (!force && models && Date.now() - healthAt < 5000) return;      // 방금 받았다
    let h;
    healthP = fetch('api/health' + (force ? '?refresh=1' : ''), { cache: 'no-store' }).then(r => r.json());
    try { h = await healthP; if (!Array.isArray(h.models)) throw new Error('목록 없음'); }
    catch (e) { if (!models) models = null; return; }        // 서버가 없으면 다음에 다시 묻는다(받아 둔 목록은 그대로 쓴다)
    finally { healthP = null; }
    healthAt = Date.now();
    if (typeof h.deck_id === 'string' && h.deck_id) deckId = h.deck_id;
    const gone = fillModels(h.models, h.default_model);
    if (gone && open) note(`모델 목록이 바뀌어 ${gone} 대신 ${pick.value} 로 답한다.`);
    pick.hidden = models.length < 2;
    docBtn.hidden = !h.rag;
    if (h.rag) { ragOn(recall(RAG_KEY) === '1' && h.rag.chunks > 0); docCount(h.rag.docs); }
    const src = String(h.models_source || '');
    modelRe.hidden = !h.models_auto;
    const failed = h.models_auto && /fallback/.test(src);          // 자동 갱신인데 두 회사 모두 한 번도 못 받았다
    modelInfo.hidden = !h.models_auto;
    modelInfo.textContent = failed ? '모델 목록 조회 실패 — 기본 목록' : h.models_at ? `최신 모델 ${hhmm(h.models_at)} 갱신` : '';
    modelInfo.title = h.models_auto ? `두 회사의 모델 목록에서 고른 최신 모델이다(${h.models_refresh_min}분마다 갱신).` : '고정 목록이다.';
    if (voiceReady) return;
    voiceReady = true;
    if (window.speechSynthesis) speechSynthesis.getVoices();   // 크롬은 처음 부를 때 빈 목록일 수 있다 — 미리 데운다
    mic.hidden = !(h.voice && h.voice.stt && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    /* 읽기 엔진 — 서버가 허용한 것(Gemini · OpenAI, 유료) + 브라우저 내장 음성(무료, 이 컴퓨터에 깔린 한국어 음성) */
    const LABEL = { gemini: 'Gemini 음성', openai: 'OpenAI 음성', browser: '브라우저 음성(무료)' };
    const engines = [...((h.voice && h.voice.tts_engines) || []), ...(window.speechSynthesis ? ['browser'] : [])];
    enginePick.replaceChildren(...engines.map(v => { const o = el('option', null, LABEL[v] || v); o.value = v; return o; }));
    if (engines.includes(recall(ENGINE_KEY))) enginePick.value = recall(ENGINE_KEY);
    readLab.hidden = !engines.length;
    readBox.checked = !readLab.hidden && recall(READ_KEY) === '1';
    enginePick.hidden = voicePick.hidden = ratePick.hidden = readLab.hidden;
    if (RATES.includes(recall(RATE_KEY))) setRate(recall(RATE_KEY));
    if (recall(VOICE_KEY) === 'female') voicePick.value = 'female';
  }
  voicePick.addEventListener('change', () => { remember(VOICE_KEY, voicePick.value); speech.stop(); });
  enginePick.addEventListener('change', () => { remember(ENGINE_KEY, enginePick.value); speech.stop(); });
  rateBtn.addEventListener('click', e => { e.stopPropagation(); rateOpen(rateMenu.hidden); });
  rateMenu.addEventListener('click', e => {        // 읽는 중에도 바로 바뀐다(서버 음성) · 다음 문장부터(브라우저 음성)
    const b = e.target.closest('button[data-r]');
    if (!b) return;
    e.stopPropagation(); setRate(b.dataset.r); remember(RATE_KEY, b.dataset.r); speech.rate(Number(b.dataset.r));
    rateOpen(false); rateBtn.focus();
  });
  document.addEventListener('click', e => { if (!rateMenu.hidden && !ratePick.contains(e.target)) rateOpen(false); });   // 창 밖을 누르면 닫는다
  pick.addEventListener('change', () => remember(PICK_KEY, pick.value));
  modelRe.addEventListener('click', async e => { e.stopPropagation(); modelRe.disabled = true; try { await loadModels(true); } finally { modelRe.disabled = false; } });
  setInterval(() => { if (!document.hidden) loadModels(); }, MODELS_EVERY);
  readBox.addEventListener('change', () => { remember(READ_KEY, readBox.checked ? '1' : '0'); if (!readBox.checked) speech.stop(); });

  /* ── 문서 기반 답변(RAG) ─────────────────────────────────────── */
  let docTimer = 0, docBusy = false;
  function ragOn(on){ ragBox.checked = on; root.classList.toggle('rag', on); }
  function docCount(n){ docBtn.textContent = n ? `문서 ${n}` : '문서'; }
  function docPane(on){
    docs.hidden = !on; docBtn.setAttribute('aria-expanded', on); docBtn.classList.toggle('on', on);
    if (on) loadDocs(); else clearTimeout(docTimer);
  }
  function drawDocs(st){
    docCount(st.docs.length);
    const busy = st.state === 'indexing';
    docState.textContent = busy ? '문서 읽는 중…' : !st.docs.length ? '문서 없음 — 파일을 올린다'
      : `문서 ${st.docs.length} · 조각 ${st.chunks} · ${st.embed && !st.embed_error ? '의미 + 낱말 검색' : '낱말 검색'}${st.pdf ? '' : ' · PDF 못 읽음(npm install)'}`;
    docState.title = st.embed_error ? `임베딩 오류 — ${st.embed_error}` : st.embed ? `임베딩 ${st.embed}` : '';
    docList.replaceChildren(...st.docs.map(d => {
      const li = el('li', d.error ? 'err' : null);
      li.append(el('b', null, d.ref), el('span', 'ai-docname', d.name),
        el('span', 'ai-docmeta', d.error ? d.error : `${d.pages ? d.pages + '쪽 · ' : ''}조각 ${d.chunks}${d.source === 'upload' ? ' · 올린 문서' : ' · 폴더'}`));
      if (d.source === 'upload') {
        const x = el('button', 'ai-docx', '빼기'); x.type = 'button'; x.title = '이 문서를 목록에서 빼고 서버의 사본을 지운다';
        x.addEventListener('click', async e => {
          e.stopPropagation();
          if (!confirm(`${d.name} — 목록에서 빼고 서버의 사본을 지운다`)) return;
          await docCall('api/rag/remove', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: d.id }) });
        });
        li.appendChild(x);
      }
      return li;
    }));
    ragBox.disabled = !st.chunks;
    if (!st.chunks) ragOn(false);
    clearTimeout(docTimer);
    if (busy && !docs.hidden) docTimer = setTimeout(loadDocs, 1500);   // 읽는 동안 상태를 다시 받는다
  }
  async function docCall(url, opt){
    try {
      const r = await fetch(url, { cache: 'no-store', ...opt }), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `서버 응답 ${r.status}`);
      drawDocs(j.status || j); return j;
    } catch (e) { docState.textContent = `문서 오류 — ${e.message}`; return null; }
  }
  const loadDocs = () => docCall('api/rag');
  async function upload(list){
    if (docBusy || !list.length) return;
    docBusy = true; upBtn.disabled = reBtn.disabled = true;
    let ok = 0;
    for (const f of list) {
      docState.textContent = `올리는 중 — ${f.name}`;
      const j = await docCall('api/rag/upload', { method: 'POST', body: f,
        headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-File-Name': encodeURIComponent(f.name) } });
      if (j && j.doc) { ok++; if (j.doc.error) docState.textContent = `${f.name} — ${j.doc.error}`; else if (j.doc.duplicate) docState.textContent = `${f.name} — 이미 올린 문서다(${j.doc.ref})`; }
    }
    docBusy = false; upBtn.disabled = reBtn.disabled = false;
    if (ok && !ragBox.disabled) { ragOn(true); remember(RAG_KEY, '1'); }   // 올렸으면 바로 문서로 답한다
  }
  docBtn.addEventListener('click', e => { e.stopPropagation(); docPane(docs.hidden); });
  ragBox.addEventListener('change', () => { ragOn(ragBox.checked); remember(RAG_KEY, ragBox.checked ? '1' : '0'); });
  upBtn.addEventListener('click', e => { e.stopPropagation(); fileIn.click(); });
  fileIn.addEventListener('change', () => { const l = [...fileIn.files]; fileIn.value = ''; upload(l); });
  reBtn.addEventListener('click', async e => {
    e.stopPropagation(); reBtn.disabled = true; docState.textContent = '문서 읽는 중…';
    try { await docCall('api/rag/reload', { method: 'POST' }); } finally { reBtn.disabled = false; }
  });
  /* 패널 위로 파일을 끌어 놓아도 올린다 */
  panel.addEventListener('dragover', e => { if (!docBtn.hidden && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); panel.classList.add('drop'); } });
  panel.addEventListener('dragleave', e => { if (e.target === panel) panel.classList.remove('drop'); });
  panel.addEventListener('drop', e => {
    if (docBtn.hidden || !e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault(); panel.classList.remove('drop'); docPane(true); upload([...e.dataTransfer.files]);
  });

  /* ── 읽어 주기 — 흘러 들어오는 답을 문장으로 끊어 조각(piece)으로 쌓고, 차례로 읽는다.
     서버 엔진(Gemini · OpenAI)은 읽을 자리부터 앞으로 PREFETCH 조각만 /api/tts 를 불러 둔다(첫 소리를 앞당기되, 긴 답에서 요청이
     한꺼번에 몰려 정지 전에 과금되지 않게). 브라우저 엔진은 speechSynthesis 로 읽는다.
     문장 끝은 '한글 · 글자 뒤의 . ? ! + 빈칸'과 줄바꿈이다 — '2026. 12. 29.' 같은 날짜는 끊지 않는다. 너무 짧은 조각은 다음 문장에 붙인다.
     받은 음성은 '엔진 | 목소리 | 문장' 을 열쇠로 이 페이지의 메모리(cache)에 둔다 — 처음부터 · 문장 이동 · 지나간 답 · 다른 장의 답을
     다시 들어도 같은 문장은 다시 만들지 않는다(읽기 비용 없음). 디스크에는 저장하지 않는다 — 새로고침하면 사라진다.
     메모리는 CACHE_MAX 를 넘으면 오래된 것부터 버린다. 정지(stop)는 읽던 자리만 버린다(받은 음성은 남긴다). */
  const speech = (() => {
    let buf = '', base = 0, waiting = false;     // waiting — 답이 아직 흐르는 중(조각이 더 온다). base — buf 첫 글자의 원문 위치
    let pieces = [], cur = 0, paused = false, vctl = null, loop = null, audio = null, owner = null, onSay = null;
    let wakeFn = null, jumpFn = null, gen = 0;   // gen — 정지할 때마다 올린다. 옛 run 은 제 세대가 아니면 아무것도 건드리지 않는다
    const PREFETCH = 3;
    const cache = new Map(), CACHE_MAX = 80 * 1024 * 1024; let cacheBytes = 0;   // 열쇠 → 음성(Blob). Map 은 넣은 차례를 지켜 맨 앞이 가장 오래됐다
    const audioKey = pc => `${pc.eng}|${pc.voice}|${pc.t}`;
    function keep(k, blob){
      if (cache.has(k)) return;
      cache.set(k, blob); cacheBytes += blob.size;
      for (const [old, b] of cache) { if (cacheBytes <= CACHE_MAX) break; cache.delete(old); cacheBytes -= b.size; }
    }
    const rateNow = () => Number(ratePick.value) || 1;
    const clean = t => t.replace(/[*#`]/g, '').replace(/\s+/g, ' ').trim();
    const say = r => { if (onSay) onSay(r); };
    const nudge = () => new Promise(ok => { wakeFn = ok; });
    const wake = () => { if (wakeFn) { const f = wakeFn; wakeFn = null; f(); } };
    /* 브라우저 음성 — 한국어 음성 중 성별에 맞는 것을 이름으로 고른다.
       ⚠ 회사 PC 크롬에는 한국어 여성 음성(Microsoft Heami · Google 한국의)만 있었다(2026-10-27). 남성 음성이 없으면 같은 음성을 낮은 음높이로 읽는다(흉내다). */
    function koVoice(gender){
      const vs = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang));
      const male = /InJoon|Hyunsu|male|남/i, female = /Heami|SunHi|Yuna|female|여|Google/i;
      const want = vs.find(v => (gender === 'male' ? male : female).test(v.name) && !(gender === 'male' && female.test(v.name)));
      return { v: want || vs.find(v => /Google/.test(v.name)) || vs[0] || null, exact: !!want };
    }
    /* 서버 조각의 음성 요청 — 읽을 자리(cur)부터 PREFETCH 개까지만 띄운다. 한 번 받은 음성은 처음부터에서 다시 쓴다 */
    function prefetch(){
      const sig = vctl && vctl.signal;
      if (!sig) return;
      for (let k = cur; k < Math.min(pieces.length, cur + PREFETCH); k++) {
        const pc = pieces[k];
        if (pc.eng === 'browser' || pc.p) continue;
        const ck = audioKey(pc), hit = cache.get(ck);
        if (hit) { cache.delete(ck); cache.set(ck, hit); pc.blob = hit; pc.p = Promise.resolve(hit); continue; }   // 다시 쓴 것은 맨 뒤로(덜 버려지게)
        pc.p = fetch('api/tts', { method: 'POST', signal: sig, headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: pc.t, voice: pc.voice, engine: pc.eng }) })
          .then(res => res.ok ? res.blob() : Promise.reject(new Error('읽기 ' + res.status)))
          .then(b => { pc.blob = b; keep(ck, b); return b; });
        pc.p.catch(() => {});                            // 기다리기 전에 실패해도 경고가 남지 않게(재생할 때 다시 본다)
      }
    }
    function push(t, r){
      t = clean(t);
      if (!t) return;
      if (!vctl) vctl = new AbortController();
      for (let i = 0; i < t.length; i += 380)            // 서버 상한(400자) 아래로 자른다
        pieces.push({ t: t.slice(i, i + 380), r, eng: enginePick.value, voice: voicePick.value, p: null, blob: null });
      voicePos(cur, pieces.length);
      prefetch();
      if (!loop) loop = run(vctl.signal, gen); else wake();
    }
    /* 한 조각 재생 — 끝나면 'end', 처음부터 · 정지로 끊기면 'jump' */
    function playPiece(pc, sig){
      return new Promise(async ok => {
        jumpFn = () => ok('jump');                     // 처음부터 · 정지가 부른다
        if (sig.aborted) return ok('jump');
        if (pc.eng === 'browser') {
          const { v, exact } = koVoice(voicePick.value);
          const u = new SpeechSynthesisUtterance(pc.t);
          u.lang = 'ko-KR'; if (v) u.voice = v; u.rate = rateNow();
          if (voicePick.value === 'male' && !exact) u.pitch = 0.6;          // 남성 음성이 없을 때의 흉내
          u.onend = () => ok('end'); u.onerror = () => ok('jump');
          speechSynthesis.speak(u);
          if (paused) speechSynthesis.pause();
          return;
        }
        let blob;
        try { blob = await pc.p; } catch (e) { console.warn('읽기 조각을 받지 못했다 —', e.message); return ok('end'); }
        if (sig.aborted) return ok('jump');
        const url = URL.createObjectURL(blob), fin = how => { URL.revokeObjectURL(url); ok(how); };   // 재생이 끝나면 주소만 돌려준다(음성은 cache 에 남는다)
        jumpFn = () => fin('jump');
        audio = new Audio(url);
        audio.playbackRate = rateNow();               // 소리 높낮이는 그대로(브라우저 기본 preservesPitch)
        audio.onended = () => fin('end'); audio.onerror = () => fin('end');
        if (!paused) audio.play().catch(() => fin('end'));
      });
    }
    async function run(sig, my){
      const live = () => my === gen && !sig.aborted;     // 정지된 뒤의 옛 run 은 새 run 의 값을 건드리지 않는다
      try {
        while (live()) {
          if (cur >= pieces.length) {                    // 다 읽었다 — 답이 아직 흐르면 다음 조각을 기다린다
            if (!waiting) break;
            voiceState('gen'); await nudge(); continue;
          }
          if (paused) { voiceState('pause'); await nudge(); continue; }
          const pc = pieces[cur], at0 = cur;
          prefetch();
          if (pc.p && !pc.blob) { voiceState('gen'); await pc.p.catch(() => {}); }
          if (!live()) break;
          if (at0 !== cur) continue;                     // 기다리는 사이에 처음부터를 눌렀다
          if (!paused) voiceState('play');
          say(pc.r); voicePos(cur, pieces.length);
          const how = await playPiece(pc, sig);
          if (!live()) break;
          audio = null; jumpFn = null;
          if (how === 'end' && at0 === cur) cur++;
        }
      } catch (e) { if (live()) console.warn('읽어 주기를 멈췄다 —', e.message); }
      if (my !== gen) return;
      loop = null;
      if (!sig.aborted) { voiceState('idle'); say(null); }
    }
    function stop(){
      gen++;
      if (vctl) vctl.abort();
      if (jumpFn) jumpFn();
      if (audio) audio.pause();
      if (window.speechSynthesis) { speechSynthesis.resume(); speechSynthesis.cancel(); }   // 크롬은 paused 가 cancel 뒤에도 남을 수 있다
      pieces = []; cur = 0; paused = false; waiting = false; buf = ''; base = 0;
      vctl = null; loop = null; audio = null; jumpFn = null; wake();
      voiceState('idle'); say(null); onSay = null; owner = null;
    }
    return {
      feed(t){                                   // 답의 새 조각
        if (!waiting) { waiting = true; voiceState('gen'); }
        buf += t;
        const re = /([^\s\d][.?!])\s+|\n+/g; let m, last = 0;
        while ((m = re.exec(buf))) {
          const end = m.index + (m[1] ? m[1].length : 0);
          if (end - last >= 12) { push(buf.slice(last, end), [base + last, base + end]); last = re.lastIndex; }
        }
        base += last; buf = buf.slice(last);
      },
      flush(){                                   // 답이 끝났다(또는 끊겼다) — 남은 글을 읽는다
        waiting = false; push(buf, [base, base + buf.length]); base += buf.length; buf = '';
        if (!loop && cur >= pieces.length) { voiceState('idle'); say(null); } else wake();
      },
      pause(){                                   // 일시정지 — 조각과 받은 음성은 그대로 둔다
        if (!loop && !waiting) return;             // 읽고 있지도, 읽을 답이 흐르고 있지도 않다
        paused = true;
        if (audio) audio.pause();
        if (window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.pause();
        voiceState('pause');
      },
      resume(){                                  // 이어 듣기 — 멈춘 자리에서
        if (!paused) return;
        paused = false;
        if (audio) { audio.play().catch(() => {}); voiceState('play'); }
        else if (window.speechSynthesis && speechSynthesis.paused) { speechSynthesis.resume(); voiceState('play'); }
        else { voiceState(pieces[cur] && pieces[cur].blob ? 'play' : 'gen'); wake(); }   // 음성을 받는 중이었다
      },
      seek(k){                                   // k 번째 문장(0부터)으로 옮겨 읽는다 — 받은 음성은 다시 쓴다
        if (!pieces.length) return false;
        paused = false; cur = Math.max(0, Math.min(pieces.length - 1, k));
        if (audio) audio.pause();
        if (window.speechSynthesis) { speechSynthesis.resume(); speechSynthesis.cancel(); }
        if (jumpFn) jumpFn();
        voicePos(cur, pieces.length); prefetch();
        if (!loop && vctl) loop = run(vctl.signal, gen); else wake();
        return true;
      },
      restart(){ return this.seek(0); },         // 처음부터
      at(i){ return pieces.findIndex(pc => pc.r && i >= pc.r[0] && i < pc.r[1]); },   // 원문 위치 i 를 담은 문장
      rate(x){ if (audio) audio.playbackRate = x; },
      stop,
      bind(fn, a){ onSay = fn; owner = a; },     // 이제부터 읽는 문장을 알릴 곳(답 하나)
      owner: () => owner,
      paused: () => paused,
    };
  })();

  /* ── 말로 질문하기 — 단추를 누르면 녹음, 다시 누르면 끝내고 받아쓴다(30초에서 저절로 끝난다). 받아쓴 글을 질문으로 보낸다 ── */
  let rec = null, recTimer = 0, recStarting = false;
  async function startRec(){
    if (rec || ctl || recStarting) return;
    recStarting = true;                          // 권한 창이 떠 있는 동안 두 번 눌러도 녹음기가 하나만 생기게
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { note('마이크를 쓸 수 없다 — 글로 질문한다(' + (e.name || e.message) + ')'); return; }
    finally { recStarting = false; }
    if (!open) { stream.getTracks().forEach(t => t.stop()); return; }   // 권한을 기다리는 사이에 패널을 닫았다
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported(t)) || '';
    const chunks = [];
    rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const kind = (rec.mimeType || type || 'audio/webm').split(';')[0];
      rec = null; clearTimeout(recTimer);
      root.classList.remove('rec'); mic.textContent = '받아쓰는 중…'; mic.disabled = true;
      try {
        const r = await fetch('api/stt', { method: 'POST', headers: { 'Content-Type': kind }, body: new Blob(chunks, { type: kind }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || ('서버 응답 ' + r.status));
        if (!j.text) throw new Error('알아들은 말이 없다');
        if (open) { ta.value = j.text; ask(); }
      } catch (e) { note('받아쓰기 실패 — ' + e.message); }
      finally { mic.textContent = '말하기'; mic.disabled = false; }
    };
    speech.stop();
    rec.start();
    root.classList.add('rec'); mic.textContent = '끝내기';
    recTimer = setTimeout(stopRec, 30000);
  }
  function stopRec(){ if (rec && rec.state !== 'inactive') rec.stop(); }
  function dropRec(){                            // 패널을 닫거나 장이 바뀌면 녹음을 버린다(받아쓰지 않는다)
    if (!rec) return;
    rec.ondataavailable = null;
    rec.onstop = () => { rec.stream.getTracks().forEach(t => t.stop()); rec = null; root.classList.remove('rec'); mic.textContent = '말하기'; };
    clearTimeout(recTimer); if (rec.state !== 'inactive') rec.stop();
  }
  function note(t){ log.appendChild(el('div', 'ai-msg ai-hint', t)); bottom(); }
  /* 눌린 자리의 글자 위치 — 답 상자 안의 글(강조 <mark> 로 나뉘어 있어도)을 처음부터 센다 */
  function offsetIn(box, x, y){
    const c = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
    if (!c || !box.contains(c.startContainer)) return -1;
    let n = 0; const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { if (w.currentNode === c.startContainer) return n + c.startOffset; n += w.currentNode.nodeValue.length; }
    return -1;
  }

  function label(){
    tNo.textContent = `${pnoOf(at)}장 · AI 질문`;
    tName.textContent = titleOf(at);
  }
  function useThread(k){                        // k 장의 대화를 패널에 끼운다 — 처음이면 새로 연다
    let th = threads.get(k);
    if (!th) {
      th = { log: el('div', 'ai-log'), history: [], conv: newConv() };
      th.log.setAttribute('aria-live', 'polite');
      th.log.appendChild(el('div', 'ai-msg ai-hint', '이 장의 내용, 매체별 AI 연구의 흐름 · 문헌, 관련 개념 · 실무에 대해 물어보세요. 발표 자료를 근거로 하고 일반 지식을 보태 답한다(출처를 구분해 밝힌다).'));
      threads.set(k, th);
    }
    if (th.log !== log) { log.replaceWith(th.log); log = th.log; }
    thread = th; history = th.history; conv = th.conv;
  }
  function show(){
    if (open) return;
    open = true; root.classList.add('open');
    if (at !== D.index()) { at = D.index(); abort(); useThread(keyOf(at)); }
    label(); bottom();                           // 돌아온 장이면 마지막 대화가 보이게
    ta.focus();
    loadModels();
  }
  /* 닫기 — 패널만 걷는다. 흐르던 답과 읽기는 계속된다(오른쪽 아래 미니 상태 줄로 일시정지 · 정지).
     cut 이면 답 · 읽기를 모두 끊는다 — 장 이동 · 영상 */
  function hide(cut){
    if (cut === true) { abort(); speech.stop(); }
    if (!open) return;
    dropRec(); hideBig(); rateOpen(false);
    open = false; root.classList.remove('open');
    if (root.contains(document.activeElement)) document.activeElement.blur();
    window.focus();                             // 다음 키 입력이 덱에 닿게
  }
  function abort(){
    if (ctl) { ctl.abort(); ctl = null; }
    root.classList.remove('busy');
  }
  function bottom(){ log.scrollTop = log.scrollHeight; }

  /* ── 질문 · 답 ────────────────────────────────────────────────── */
  async function ask(){
    const q = ta.value.trim();
    if (!q || ctl) return;
    speech.stop();
    const say = readBox.checked;                      // 읽어 주기를 켰을 때만 읽는다(말로 물었어도)
    const th = thread, lg = log;                 // 보낸 순간의 장의 대화 — 그사이 장이 바뀌어도 답은 제 장에 쌓인다
    const key = keyOf(at);                      // 보낸 순간의 장을 고정한다
    ta.value = '';
    lg.appendChild(el('div', 'ai-msg ai-q', q));
    const a = el('div', 'ai-msg ai-a', '…'); lg.appendChild(a);
    const tools = el('div', 'ai-tools'), bigBtn = el('button', 'ai-bigbtn', '크게 보기'); bigBtn.type = 'button';
    bigBtn.addEventListener('click', e => { e.stopPropagation(); showBig(q, a); });
    /* 듣기 — 이 답을 소리로 듣는다(읽어 주기를 꺼 둔 답 · 지나간 답도). 지금 읽던 답이면 받은 음성으로 처음부터 */
    const listen = el('button', 'ai-listen', '듣기'); listen.type = 'button'; listen.hidden = true;
    listen.addEventListener('click', e => {
      e.stopPropagation();
      if (speech.owner() === a && speech.restart()) return;
      speech.stop(); bindSay(); speech.feed(text); speech.flush();
    });
    tools.append(listen, bigBtn); lg.appendChild(tools); bottom();
    /* 답 글의 문장을 누르면 그 문장부터 읽는다 — 지금 읽고 있는 답(읽어 주기 · 듣기로 시작한 답)일 때만이다.
       다른 답의 글을 누르는 것만으로는 음성을 만들지 않는다(2026-12-14 사용자 지시 — 음성은 '읽어 주기'를 켰거나 '듣기'를 눌렀을 때만).
       글을 끌어 고르는 중이면(선택이 있으면) 건드리지 않는다 */
    a.addEventListener('click', e => {
      if (readLab.hidden || !text || String(getSelection()) || speech.owner() !== a) return;
      const i = offsetIn(a, e.clientX, e.clientY);
      if (i < 0) return;
      const k = speech.at(i);
      if (k >= 0) speech.seek(k);
    });
    const mine = ctl = new AbortController();
    const useRag = ragBox.checked && !docBtn.hidden;        // 보낸 순간의 설정
    root.classList.add('busy');
    let text = '', failed = '', hi = null;
    /* 답 그리기 — 읽는 문장(hi)이 있으면 그 부분만 <mark> 로 감싼다. 글은 늘 textContent 로만 넣는다 */
    const draw = (box, r) => {
      if (!r || r[0] >= text.length) { box.textContent = text; return null; }
      const m = el('mark', 'ai-say', text.slice(r[0], r[1]));
      box.replaceChildren(document.createTextNode(text.slice(0, r[0])), m, document.createTextNode(text.slice(r[1])));
      return m;
    };
    const paint = () => { draw(a, hi); if (bigOf === a) draw(bigA, hi); };
    const bindSay = () => speech.bind(r => {
      hi = r; const m = draw(a, hi), mb = bigOf === a ? draw(bigA, hi) : null;
      if (m && !ctl) m.scrollIntoView({ block: 'nearest' });       // 답이 다 온 뒤에는 읽는 문장을 따라 굴린다
      if (mb) mb.scrollIntoView({ block: 'nearest' });
    }, a);
    if (say) bindSay();
    try {
      const post = () => fetch('api/qa', {
        method: 'POST', signal: mine.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deck_id: deckId, slide_key: key, question: q, conversation_id: th.conv, history: th.history.slice(-KEEP),
          ...(pick.value ? { model: pick.value } : {}), ...(useRag ? { rag: true } : {}) }),   // 목록을 아직 못 받았으면 서버 기본 모델
      });
      let r = await post();
      if (!r.ok || !r.body) {
        let msg = `서버 응답 ${r.status}`, again = false;
        try { const j = await r.json(); if (j && j.error) msg = j.error;
          /* 서버가 모델 목록을 갈아 끼워 고른 모델이 사라졌다 — 새 목록으로 칸을 채우고 기본 모델로 한 번 다시 묻는다 */
          if (j && j.code === 'model_gone' && Array.isArray(j.models) && j.models.length) {
            const gone = pick.value; fillModels(j.models, j.default_model); remember(PICK_KEY, '');
            lg.insertBefore(el('div', 'ai-msg ai-hint', `모델 목록이 바뀌어 ${gone} 대신 ${pick.value} 로 답한다.`), a); again = true;
          }
        } catch (e) { /* 본문이 JSON 이 아니면 상태 번호만 */ }
        if (again) r = await post();
        if (!r.ok || !r.body) throw new Error(again ? `서버 응답 ${r.status}` : msg);
      }
      const rd = r.body.getReader(), dec = new TextDecoder();
      let buf = '';
      const take = block => {
        let ev = 'message', data = '';
        block.split('\n').forEach(ln => {
          if (ln.startsWith('event:')) ev = ln.slice(6).trim();
          else if (ln.startsWith('data:')) data += (data ? '\n' : '') + ln.slice(5).trim();
        });
        let d = {}; try { d = data ? JSON.parse(data) : {}; } catch (e) { return; }
        if (ev === 'delta' && typeof d.text === 'string') {
          text += d.text; paint(); bottom();
          if (say && speech.owner() === a) speech.feed(d.text);   // 정지 · 읽어 주기 끄기 · 다른 답 듣기 뒤에는 더 먹이지 않는다
        }
        else if (ev === 'error') failed = d.message || 'AI 응답 오류';
        else if (ev === 'sources' && Array.isArray(d.items)) {   // 답에 붙인 문서 조각 — 문서 번호 · 쪽 · 파일 이름(가까운 순)
          const seen = new Set(), names = [];
          d.items.forEach(x => { const t = `${x.ref}${x.page ? ' ' + x.page + '쪽' : ''}`; if (!seen.has(t)) { seen.add(t); names.push(t); } });
          const files = [...new Map(d.items.map(x => [x.ref, x.name])).entries()].map(([r, n]) => `${r} ${n}`);
          lg.insertBefore(el('div', 'ai-src', names.length ? `찾은 문서 조각 — ${names.join(', ')}  (${files.join(' · ')})` : '찾은 문서 조각 없음 — 발표 자료로 답한다'), tools);
        }
      };
      for (;;) {
        const { value, done } = await rd.read();
        if (done) { buf += dec.decode(); if (buf.trim()) take(buf); break; }   // 끝에 빈 줄 없이 남은 블록
        buf += dec.decode(value, { stream: true });
        let cut;
        while ((cut = buf.indexOf('\n\n')) >= 0) { take(buf.slice(0, cut)); buf = buf.slice(cut + 2); }
      }
    } catch (e) {
      if (e.name === 'AbortError') failed = '취소했다.';
      else failed = e.message || String(e);
    } finally {
      if (ctl === mine) { ctl = null; root.classList.remove('busy'); }
    }
    /* 읽던 중이면 — 답이 끝났거나(또는 패널을 닫아 끊겼거나) 받은 데까지 읽는다. 취소 · 새 질문으로 정지됐으면(owner 가 바뀜) 손대지 않는다 */
    if (say && speech.owner() === a) { if (text) speech.flush(); else speech.stop(); }
    listen.hidden = !text || readLab.hidden;
    if (failed && !text) { a.classList.add('err'); a.textContent = `AI 연결 실패 — 발표 화면은 정상 이용 가능 (${failed})`; tools.remove(); }
    else if (failed) { lg.insertBefore(el('div', 'ai-msg ai-hint', `(중단됨 — ${failed})`), tools); }   // 답 글 밖에 — 강조를 다시 그려도 지워지지 않게
    if (text) { th.history.push({ role: 'user', text: q }, { role: 'assistant', text }); }
    bottom();
  }

  /* ── 조작 ─────────────────────────────────────────────────────── */
  btn.addEventListener('click', e => { e.stopPropagation(); btn.blur(); show(); });
  xBtn.addEventListener('click', e => { e.stopPropagation(); hide(); });
  stop.addEventListener('click', e => { e.stopPropagation(); abort(); speech.stop(); ta.focus(); });
  mic.addEventListener('click', e => { e.stopPropagation(); if (rec) stopRec(); else startRec(); });
  form.addEventListener('submit', e => { e.preventDefault(); ask(); });
  /* 패널 안의 키는 덱으로 흘리지 않는다 — 입력 중 Enter · Space · 방향키 · Backspace 가 장을 넘기지 않게.
     Esc 는 패널을 닫는다. 한글 조합 중(isComposing)의 Enter 는 전송하지 않는다. */
  root.addEventListener('keydown', e => {
    if (!open && big.hidden) return;             // 닫혀 있으면 덱의 키다(미니 줄 단추에 포커스가 남았더라도)
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); if (!rateMenu.hidden) rateOpen(false); else if (!hideBig()) hide(); return; }
    if (e.key === 'Enter' && e.target === ta && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(); }
  });
  /* 패널이 열려 있는데 포커스가 덱에 있을 때의 Esc — 덱의 Esc(영상 닫기)는 그대로 두고 패널도 닫는다 */
  addEventListener('keydown', e => { if (e.key === 'Escape' && open && !hideBig()) hide(); });
  bigX.addEventListener('click', e => { e.stopPropagation(); hideBig(); });
  big.addEventListener('click', e => { if (e.target === big) hideBig(); });   // 바깥 여백을 누르면 닫는다
  /* 장이 바뀌면 진행 중인 답을 끊고 패널을 닫는다. 다시 열면 새 장의 대화로 시작한다 */
  document.addEventListener('deck:slidechange', () => hide(true));
  /* 영상이 우선이다 — 열리면 패널을 닫고 버튼도 숨긴다 */
  document.addEventListener('deck:film', e => {
    const on = !!(e.detail && e.detail.on);
    if (on) hide(true);
    root.hidden = on;
  });
})();
