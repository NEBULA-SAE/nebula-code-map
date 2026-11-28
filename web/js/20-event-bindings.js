/* =========================================================================
   20-event-bindings.js
   Все оставшиеся биндинги UI: pin/unpin, GitHub-модалка, вкладки,
   зум/раскладка/фокус, отправка чата, быстрые R&D-кнопки
   ========================================================================= */

/* --- Закрепление «Моего проекта» --- */
document.getElementById('btn-pin-my-project').addEventListener('click', pinCurrentAsMyProject);
document.getElementById('btn-unpin-project').addEventListener('click', unpinMyProject);

/* --- Модалка GitHub --- */
document.getElementById('btn-open-github').addEventListener('click', () => {
  githubModal.classList.remove('hidden');
  setTimeout(() => githubUrlInput.focus(), 50);
});
document.getElementById('btn-close-github-modal').addEventListener('click', () => githubModal.classList.add('hidden'));
document.getElementById('btn-cancel-github').addEventListener('click', () => githubModal.classList.add('hidden'));
document.getElementById('btn-start-github-scan').addEventListener('click', () => scanGitHubRepository(githubUrlInput.value));
githubUrlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); scanGitHubRepository(githubUrlInput.value); }
});
document.querySelectorAll('.gh-example-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    githubUrlInput.value = btn.dataset.ghExample;
    scanGitHubRepository(btn.dataset.ghExample);
  });
});

/* --- Вкладки сайдбара --- */
function switchTab(tab) {
  state.activeTab = tab;
  const isInsp = tab === 'inspector';
  inspectorEl.classList.toggle('hidden', !isInsp);
  agentPanelEl.classList.toggle('hidden', isInsp);
  document.getElementById('tab-btn-inspector').className = isInsp
    ? 'flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition bg-white/10 text-white border border-white/15'
    : 'flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition text-slate-400 hover:text-white hover:bg-white/5 border border-transparent';
  document.getElementById('tab-btn-agent').className = !isInsp
    ? 'flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition bg-white/10 text-white border border-white/15'
    : 'flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition text-slate-400 hover:text-white hover:bg-white/5 border border-transparent';
}
window.switchTab = switchTab;
document.getElementById('tab-btn-inspector').addEventListener('click', () => switchTab('inspector'));
document.getElementById('tab-btn-agent').addEventListener('click', () => switchTab('agent'));

/* --- Сворачивание и растягивание боковой панели (ПК + мобильные) --- */
document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
  if (window.innerWidth >= 1024) rightSidebarEl.classList.toggle('lg:hidden');
  else rightSidebarEl.classList.toggle('translate-x-full');
});
document.getElementById('btn-close-sidebar-mobile').addEventListener('click', () => rightSidebarEl.classList.add('translate-x-full'));

const sidebarResizer = document.getElementById('sidebar-resizer');
if (sidebarResizer && rightSidebarEl) {
  const savedW = Number(localStorage.getItem('nebulaMapSidebarWidth'));
  if (savedW >= 320 && savedW <= window.innerWidth * 0.78 && window.innerWidth >= 1024) {
    rightSidebarEl.style.width = `${savedW}px`;
  }

  let isResizingSidebar = false;
  sidebarResizer.addEventListener('pointerdown', (e) => {
    if (window.innerWidth < 1024) return;
    e.preventDefault();
    isResizingSidebar = true;
    document.body.classList.add('resizing-sidebar');
    sidebarResizer.setPointerCapture(e.pointerId);
  });

  sidebarResizer.addEventListener('pointermove', (e) => {
    if (!isResizingSidebar) return;
    const newW = Math.round(Math.max(320, Math.min(window.innerWidth * 0.78, window.innerWidth - e.clientX)));
    rightSidebarEl.style.width = `${newW}px`;
  });

  const stopSidebarResize = (e) => {
    if (!isResizingSidebar) return;
    isResizingSidebar = false;
    document.body.classList.remove('resizing-sidebar');
    if (sidebarResizer.hasPointerCapture(e.pointerId)) sidebarResizer.releasePointerCapture(e.pointerId);
    const curW = parseInt(rightSidebarEl.style.width, 10);
    if (curW >= 320) localStorage.setItem('nebulaMapSidebarWidth', String(curW));
  };
  sidebarResizer.addEventListener('pointerup', stopSidebarResize);
  sidebarResizer.addEventListener('pointercancel', stopSidebarResize);
}

/* --- Зум, смена геометрии, авто-раскладка, фокус --- */
document.getElementById('btn-layout-mode').addEventListener('click', () => {
  const idx = LAYOUT_MODES.findIndex(m => m.id === state.layoutMode);
  const next = LAYOUT_MODES[(idx + 1) % LAYOUT_MODES.length];
  state.layoutMode = next.id;
  document.getElementById('layout-mode-label').textContent = next.label;
  computeAutoLayout(state.nodes);
  renderGraph();
  fitToScreen(true);
  showToast(`Режим карты: ${next.label}`, 'info');
});

document.getElementById('btn-zoom-in').addEventListener('click', () => { state.zoom = Math.min(3.5, state.zoom * 1.2); applyCameraTransform(); });
document.getElementById('btn-zoom-out').addEventListener('click', () => { state.zoom = Math.max(0.06, state.zoom / 1.2); applyCameraTransform(); });
document.getElementById('btn-fit').addEventListener('click', () => fitToScreen(true));
document.getElementById('btn-auto-layout').addEventListener('click', () => {
  computeAutoLayout(state.nodes);
  renderGraph();
  fitToScreen(true);
  showToast('Раскладка выровнена', 'info');
});

document.getElementById('btn-export-png')?.addEventListener('click', exportGraphToPng);

focusBtn.addEventListener('click', () => {
  state.focusMode = !state.focusMode;
  focusBtn.className = state.focusMode
    ? 'glass-panel px-3 h-10 rounded-2xl text-xs font-medium flex items-center gap-2 transition border border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(94,203,255,0.16)]'
    : 'glass-panel px-3 h-10 rounded-2xl text-xs font-medium flex items-center gap-2 transition border border-white/10 text-slate-400';
  focusDot.className = state.focusMode ? 'w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#5ecbff]' : 'w-2 h-2 rounded-full bg-slate-500';
  updateHighlightStates();
});

/* --- Отправка формы чата (без перезагрузки страницы) --- */
function handleAgentSubmit() {
  const val = agentInput.value;
  if (!val.trim()) return;
  agentInput.value = '';
  sendAgentMessage(val);
}
document.getElementById('agent-send-btn').addEventListener('click', handleAgentSubmit);
agentInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleAgentSubmit();
  }
});
document.getElementById('btn-clear-chat').addEventListener('click', initAgentWelcome);

/* --- Быстрые R&D кнопки --- */
document.querySelectorAll('.quick-prompt-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.dataset.quick;
    if (type === 'security') {
      window.askAgentSecurityAudit();
    } else if (type === 'top-features') {
      sendAgentMessage('Проанализируй этот проект и выдели 5 самых сильных, топовых фишек в его архитектуре, UX или коде, которые делают его особенным.');
    } else if (type === 'adopt') {
      if (state.pinnedProject && state.pinnedProject.name !== state.projectName) {
        sendAgentMessage(`Сравни открытый проект «${state.projectName}» с моим закреплённым проектом «${state.pinnedProject.name}». Назови 4–5 конкретных фич, паттернов или библиотек, которые стоит перенять к нам: что именно забрать, в какие файлы моего проекта встроить и какую пользу это даст.`);
      } else {
        sendAgentMessage('Какие 4–5 лучших инженерных решений или паттернов из этого проекта стоит перенять в собственный продукт и как их проще всего адаптировать?');
      }
    } else if (type === 'market') {
      sendAgentMessage('Сделай анализ технологического стека и рыночной актуальности этого проекта: какие современные библиотеки он использует, в чём его конкурентные преимущества и слабые стороны?');
    } else if (type === 'overview') {
      sendAgentMessage('Сделай понятный обзор архитектуры этого проекта: слои, точки входа и основные потоки данных.');
    } else if (type === 'file') {
      if (state.selectedNodeId) window.askAgentAboutSelectedNode();
      else showToast('Сначала кликните на любой файл на карте', 'warn');
    } else if (type === 'edge') {
      if (state.selectedEdgeId) window.askAgentAboutSelectedEdge();
      else showToast('Кликните на любую линию связи между файлами', 'warn');
    }
  });
});