/* =========================================================================
   12-my-project.js
   Двойной контекст: закрепление «Моего проекта» и паспорт для сравнения
   ========================================================================= */

function buildCompactPassport(projectName, nodes, edges) {
  const catCounts = {};
  nodes.forEach(n => { catCounts[n.category] = (catCounts[n.category] || 0) + 1; });

  const topHubs = [...nodes]
    .sort((a, b) => (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length))
    .slice(0, 15)
    .map(n => `- ${n.path} (${n.category}, ${n.lines}L, exports: ${n.exports.slice(0, 6).join(', ') || 'нет'})`)
    .join('\n');

  const allFilesCompact = nodes.slice(0, 90).map(n => n.path).join(', ');
  const keyEdges = edges.slice(0, 45).map(e => `${e.source} -> ${e.target}`).join('; ');

  return `НАЗВАНИЕ МОЕГО ПРОЕКТА: ${projectName}
Файлов: ${nodes.length}, связей: ${edges.length}
Категории: ${Object.entries(catCounts).map(([k, v]) => `${k}:${v}`).join(', ')}
Ключевые узлы и экспорты:
${topHubs}
Список файлов: ${allFilesCompact}
Основные связи: ${keyEdges}`;
}

function pinCurrentAsMyProject() {
  if (state.nodes.length === 0) return;
  const passport = {
    name: state.projectName,
    fileCount: state.nodes.length,
    edgeCount: state.edges.length,
    pinnedAt: new Date().toISOString(),
    passportText: buildCompactPassport(state.projectName, state.nodes, state.edges)
  };
  state.pinnedProject = passport;
  try {
    localStorage.setItem(STORAGE.MY_PROJECT, JSON.stringify(passport));
  } catch (_) {}
  renderPinnedProjectUI();
  updateAgentContextLabel();
  showToast(`«${passport.name}» закреплён как Мой проект! Теперь загрузите любой репо с GitHub для сравнения.`, 'success');
}

function unpinMyProject() {
  state.pinnedProject = null;
  localStorage.removeItem(STORAGE.MY_PROJECT);
  renderPinnedProjectUI();
  updateAgentContextLabel();
  showToast('Закреплённый проект сброшен', 'info');
}

function loadPinnedProjectFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE.MY_PROJECT);
    if (raw) state.pinnedProject = JSON.parse(raw);
  } catch (_) {}
  renderPinnedProjectUI();
}

function renderPinnedProjectUI() {
  const pill = document.getElementById('pinned-project-pill');
  const nameEl = document.getElementById('pinned-project-name');
  if (state.pinnedProject) {
    pill.classList.remove('hidden');
    nameEl.textContent = state.pinnedProject.name;
  } else {
    pill.classList.add('hidden');
  }
}