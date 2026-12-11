/* =========================================================
   AFTERIMAGE 공통 스크립트
   ---------------------------------------------------------
   모든 페이지가 같이 쓰는 부분을 여기서 만듭니다.
     · 헤더 / 푸터 / 읽기 진행 막대
     · 기사 카드 (목록 행, 그리드 카드, 카테고리 행, 목차 카드)
     · 읽은 기사 · 보관함 · 로그인 상태 (이 브라우저에만 저장)
   HTML 에서는 <div data-part="header"></div> 처럼 자리만 두면
   페이지가 열릴 때 여기 함수가 그 자리를 채웁니다.
   ========================================================= */

const D = window.AFTERIMAGE;              // data.js 에서 불러온 전체 내용
const CURRENT = D.current;                // 지금 발행 중인 호 (예: "003")

/* ---------- 작은 도구들 ---------- */
// 글자 안의 < > & 를 안전하게 바꿔 줍니다 (HTML 깨짐 방지)
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
const qs = (name) => new URLSearchParams(location.search).get(name);

// 주소 만들기
const URL_ = {
  home: () => 'index.html',
  issue: (no, view) => `issue.html?no=${no}${view ? `&view=${view}` : ''}`,
  article: (a) => `article.html?i=${a.issue}&n=${a.no}`,
  category: (slug) => `category.html?c=${slug}`,
  archive: () => 'archive.html',
  search: (q) => `search.html${q ? `?q=${encodeURIComponent(q)}` : ''}`,
};

// 데이터 찾기
const issueOf = (no) => D.issues[no];
const articlesOf = (no) => D.articles.filter((a) => a.issue === no);
const findArticle = (issue, no) => D.articles.find((a) => a.issue === issue && a.no === no);
const catBySlug = (slug) => D.categories.find((c) => c.slug === slug);
const catByKey = (key) => D.categories.find((c) => c.key === key);
const publishedIssues = () => Object.keys(D.issues).filter((n) => n <= CURRENT).sort();
const shortCat = (key) => ({ PHOTOGRAPHY: 'PHOTO', ARCHITECTURE: 'ARCH' }[key] || key);

/* ---------- 이 브라우저에 저장하는 상태 ----------
   서버가 없는 시안이라 localStorage 에 저장합니다. (막혀 있으면 조용히 넘어감) */
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 */ } },
};
const readSet = () => new Set(store.get('ai-read', []));            // 읽은 기사 "003-01"
const markRead = (a) => { const s = readSet(); s.add(`${a.issue}-${a.no}`); store.set('ai-read', [...s]); };
const savedList = () => store.get('ai-saved', []);                   // 보관함 [{id, at}]
const isSaved = (a) => savedList().some((x) => x.id === `${a.issue}-${a.no}`);
const toggleSaved = (a) => {
  const id = `${a.issue}-${a.no}`; let list = savedList();
  list = list.some((x) => x.id === id) ? list.filter((x) => x.id !== id) : [{ id, at: new Date().toISOString().slice(0, 10) }, ...list];
  store.set('ai-saved', list); return list.some((x) => x.id === id);
};
const isLoggedIn = () => store.get('ai-login', false);

/* ---------- 사진 자리 ----------
   이미지가 있으면 사진을, 없으면 회색 면(deck-ground)을 보여 줍니다. */
function ph(src, { alt = '', cap = '', cls = '', style = '' } = {}) {
  return `<div class="ph ${cls}" style="${style}">${src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : `<span class="sr-only">${esc(alt || '사진 준비 중')}</span>`}${cap ? `<span class="ph-cap">${esc(cap)}</span>` : ''}</div>`;
}

/* ---------- 아이콘 (assets/icons 의 SVG) ---------- */
const icon = (name, label) => `<img src="assets/icons/${name}.svg" alt="${esc(label || '')}" width="20" height="20">`;

/* ---------- 발행 도장 ---------- */
const stamp = (issueNo, date, small) => `<span class="pub-stamp"${small ? ' style="transform:rotate(-6deg) scale(.85)"' : ''}><span><b>ISSUE ${issueNo}</b><small>${esc(date)} 발행</small></span></span>`;

/* =========================================================
   헤더 (top-header)
   current: 'ART' | 'DESIGN' | … | 'ISSUE' | 'ARCHIVE' | 'ABOUT' | 'SEARCH'
   ========================================================= */
function renderHeader(current) {
  const cats = D.categories.map((c) => `<a class="nav-link ${current === c.key ? 'is-current' : ''}" href="${URL_.category(c.slug)}">${c.key}</a>`).join('');
  const meta = [
    ['ISSUE', `ISSUE ${CURRENT}`, URL_.issue(CURRENT)],
    ['ARCHIVE', 'ARCHIVE', URL_.archive()],
    ['ABOUT', 'ABOUT', 'about.html'],
    ['SEARCH', '검색', URL_.search()],
  ].map(([k, t, h]) => `<a class="nav-link ${current === k ? 'is-current' : ''}" href="${h}">${t}</a>`).join('');
  const account = isLoggedIn() ? `<a class="nav-link no-line" href="my.html">MY</a>` : `<a class="nav-link no-line" href="login.html">로그인</a>`;
  return `
  <header class="site-header">
    <div class="container bar">
      <a class="wordmark" href="${URL_.home()}" aria-label="AFTERIMAGE 홈">AFTERIMAGE</a>
      <nav class="nav-main" aria-label="카테고리">${cats}</nav>
      <nav class="nav-meta" aria-label="사이트">${meta}<span class="nav-divider" aria-hidden="true"></span>${account}</nav>
      <!-- 태블릿·모바일: 로고 + (검색) + 이번 호 + MENU -->
      <div class="header-compact">
        <a class="t-meta hide-m" style="color:inherit" href="${URL_.search()}">검색</a>
        <a class="t-meta" style="color:inherit" href="${URL_.issue(CURRENT)}">ISSUE ${CURRENT}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menuPanel" data-menu>MENU</button>
      </div>
    </div>
    <div class="menu-panel container" id="menuPanel">
      ${D.categories.map((c) => `<a href="${URL_.category(c.slug)}"><span class="en">${c.key}</span><span>→</span></a>`).join('')}
      <a href="${URL_.issue(CURRENT)}"><span>ISSUE ${CURRENT} · 이번 호</span><span>→</span></a>
      <a href="${URL_.archive()}"><span>ARCHIVE · 지난 호</span><span>→</span></a>
      <a href="about.html"><span>ABOUT</span><span>→</span></a>
      <a href="${URL_.search()}"><span>검색</span><span>→</span></a>
      <a href="${isLoggedIn() ? 'my.html' : 'login.html'}"><span>${isLoggedIn() ? '마이페이지' : '로그인'}</span><span>→</span></a>
    </div>
  </header>`;
}

/* =========================================================
   읽기 진행 막대 (issue-bar) — 기사·호 화면 위쪽 검은 막대
   ========================================================= */
function renderIssueBar(issueNo, nowNo) {
  const I = issueOf(issueNo); const list = articlesOf(issueNo); const read = readSet();
  const doneCount = list.filter((a) => read.has(`${a.issue}-${a.no}`)).length;
  const segs = list.map((a) => `<i class="${a.no === nowNo ? 'is-now' : read.has(`${a.issue}-${a.no}`) ? 'is-read' : ''}"></i>`).join('');
  const next = list.find((a) => !read.has(`${a.issue}-${a.no}`) && a.no !== nowNo) || list[0];
  return `
  <div class="issue-bar">
    <div class="container bar">
      <span class="label">${esc(I.title)} · ISSUE ${issueNo}</span>
      <div class="segments" aria-label="이번 호 읽기 진행">${segs}</div>
      <div class="actions">
        <span class="counter">${String(doneCount).padStart(2, '0')} / ${list.length} 읽음</span>
        <a class="cta" href="${URL_.article(next)}">${next.no} 이어 읽기 →</a>
        <button class="toc-btn" type="button" data-toc-open>목차 ▾</button>
      </div>
    </div>
  </div>`;
}

/* =========================================================
   푸터 (site-footer) — 카테고리 목록 · 큰 워드마크 · 다음 호 알림
   ========================================================= */
function renderFooter() {
  const I = issueOf(CURRENT);
  const count = (key) => String(D.articles.filter((a) => a.cat === key && a.issue <= CURRENT).length).padStart(2, '0');
  const rows = D.categories.map((c) => `<a href="${URL_.category(c.slug)}" data-peek="${esc((findArticle(c.best[0], c.best[1]) || {}).thumb || '')}"><span class="en">${c.key}</span><span class="cnt">{${count(c.key)}}</span></a>`).join('');
  const alert = isLoggedIn()
    ? `<p class="t-meta" style="color:inherit">다음 흔적을 받아보기</p><a class="go" href="my.html">알림 설정 보기</a><small>ISSUE ${String(+CURRENT + 1).padStart(3, '0')}이 나오면 메일로 알려 드려요.</small>`
    : `<p class="t-meta" style="color:inherit">다음 흔적을 받아보기</p><a class="go" href="login.html">로그인하고 알림 받기</a><small>다음 호 알림은 회원만 받을 수 있어요. 아직 회원이 아니라면 <a href="join.html" style="text-decoration:underline">회원가입 →</a></small>`;
  return `
  <footer class="site-footer">
    <div class="stage">
      <nav class="footer-cats" aria-label="카테고리">${rows}</nav>
      <div class="footer-bottom">
        <div class="footer-mark" aria-label="AFTERIMAGE"><span class="ghost" aria-hidden="true">AFTERIMAGE</span><span class="front" aria-hidden="true">AFT_RIM_GE</span></div>
        <div class="footer-side">
          <div class="footer-alert">${alert}</div>
          <div class="footer-links">
            <span>ISSUE ${CURRENT} · ${esc(I.date)}</span>
            <a href="about.html">크레딧 · 이미지 출처</a>
            <a href="about.html">Instagram · 문의</a>
            <a href="coming-soon.html">다음 호 알림 받기 →</a>
          </div>
        </div>
      </div>
    </div>
    <div class="footer-bar">
      <div style="display:flex;gap:40px;align-items:center"><span class="wordmark">AFTERIMAGE</span><span>ISSUE ${CURRENT} · ${esc(I.date)} · ${esc(I.title)}</span></div>
      <div style="display:flex;gap:32px"><span>CATEGORIES {05}</span><a href="coming-soon.html">다음 호 알림받기 +</a></div>
    </div>
    <div class="footer-peek" aria-hidden="true"></div>
  </footer>`;
}

/* =========================================================
   기사 카드 템플릿
   ========================================================= */
// 호 목록 행 (issue-list-row)
const listRow = (a) => `
  <a class="list-row" href="${URL_.article(a)}">
    <span class="n">${a.no}</span>
    <span class="c">${shortCat(a.cat)}</span>
    ${ph(a.thumb, { alt: a.title })}
    <span class="tt">${esc(a.title)}</span>
    <span class="sub">${esc(a.sub)}</span>
    <span class="arrow" aria-hidden="true">→</span>
  </a>`;

// 호 그리드 카드 (issue-grid-card)
const gridCard = (a) => `
  <a class="grid-card" href="${URL_.article(a)}">
    ${ph(a.thumb, { alt: a.title, cap: a.hero.cap })}
    <div class="row"><span class="n">${a.no}</span><span class="c">${a.cat}</span></div>
    <span class="tt">${esc(a.title)}</span>
    <span class="sub">${esc(a.sub)}</span>
  </a>`;

// 카테고리 기사 행 (category-article-row)
const catRow = (a) => `
  <article class="cat-row">
    <div><div class="iss">{${a.issue}}</div><div class="t-meta" style="font-size:13px;margin-top:4px">${esc(a.date)}</div></div>
    <a href="${URL_.article(a)}">${ph(a.thumb, { alt: a.title, cap: a.hero.cap })}</a>
    <div>
      <div class="c">${esc([a.subCat, a.form].filter(Boolean).join(' · '))}</div>
      <h3 class="tt"><a href="${URL_.article(a)}">${esc(a.title)}</a></h3>
      <p class="sum">${esc(a.dek.replace(/\n/g, ' '))}</p>
      <div class="ft"><span>글 ${esc(a.author)}</span><a href="${URL_.article(a)}">읽기 →</a></div>
    </div>
  </article>`;

// 목차 카드 (toc-card) — 상태는 읽은 기록으로 정합니다
function tocCard(a, nowNo) {
  const read = readSet().has(`${a.issue}-${a.no}`);
  const state = a.no === nowNo ? 'now' : read ? 'read' : 'unread';
  const foot = state === 'now' ? '지금' : read ? '읽음' : '';
  return `
  <a class="toc-card ${state === 'now' ? 'is-now' : state === 'read' ? 'is-read' : ''}" href="${URL_.article(a)}" ${state === 'now' ? 'aria-current="page"' : ''}>
    ${state === 'now' ? '<span class="badge">ACTIVE</span>' : ''}
    <div><div class="n">${a.no}</div><div class="c">${a.cat}</div><div class="tt">${esc(a.title)}</div></div>
    <div class="ft"><span>${esc(a.author)}</span><span>${foot}</span></div>
  </a>`;
}

/* ---------- 알림 문구 (toast) ---------- */
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('is-on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('is-on'), 2200);
}
async function copyLink(url = location.href) {
  try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요'); } catch (e) { toast('주소창의 링크를 복사해 주세요'); }
}

/* =========================================================
   페이지 시작: data-part 자리를 채우고 공통 동작을 연결
   <body data-page="ART"> 의 값이 헤더에서 현재 위치로 표시됩니다.
   ========================================================= */
function mountCommon() {
  const page = document.body.dataset.page || '';
  document.querySelectorAll('[data-part="header"]').forEach((el) => { el.outerHTML = renderHeader(page); });
  document.querySelectorAll('[data-part="footer"]').forEach((el) => { el.outerHTML = renderFooter(); });

  // MENU 버튼 (태블릿·모바일)
  document.querySelectorAll('[data-menu]').forEach((btn) => btn.addEventListener('click', () => {
    const panel = document.getElementById('menuPanel');
    const open = panel.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'CLOSE' : 'MENU';
  }));

  // 푸터 카테고리에 마우스를 올리면 대표 사진이 커서를 따라옴 (마우스 쓰는 화면에서만)
  const peek = document.querySelector('.footer-peek');
  if (peek && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.footer-cats a').forEach((a) => {
      a.addEventListener('mouseenter', () => { peek.innerHTML = ph(a.dataset.peek, { cls: 'w-full h-full' }); peek.querySelector('.ph').style.height = '100%'; peek.classList.add('is-on'); });
      a.addEventListener('mouseleave', () => peek.classList.remove('is-on'));
    });
    addEventListener('mousemove', (e) => { peek.style.left = e.clientX + 'px'; peek.style.top = e.clientY + 'px'; });
  }
}
document.addEventListener('DOMContentLoaded', mountCommon);
