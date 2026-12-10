// 모바일 내비게이션 열기/닫기
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
menuToggle?.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.textContent = isOpen ? '×' : '☰';
});

// 카테고리 필터 버튼의 선택 상태 표시
const filterButtons = document.querySelectorAll('.filter-chip');
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    // 현재 제공된 원본 화면에는 기사 2개만 있으므로 필터는 UI 상태만 반영합니다.
  });
});

// 최신순 버튼: 원본에 맞춰 기본 정렬 상태를 안내
const sortButton = document.querySelector('#sort-button');
sortButton?.addEventListener('click', () => showToast('현재 최신순으로 정렬되어 있습니다.'));

// 로그인/구독 영역은 실제 회원 시스템 연결 전 안내 메시지를 표시
const subscribeButton = document.querySelector('#subscribe-button');
subscribeButton?.addEventListener('click', () => showToast('로그인 기능은 서비스 계정 시스템 연결 후 사용할 수 있습니다.'));

function showToast(message) {
  const toast = document.querySelector('.toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

// 푸터 카테고리를 가리키면 현재 카테고리 강조
const footerLinks = document.querySelectorAll('.footer-category');
footerLinks.forEach((link) => {
  link.addEventListener('mouseenter', () => {
    footerLinks.forEach((item) => item.classList.remove('current'));
    link.classList.add('current');
  });
});
