// =========================
// 1~6주차 기존 기능: 테마, 이메일, 탭 UI
// =========================
const themeButton = document.querySelector('#themeButton');
const emailInput = document.querySelector('#email');
const emailCount = document.querySelector('#emailCount');
const subscribeButton = document.querySelector('#subscribeButton');
const subscribeMessage = document.querySelector('#subscribeMessage');
const subscribeForm = document.querySelector('#subscribeForm');
const agreeCheck = document.querySelector('#agreeCheck');
const agreeMessage = document.querySelector('#agreeMessage');
const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');
let isSubscribed = false;

themeButton.addEventListener('click', function () {
  const isDark = document.body.classList.toggle('dark');
  themeButton.textContent = isDark ? '밝은 테마로 변경' : '어두운 테마로 변경';
});

emailInput.addEventListener('input', function () {
  emailCount.textContent = '현재 입력한 글자 수: ' + emailInput.value.length + ' / 100';
  if (!isSubscribed) {
    subscribeMessage.textContent = '이메일을 입력하고 안내 내용에 동의해 주세요.';
    subscribeMessage.classList.remove('is-error');
  }
});

agreeCheck.addEventListener('change', function () {
  if (isSubscribed) return;
  const agreed = agreeCheck.checked;
  subscribeButton.disabled = !agreed;
  agreeMessage.textContent = agreed
    ? '안내 내용에 동의했습니다. 학습 소식을 신청할 수 있습니다.'
    : '안내 내용에 동의하면 신청 버튼이 활성화됩니다.';
  agreeMessage.classList.toggle('is-ready', agreed);
});

subscribeForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const email = emailInput.value.trim();
  let error = '';
  if (!email) error = '이메일 주소를 입력해 주세요.';
  else if (!emailInput.validity.valid) error = '올바른 이메일 주소를 입력해 주세요.';
  else if (!agreeCheck.checked) error = '안내 내용에 먼저 동의해 주세요.';
  if (error) {
    subscribeMessage.textContent = error;
    subscribeMessage.classList.remove('is-success');
    subscribeMessage.classList.add('is-error');
    return;
  }
  isSubscribed = true;
  subscribeMessage.textContent = '학습 소식 신청이 완료되었습니다.';
  subscribeMessage.classList.remove('is-error');
  subscribeMessage.classList.add('is-success');
  subscribeButton.textContent = '신청 완료';
  subscribeButton.disabled = true;
  emailInput.disabled = true;
  agreeCheck.disabled = true;
});

// 12주차: tablist별로 독립 동작하는 재사용 가능한 탭 컴포넌트
function initTabs(tablist) {
  const groupTabs = [...tablist.querySelectorAll('[role="tab"]')];
  if (!groupTabs.length) return;
  const groupPanels = groupTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function activateTab(nextTab) {
    groupTabs.forEach(tab => {
      const active = tab === nextTab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    groupPanels.forEach((panel, index) => {
      if (!panel) return;
      const active = groupTabs[index] === nextTab;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  groupTabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = groupTabs.indexOf(tab);
      const nextIndex = event.key === 'Home' ? 0
        : event.key === 'End' ? groupTabs.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + groupTabs.length) % groupTabs.length;
      activateTab(groupTabs[nextIndex]);
      groupTabs[nextIndex].focus();
    });
  });
  activateTab(groupTabs.find(tab => tab.getAttribute('aria-selected') === 'true') || groupTabs[0]);
}
document.querySelectorAll('[role="tablist"]').forEach(initTabs);

// 12주차: 공통 클래스로 반복되는 아코디언 항목을 동일하게 제어
function initAccordion(container) {
  const triggers = [...container.querySelectorAll('.accordion-trigger')];
  triggers.forEach(trigger => {
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!panel) return;
    trigger.addEventListener('click', () => {
      const open = trigger.getAttribute('aria-expanded') !== 'true';
      trigger.setAttribute('aria-expanded', String(open));
      trigger.closest('.accordion-item')?.classList.toggle('is-open', open);
      panel.hidden = !open;
      const symbol = trigger.querySelector('.accordion-symbol');
      if (symbol) symbol.textContent = open ? '−' : '+';
    });
  });
}
document.querySelectorAll('[data-accordion]').forEach(initAccordion);


// =========================
// 7주차 기존 기능: 학습 계획 3단계
// =========================
const planStart = document.querySelector('#planStart');
const planFlow = document.querySelector('#planFlow');
const planSteps = document.querySelectorAll('.plan-step');
const planProgress = document.querySelector('#planProgress');
const planName = document.querySelector('#planName');
const planField = document.querySelector('#planField');
const planLevel = document.querySelector('#planLevel');
const planError = document.querySelector('#planError');
const planSelectError = document.querySelector('#planSelectError');
const planSummary = document.querySelector('#planSummary');
const planCompleteMessage = document.querySelector('#planCompleteMessage');
const planStepNames = ['학습자 정보 입력', '학습 분야 선택', '학습 계획 확인'];
// 9주차: 폼, 입력 상태, 조건부 입력, 저장 상태
const planForm = document.querySelector('#planForm');
const nameField = document.querySelector('#nameField');
const nameHelp = document.querySelector('#nameHelp');
const nameCount = document.querySelector('#nameCount');
const practiceOption = document.querySelector('#practiceOption');
const practiceOptions = document.querySelector('#practiceOptions');
const practiceGoals = [...document.querySelectorAll('input[name="practiceGoal"]')];
const submitStatus = document.querySelector('#submitStatus');
const saveButton = document.querySelector('#planComplete');
const backButton = document.querySelector('#planBack3');
const forceSaveFailure = new URLSearchParams(location.search).has('save-error');
let currentPlanStep = 1;
let isSaving = false;

function syncPracticeOptions() {
  const open = practiceOption.checked;
  practiceOption.setAttribute('aria-expanded', String(open));
  practiceOptions.hidden = !open;
  practiceGoals.forEach(function (radio) { radio.disabled = !open; });
}
practiceOption.addEventListener('change', syncPracticeOptions);
syncPracticeOptions();

function updateNameExperience() {
  const length = planName.value.length;
  const enough = planName.value.trim().length >= 2;
  const invalid = planName.getAttribute('aria-invalid') === 'true';
  nameCount.textContent = length + ' / 30자';
  nameField.classList.toggle('is-valid', enough && !invalid);
  if (!invalid) nameHelp.textContent = enough ? '입력 조건을 충족했습니다.' : '2~30자로 입력해 주세요.';
}

function showNameError(message) {
  planError.textContent = message;
  planName.classList.add('has-error');
  planName.setAttribute('aria-invalid', 'true');
  nameField.classList.remove('is-valid');
  nameField.classList.add('has-error');
  return false;
}
function clearNameError() {
  planError.textContent = '';
  planName.classList.remove('has-error');
  planName.removeAttribute('aria-invalid');
  nameField.classList.remove('has-error');
  updateNameExperience();
}
function validateName() {
  const name = planName.value.trim();
  if (!name) return showNameError('학습자 이름을 입력해 주세요.');
  if (name.length < 2) return showNameError('학습자 이름을 2자 이상 입력해 주세요.');
  clearNameError();
  return true;
}
updateNameExperience();


function showPlanStep(step) {
  currentPlanStep = step;
  planSteps.forEach(function (item) { item.hidden = Number(item.dataset.step) !== step; });
  planProgress.textContent = step <= 3 ? step + ' / 3 · ' + planStepNames[step - 1] : '학습 계획 완성!';
  if (step <= 3) saveDraft();
}

planStart.addEventListener('click', function () {
  planFlow.hidden = false;
  planStart.hidden = true;
  planStart.setAttribute('aria-expanded', 'true');
  showPlanStep(1);
  planName.focus();
});

document.querySelector('#planNext1').addEventListener('click', function () {
  if (!validateName()) { planName.focus(); return; }
  showPlanStep(2);
  planField.focus();
});
planName.addEventListener('input', function () {
  updateNameExperience();
  // 한 번 검증 오류가 표시된 후에만 입력 중 재검증
  if (planName.getAttribute('aria-invalid') === 'true') validateName();
});

function clearPlanSelectError() {
  planSelectError.textContent = '';
  [planField, planLevel].forEach(function (element) {
    element.classList.remove('has-error');
    element.removeAttribute('aria-invalid');
  });
}
function validatePlanChoices() {
  const missingField = !planField.value;
  const missingLevel = !planLevel.value;
  planSelectError.textContent = missingField && missingLevel
    ? '학습 분야와 학습 수준을 모두 선택해 주세요.'
    : missingField ? '학습 분야를 선택해 주세요.' : missingLevel ? '학습 수준을 선택해 주세요.' : '';
  [ [planField, missingField], [planLevel, missingLevel] ].forEach(function (entry) {
    entry[0].classList.toggle('has-error', entry[1]);
    if (entry[1]) entry[0].setAttribute('aria-invalid', 'true');
    else entry[0].removeAttribute('aria-invalid');
  });
  return !(missingField || missingLevel);
}
planField.addEventListener('change', function () {
  if (planSelectError.textContent) validatePlanChoices();
});
planLevel.addEventListener('change', function () {
  if (planSelectError.textContent) validatePlanChoices();
});
document.querySelector('#planBack2').addEventListener('click', function () {
  showPlanStep(1);
  planName.focus();
});
document.querySelector('#planNext2').addEventListener('click', function () {
  if (!validatePlanChoices()) {
    (!planField.value ? planField : planLevel).focus();
    return;
  }
  clearPlanSelectError();
  if (practiceOption.checked && !practiceGoals.some(radio => radio.checked)) {
    planSelectError.textContent = '추가 실습 목표를 선택하거나 체크를 해제해 주세요.';
    practiceGoals[0].focus();
    return;
  }
  updatePlanSummary();
  showPlanStep(3);
  document.querySelector('#planBack3').focus();
});
document.querySelector('#planBack3').addEventListener('click', function () {
  showPlanStep(2);
  planField.focus();
});
function updatePlanSummary() {
  planSummary.replaceChildren();
  [['학습자', planName.value.trim()], ['관심 분야', planField.value], ['학습 수준', planLevel.value], ['추가 실습 목표', practiceOption.checked ? (practiceGoals.find(radio => radio.checked)?.value || '미선택') : '없음']].forEach(function (entry) {
    const row = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = entry[0] + ': ';
    row.append(strong, document.createTextNode(entry[1]));
    planSummary.append(row);
  });
}

// 저장 버튼 클릭과 Enter 입력을 하나의 submit 흐름으로 처리
function setSaveState(loading, message) {
  isSaving = loading;
  planForm.setAttribute('aria-busy', String(loading));
  saveButton.disabled = loading;
  backButton.disabled = loading;
  draftDiscard.disabled = loading;
  saveButton.textContent = loading ? '저장하는 중...' : '학습 계획 저장하기';
  submitStatus.textContent = message;
  submitStatus.classList.toggle('is-error', !loading && message.startsWith('저장하지'));
}
function wait(milliseconds) {
  return new Promise(resolve => window.setTimeout(resolve, milliseconds));
}
async function persistPlan(plan) {
  await wait(600); // 저장 중 상태를 확인하기 위한 시연용 지연
  if (forceSaveFailure) throw new Error('수업용 저장 실패');
  const existing = JSON.parse(localStorage.getItem('cloudstep-plans') || '[]');
  existing.unshift(plan);
  localStorage.setItem('cloudstep-plans', JSON.stringify(existing));
}
planForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  if (isSaving) return;
  if (currentPlanStep === 1) { document.querySelector('#planNext1').click(); return; }
  if (currentPlanStep === 2) { document.querySelector('#planNext2').click(); return; }
  if (currentPlanStep !== 3) return;
  if (!validateName()) { showPlanStep(1); planName.focus(); return; }
  if (!validatePlanChoices()) { showPlanStep(2); (!planField.value ? planField : planLevel).focus(); return; }
  if (practiceOption.checked && !practiceGoals.some(radio => radio.checked)) {
    showPlanStep(2);
    planSelectError.textContent = '추가 실습 목표를 선택해 주세요.';
    practiceGoals[0].focus();
    return;
  }
  const plan = {
    id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now()),
    name: planName.value.trim(), field: planField.value, level: planLevel.value,
    practice: practiceOption.checked ? practiceGoals.find(radio => radio.checked)?.value : null,
    createdAt: new Date().toISOString()
  };
  setSaveState(true, '학습 계획을 저장하고 있습니다.');
  try {
    await persistPlan(plan);
    clearDraft();
    renderArchive();
    planCompleteMessage.textContent = plan.name + '님의 ‘' + plan.field + '’ 학습 계획을 브라우저에 저장했습니다. (수준: ' + plan.level + ')';
    setSaveState(false, '학습 계획 저장이 완료되었습니다.');
    showPlanStep(4);
    prepareRecommendations();
    document.querySelector('#goRecommend').focus();
  } catch (error) {
    setSaveState(false, '저장하지 못했습니다. 입력한 내용은 그대로 유지됩니다. 다시 시도해 주세요.');
  }
});

document.querySelector('#planRestart').addEventListener('click', function () {
  if (isSaving) return;
  resetPlanForm();
});

function resetPlanForm() {
  clearDraft();
  planForm.reset();
  syncPracticeOptions();
  planName.value = '';
  nameField.classList.remove('is-valid', 'has-error');
  nameHelp.textContent = '2~30자로 입력해 주세요.';
  nameCount.textContent = '0 / 30자';
  setSaveState(false, '');
  planField.value = '';
  planLevel.value = '';
  planError.textContent = '';
  clearPlanSelectError();
  planName.classList.remove('has-error');
  planName.removeAttribute('aria-invalid');
  planSummary.replaceChildren();
  planCompleteMessage.textContent = '';
  resetRecommendations(true); // 8주차 연결 데이터도 초기화
  showPlanStep(1);
  planName.focus();
}

// =========================
// 8주차 신규 기능: 맞춤 학습 항목 추천
// 분야·수준별 추천 → 선택 → 미리보기 → 확정 / 취소 / 재선택
// =========================
const recommendGate = document.querySelector('#recommendGate');
const recommendFlow = document.querySelector('#recommendFlow');
const recommendContext = document.querySelector('#recommendContext');
const recommendOptions = document.querySelector('#recommendOptions');
const recommendError = document.querySelector('#recommendError');
const recommendPreview = document.querySelector('#recommendPreview');
const recommendSelected = document.querySelector('#recommendSelected');
const recommendDescription = document.querySelector('#recommendDescription');
const recommendDone = document.querySelector('#recommendDone');
const recommendDoneMessage = document.querySelector('#recommendDoneMessage');
const recommendEmpty = document.querySelector('#recommendEmpty');
let selectedTopic = null;
let currentSuggestions = [];

// 서버 없이 동작하는 학습 안내용 예시 데이터
const learningTopics = {
  'Linux 서버': [
    { title: 'Linux 기본 명령어', description: '파일과 디렉터리를 탐색하고 기본 명령어를 연습합니다.' },
    { title: '계정·권한 관리', description: '사용자 계정과 파일 접근 권한을 설정해 봅니다.' },
    { title: 'Linux 웹 서버 구축', description: '패키지 설치와 서비스 관리로 웹 서버를 실행해 봅니다.' }
  ],
  'Network 기초': [
    { title: 'IP 주소와 서브넷', description: 'IPv4 주소 체계와 서브넷의 개념을 알아봅니다.' },
    { title: '라우팅과 DNS', description: '패킷 전달과 도메인 이름 해석 과정을 학습합니다.' },
    { title: '네트워크 연결 점검', description: 'ping, ip, traceroute 등으로 문제를 진단합니다.' }
  ],
  'Docker / Kubernetes': [
    { title: '컨테이너 기초', description: '이미지와 컨테이너의 차이를 이해합니다.' },
    { title: 'Docker 이미지·볼륨 실습', description: '이미지를 만들고 볼륨을 연결해 데이터를 관리합니다.' },
    { title: 'Kubernetes 배포 실습', description: 'Pod와 Deployment를 생성하고 상태를 확인합니다.' }
  ],
  'AWS 클라우드': [
    { title: '클라우드 기본 개념', description: '리전, 가용 영역, 책임 공유 모델을 이해합니다.' },
    { title: 'IAM·VPC 기초', description: '권한 관리와 가상 네트워크 구성을 공부합니다.' },
    { title: 'EC2 서버 구축', description: '보안 그룹을 설정하고 가상 서버를 실행해 봅니다.' }
  ]
};
const levelStart = { '입문': 0, '기초 학습 경험 있음': 1, '실습 경험 있음': 2 };

function resetRecommendations(lock) {
  selectedTopic = null;
  currentSuggestions = [];
  recommendOptions.replaceChildren();
  recommendOptions.hidden = false;
  recommendError.textContent = '';
  recommendPreview.hidden = true;
  recommendDone.hidden = true;
  recommendEmpty.hidden = true;
  recommendSelected.textContent = '';
  recommendDescription.textContent = '';
  recommendDoneMessage.textContent = '';
  if (lock) {
    recommendFlow.hidden = true;
    recommendGate.hidden = false;
    recommendGate.textContent = '먼저 위에서 학습 계획을 완성해 주세요.';
  }
}

function prepareRecommendations() {
  resetRecommendations(false);
  recommendGate.hidden = true;
  recommendFlow.hidden = false;
  recommendContext.textContent = planName.value.trim() + '님의 추천 · ' + planField.value + ' · ' + planLevel.value;
  const all = learningTopics[planField.value] || [];
  const startIndex = levelStart[planLevel.value];
  currentSuggestions = Number.isInteger(startIndex) ? all.slice(startIndex) : [];
  if (currentSuggestions.length === 0) {
    recommendEmpty.hidden = false;
    return;
  }
  currentSuggestions.forEach(function (topic, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'recommend-option';
    button.setAttribute('aria-pressed', 'false');
    const title = document.createElement('strong');
    title.textContent = (index + 1) + '. ' + topic.title;
    const description = document.createElement('span');
    description.textContent = topic.description;
    button.append(title, description);
    button.addEventListener('click', function () { selectTopic(topic, button); });
    recommendOptions.append(button);
  });
}

function selectTopic(topic, button) {
  selectedTopic = topic;
  recommendError.textContent = '';
  recommendOptions.querySelectorAll('button').forEach(function (item) {
    const active = item === button;
    item.classList.toggle('is-selected', active);
    item.setAttribute('aria-pressed', String(active));
  });
  recommendSelected.textContent = topic.title;
  recommendDescription.textContent = topic.description;
  recommendPreview.hidden = false;
  recommendDone.hidden = true;
}

// 완료 화면에서 추천 영역으로 이동한다.
document.querySelector('#goRecommend').addEventListener('click', function () {
  document.querySelector('#recommend').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const firstOption = recommendOptions.querySelector('button');
  if (firstOption) firstOption.focus({ preventScroll: true });
});

document.querySelector('#recommendConfirm').addEventListener('click', function () {
  if (!selectedTopic) {
    recommendError.textContent = '먼저 학습 항목을 선택해 주세요.';
    return;
  }
  recommendDoneMessage.textContent = planName.value.trim() + '님이 선택한 첫 학습 항목은 ‘' + selectedTopic.title + '’입니다. 학습을 시작해 보세요.';
  recommendPreview.hidden = true;
  recommendOptions.hidden = true;
  recommendDone.hidden = false;
  document.querySelector('#recommendChange').focus();
});

function clearTopicSelection() {
  selectedTopic = null;
  recommendError.textContent = '';
  recommendPreview.hidden = true;
  recommendDone.hidden = true;
  recommendOptions.hidden = false;
  recommendOptions.querySelectorAll('button').forEach(function (item) {
    item.classList.remove('is-selected');
    item.setAttribute('aria-pressed', 'false');
  });
  const firstOption = recommendOptions.querySelector('button');
  if (firstOption) firstOption.focus();
}
document.querySelector('#recommendCancel').addEventListener('click', clearTopicSelection);
document.querySelector('#recommendChange').addEventListener('click', clearTopicSelection);
document.querySelector('#recommendReset').addEventListener('click', clearTopicSelection);

// 9주차: 조건부 라디오를 선택하면 이전 선택 오류 문구를 즉시 해제
practiceGoals.forEach(function (radio) {
  radio.addEventListener('change', function () {
    if (practiceGoals.some(item => item.checked) && planField.value && planLevel.value) {
      clearPlanSelectError();
    }
  });
});


// =========================
// 10주차: 내비게이션과 현재 위치
// =========================
const mainNav = document.querySelector('#mainNav');
const navLinks = [...mainNav.querySelectorAll('a[href^="#"]')];
const menuToggle = document.querySelector('#menuToggle');

function updateCurrentNav() {
  const hash = window.location.hash;
  const currentLink = navLinks.find(link => link.getAttribute('href') === hash) || navLinks[0];
  navLinks.forEach(link => {
    const current = link === currentLink;
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  document.title = currentLink.textContent.trim() + ' | CloudStep';
}

function closeMobileMenu() {
  mainNav.classList.remove('is-open');
  menuToggle.textContent = '메뉴 열기';
  menuToggle.setAttribute('aria-expanded', 'false');
}

menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('is-open');
  menuToggle.textContent = open ? '메뉴 닫기' : '메뉴 열기';
  menuToggle.setAttribute('aria-expanded', String(open));
});
// 11주차: 열린 모바일 메뉴를 Escape로 닫고 메뉴 버튼에 초점 복귀
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mainNav.classList.contains('is-open')) return;
  closeMobileMenu();
  menuToggle.focus();
});
navLinks.forEach(link => link.addEventListener('click', () => {
  // 같은 해시를 다시 눌러도 표시가 동기화되도록 처리
  if (window.location.hash === link.getAttribute('href')) updateCurrentNav();
  closeMobileMenu();
}));
window.addEventListener('hashchange', updateCurrentNav);
updateCurrentNav();

// =========================
// 10주차: 저장한 학습 계획과 상태별 필터
// =========================
const filterButtons = [...document.querySelectorAll('.filter-button')];
const planList = document.querySelector('#planList');
const archiveStatus = document.querySelector('#archiveStatus');
const archiveEmpty = document.querySelector('#archiveEmpty');
const archiveEmptyMessage = document.querySelector('#archiveEmptyMessage');
const archiveCreateLink = document.querySelector('#archiveCreateLink');
let currentFilter = 'all';

function readSavedPlans() {
  try {
    const stored = JSON.parse(localStorage.getItem('cloudstep-plans') || '[]');
    return Array.isArray(stored) ? stored.filter(plan => plan && typeof plan === 'object') : [];
  } catch (error) {
    archiveStatus.textContent = '저장 목록을 읽지 못했습니다. 브라우저 저장 데이터를 확인해 주세요.';
    return [];
  }
}

function getVisiblePlans(plans) {
  return plans.filter(plan => {
    if (currentFilter === 'cancelled') return plan.cancelled === true;
    if (currentFilter === 'active') return plan.cancelled !== true;
    return true;
  });
}

function updatePlanCancelled(id, cancelled) {
  try {
    const plans = readSavedPlans();
    const target = plans.find(plan => String(plan.id) === String(id));
    if (!target) return;
    target.cancelled = cancelled;
    localStorage.setItem('cloudstep-plans', JSON.stringify(plans));
    renderArchive();
    // 카드가 사라지는 필터에서는 선택한 필터로, 남아 있으면 해당 카드 버튼으로 초점 복귀
    const nextAction = [...planList.querySelectorAll('.archive-action')]
      .find(button => button.dataset.planId === String(id));
    (nextAction || filterButtons.find(button => button.dataset.filter === currentFilter))?.focus();
  } catch (error) {
    archiveStatus.textContent = '계획 상태를 변경하지 못했습니다. 다시 시도해 주세요.';
  }
}

// 12주차: 데이터 한 건을 같은 규칙의 카드 하나로 변환하는 재사용 함수
function createArchiveCard(plan) {

    const item = document.createElement('li');
    item.className = 'archive-card';
    const heading = document.createElement('h3');
    heading.textContent = `${plan.name || '이름 없음'} · ${plan.field || '분야 미정'}`;
    const details = document.createElement('p');
    details.textContent = `학습 수준: ${plan.level || '미정'} · 실습 목표: ${plan.practice || '없음'}`;
    const state = document.createElement('span');
    const cancelled = plan.cancelled === true;
    state.className = 'archive-state' + (cancelled ? ' is-cancelled' : '');
    state.textContent = cancelled ? '취소됨' : '진행 중';
    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'secondary-button archive-action';
    action.textContent = cancelled ? '다시 진행하기' : '계획 취소하기';
    action.setAttribute('aria-label', `${heading.textContent} ${action.textContent}`);
    action.dataset.planId = String(plan.id);
    action.addEventListener('click', () => updatePlanCancelled(plan.id, !cancelled));
    item.append(heading, details, state, action);
    return item;

}

function renderArchive() {
  const plans = readSavedPlans();
  const visiblePlans = getVisiblePlans(plans);
  planList.replaceChildren();
  const filterName = filterButtons.find(button => button.dataset.filter === currentFilter)?.textContent.trim() || '전체';
  archiveStatus.textContent = visiblePlans.length
    ? `${filterName} 계획 ${visiblePlans.length}개가 표시됩니다. (전체 ${plans.length}개 · 진행 중 ${plans.filter(plan => plan.cancelled !== true).length}개 · 취소됨 ${plans.filter(plan => plan.cancelled === true).length}개)`
    : `${filterName} 계획이 없습니다. 다른 조건을 선택해 보세요. (전체 ${plans.length}개)`;
  archiveEmpty.hidden = visiblePlans.length !== 0;
  planList.hidden = visiblePlans.length === 0;
  if (visiblePlans.length === 0) {
    archiveEmptyMessage.textContent = currentFilter === 'all'
      ? '아직 저장한 계획이 없습니다. 새 학습 계획을 만들어 보세요.'
      : currentFilter === 'cancelled'
        ? '취소된 계획이 없습니다. 다른 상태를 선택해 보세요.'
        : '진행 중인 계획이 없습니다. 다른 상태를 선택해 보세요.';
    archiveCreateLink.hidden = false;
  }
  visiblePlans.forEach(plan => {
    planList.append(createArchiveCard(plan));
  });
}

filterButtons.forEach(button => button.addEventListener('click', () => {
  currentFilter = button.dataset.filter;
  filterButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  renderArchive();
}));
renderArchive();


// 11주차: 빈 필터 결과의 '전체 보기'로 돌아가면서 초점을 명확히 이동
const emptyAction = archiveEmpty.querySelector('a');
function syncEmptyAction() {
  const filtered = currentFilter !== 'all';
  emptyAction.hidden = false;
  emptyAction.textContent = filtered ? '전체 보기' : '학습 계획 만들러 가기';
  emptyAction.href = filtered ? '#archive' : '#plan';
}
const originalRenderArchive = renderArchive;
// 기존 renderArchive 호출 흐름에 맞춰 표시 문구를 초기화
filterButtons.forEach(button => button.addEventListener('click', syncEmptyAction));
emptyAction.addEventListener('click', (event) => {
  if (currentFilter === 'all') return;
  event.preventDefault();
  const allButton = filterButtons.find(button => button.dataset.filter === 'all');
  allButton.click();
  allButton.focus();
});
syncEmptyAction();


// 13주차: 같은 탭에서 작성 중인 학습 계획 임시 보관 및 복구
const draftKey = 'cloudstep-plan-draft-v1';
const draftStatus = document.querySelector('#draftStatus');
const draftDiscard = document.querySelector('#draftDiscard');
function getDraftValues() {
  return { name: planName.value, field: planField.value, level: planLevel.value,
    practice: practiceOption.checked,
    practiceGoal: practiceOption.checked ? (practiceGoals.find(r => r.checked)?.value || '') : '',
    step: currentPlanStep };
}
function hasDraftInput(draft) {
  return Boolean(draft.name || draft.field || draft.level || draft.practice || draft.practiceGoal);
}
function clearDraft() {
  try { sessionStorage.removeItem(draftKey); }
  catch { draftStatus.textContent = '임시 보관 내용을 지우지 못했어요. 새로고침 전에 저장소 상태를 확인해 주세요.'; return false; }
  draftStatus.textContent = '';
  draftDiscard.hidden = true;
  return true;
}
function saveDraft() {
  if (currentPlanStep > 3 || planFlow.hidden || isSaving) return;
  const draft = getDraftValues();
  if (!hasDraftInput(draft)) { clearDraft(); return; }
  draftDiscard.hidden = false;
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
    const message = '작성 내용을 임시 보관했어요. 이 탭에서 새로고침해도 이어서 작성할 수 있어요.';
    if (draftStatus.textContent !== message) draftStatus.textContent = message;
  } catch { draftStatus.textContent = '작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.'; }
}
function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    return draft && typeof draft.name === 'string' ? draft : null;
  } catch { return null; }
}
function restoreDraft() {
  const draft = readDraft();
  if (!draft || !hasDraftInput(draft)) return;
  planName.value = draft.name.slice(0, 30);
  const allowed = (select, value) => [...select.options].some(o => o.value === value) ? value : '';
  planField.value = allowed(planField, draft.field);
  planLevel.value = allowed(planLevel, draft.level);
  practiceOption.checked = draft.practice === true;
  practiceGoals.forEach(r => { r.checked = practiceOption.checked && r.value === draft.practiceGoal; });
  syncPracticeOptions();
  clearNameError();
  clearPlanSelectError();
  let step = Number.isInteger(draft.step) && draft.step >= 1 && draft.step <= 3 ? draft.step : 1;
  if (planName.value.trim().length < 2) step = 1;
  else if (step === 3 && (!planField.value || !planLevel.value || (practiceOption.checked && !practiceGoals.some(r => r.checked)))) step = 2;
  planFlow.hidden = false;
  planStart.hidden = true;
  planStart.setAttribute('aria-expanded', 'true');
  if (step === 3) updatePlanSummary();
  showPlanStep(step);
  draftStatus.textContent = `작성 내용을 불러왔어요. ${step}단계부터 이어서 작성하세요.`;
  draftDiscard.hidden = false;
}
planForm.addEventListener('input', saveDraft);
planForm.addEventListener('change', saveDraft);
draftDiscard.addEventListener('click', () => {
  if (isSaving) return;
  // 13주차 V2: 실수로 작성 중인 초안을 삭제하지 않도록 확인
  if (!window.confirm('처음부터 입력하시겠습니까?\n현재 작성 중인 내용은 삭제되며, 이미 저장한 학습 계획은 유지됩니다.')) return;
  resetPlanForm();
  draftStatus.textContent = '처음부터 입력할 수 있어요.';
});
restoreDraft();
