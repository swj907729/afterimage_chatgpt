/* =========================================================
   회원 화면 공통 (M1 로그인 ~ M9 회원 탈퇴)
   ---------------------------------------------------------
   ※ 서버가 없는 시안 사이트입니다. 로그인·가입은 이 브라우저에만
     기록되며 실제 계정이 만들어지지 않습니다.
   ========================================================= */

// 큰 제목 + 오른쪽 작은 설명 (LOGIN, JOIN, MY …)
const memberHead = (title, sub, desc) => `
  <section class="flex justify-between items-end gap-6 pb-6 border-b-2 border-ink max-md:flex-col max-md:items-start">
    <h1 class="en leading-[.95]" style="font-size:var(--fs-136)">${title}</h1>
    <div class="text-right max-md:text-left"><p class="t-ui font-bold">${sub}</p><p class="text-[13px] muted mt-1">${desc}</p></div>
  </section>`;

// 왼쪽 안내 목록 (01 · 02 · 03). done 번호까지는 진하게, 나머지는 흐리게
const memberSteps = (label, items, active = 99) => `
  <div>
    <p class="t-label muted pb-2 border-b-2 border-ink">${label}</p>
    ${items.map(([t, d], i) => `
      <div class="grid grid-cols-[64px_1fr] py-5 border-b-2 border-ink ${i + 1 > active ? 'opacity-45' : ''}">
        <span class="en text-[32px] leading-none">${String(i + 1).padStart(2, '0')}</span>
        <div><p class="text-[18px]">${t}</p><p class="t-meta mt-1">${d}</p></div>
      </div>`).join('')}
  </div>`;

// 간편 로그인 버튼 3개
const socialButtons = () => ['카카오로 계속하기', 'Google로 계속하기', '네이버로 계속하기']
  .map((t) => `<button type="button" class="btn btn-outline btn-block" data-social>${t}</button>`).join('');

// 가는 줄 사이 작은 글자 ("또는 간편 로그인")
const orLine = (t) => `<div class="flex items-center gap-3 my-2 text-[12px] muted"><span class="flex-1 h-px bg-ink"></span>${t}<span class="flex-1 h-px bg-ink"></span></div>`;

// 로그인 처리 (시안용): 상태를 저장하고 이동
function fakeLogin(email, to = 'my.html') {
  store.set('ai-login', true);
  store.set('ai-user', { email: email || 'name@mail.com', nick: '흔적수집가', joined: '2026.11.20', alert: true });
  location.href = to;
}
const user = () => store.get('ai-user', { email: 'name@mail.com', nick: '흔적수집가', joined: '2026.11.20', alert: true });
function logout() { store.set('ai-login', false); location.href = 'index.html'; }

// 마이페이지 왼쪽 메뉴
const myNav = (current) => {
  const n = savedList().length;
  const items = [['계정 정보', 'my.html#account'], ['다음 호 알림', 'my.html#alert'], [`보관함 ${n}`, 'my-traces.html'], ['로그인 방식', 'my.html#methods'], ['비밀번호 변경', 'reset-password.html']];
  return `<nav class="flex flex-col max-lg:flex-row max-lg:flex-wrap max-lg:gap-x-4" aria-label="마이페이지 메뉴">
    ${items.map(([t, h]) => `<a class="py-2 border-b border-ink t-ui max-lg:border-0 ${t.startsWith(current) ? 'font-bold' : 'muted'}" href="${h}">${t}</a>`).join('')}
    <button type="button" class="text-left text-[13px] mt-6 max-lg:mt-2" data-logout>로그아웃</button>
    <a class="text-[12px] muted underline underline-offset-4 mt-1 max-lg:mt-2" href="withdraw.html">회원 탈퇴</a>
  </nav>`;
};
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-logout]')) logout();
  if (e.target.closest('[data-social]')) fakeLogin('', 'my.html');
});
