/* =========================================================================
   10-inspector.js
   Выделение узла/связки + рендер инспектора (edge / node / overview)
   ========================================================================= */

function selectNode(nodeId) {
  state.selectedNodeId = nodeId;
  state.selectedEdgeId = null;
  updateHighlightStates();
  renderInspector();
  updateAgentContextLabel();
  if (window.innerWidth < 1024) rightSidebarEl.classList.remove('translate-x-full');
}

function selectEdge(edgeId) {
  state.selectedEdgeId = edgeId;
  state.selectedNodeId = null;
  updateHighlightStates();
  renderInspector();
  updateAgentContextLabel();
  if (window.innerWidth < 1024) rightSidebarEl.classList.remove('translate-x-full');
}

function clearSelection() {
  if (!state.selectedNodeId && !state.selectedEdgeId) return;
  state.selectedNodeId = null;
  state.selectedEdgeId = null;
  updateHighlightStates();
  renderInspector();
  updateAgentContextLabel();
}

function renderInspector() {
  if (state.selectedEdgeId) {
    const edge = state.edges.find(e => e.id === state.selectedEdgeId);
    if (!edge) return;
    const src = state.nodeMap.get(edge.source);
    const tgt = state.nodeMap.get(edge.target);
    const srcCat = CATEGORIES[src?.category] || CATEGORIES.core;
    const tgtCat = CATEGORIES[tgt?.category] || CATEGORIES.core;

    inspectorEl.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">⇄ ВЫБРАНА СВЯЗКА</span>
          <button onclick="clearSelection()" class="text-xs text-slate-400 hover:text-white">Сбросить</button>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 space-y-2.5">
          <button onclick="jumpToNode('${escapeHtml(src.id)}')" class="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[10px] uppercase text-slate-400">Источник</div>
              <div class="font-bold text-xs text-white truncate">${escapeHtml(src.name)}</div>
              <div class="text-[10px] font-mono-code text-slate-400 truncate">${escapeHtml(src.path)}</div>
            </div>
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${srcCat.color}"></span>
          </button>
          <div class="flex items-center justify-center text-cyan-400 text-xs font-mono-code">↓ ${escapeHtml(edge.reason)}</div>
          <button onclick="jumpToNode('${escapeHtml(tgt.id)}')" class="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[10px] uppercase text-slate-400">Цель</div>
              <div class="font-bold text-xs text-white truncate">${escapeHtml(tgt.name)}</div>
              <div class="text-[10px] font-mono-code text-slate-400 truncate">${escapeHtml(tgt.path)}</div>
            </div>
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${tgtCat.color}"></span>
          </button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${edge.symbols.map(s => `<span class="px-2 py-1 rounded-lg text-[11px] font-mono-code bg-violet-500/15 text-violet-200 border border-violet-400/25">${escapeHtml(s)}</span>`).join('')}
        </div>
        <button onclick="askAgentAboutSelectedEdge()" class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-xs transition">✨ Агент: объясни эту связку</button>
      </div>
    `;
    return;
  }

  if (state.selectedNodeId) {
    const node = state.nodeMap.get(state.selectedNodeId);
    if (!node) return;
    const cat = CATEGORIES[node.category] || CATEGORIES.core;
    const secretLinesSet = new Set((node.secrets || []).map(s => s.line));
    const rawLines = (node.code || '').split(/\r?\n/);
    const maxPreviewLines = 1500;
    const slicedCode = rawLines.slice(0, maxPreviewLines).join('\n');

    let highlightedLines = null;
    if (window.hljs && slicedCode.length < 120000) {
      const ext = (node.name.split('.').pop() || '').toLowerCase();
      const langMap = { ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript', py: 'python', rs: 'rust', css: 'css', scss: 'scss', html: 'xml', xml: 'xml', json: 'json', yml: 'yaml', yaml: 'yaml', sh: 'bash', md: 'markdown', sql: 'sql' };
      try {
        const lang = langMap[ext];
        const res = lang && hljs.getLanguage(lang)
          ? hljs.highlight(slicedCode, { language: lang, ignoreIllegals: true })
          : hljs.highlightAuto(slicedCode);
        highlightedLines = res.value.split('\n');
      } catch (_) {}
    }

    const numberedCodeHtml = rawLines.slice(0, maxPreviewLines).map((ln, idx) => {
      const num = idx + 1;
      const isSec = secretLinesSet.has(num);
      const lineHtml = highlightedLines ? (highlightedLines[idx] ?? escapeHtml(ln)) : escapeHtml(ln);
      return `<div id="code-line-${num}" class="code-line${isSec ? ' has-secret-line' : ''}"><span class="code-line-num">${num}</span><span class="code-line-text">${lineHtml || ' '}</span></div>`;
    }).join('') + (rawLines.length > maxPreviewLines ? `<div class="code-line text-slate-500">... ещё ${rawLines.length - maxPreviewLines} строк ...</div>` : '');

    inspectorEl.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold mb-1.5" style="background:${cat.color}22; color:${cat.color}; border: 1px solid ${cat.color}44;">
              <span>${cat.icon}</span> ${cat.label}
            </div>
            <h2 class="text-base font-extrabold text-white break-all leading-tight">${escapeHtml(node.name)}</h2>
            <div class="text-[11px] font-mono-code text-slate-400 break-all mt-0.5">${escapeHtml(node.path)}</div>
          </div>
          <button onclick="clearSelection()" class="text-slate-400 hover:text-white p-1 shrink-0">✕</button>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div class="p-2.5 rounded-xl bg-slate-950/60 border border-white/10 text-center">
            <div class="text-sm font-bold text-white font-mono-code">${node.lines}</div>
            <div class="text-[10px] text-slate-400">Строк</div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-950/60 border border-white/10 text-center">
            <div class="text-sm font-bold text-cyan-300 font-mono-code">${node.inEdges.length}</div>
            <div class="text-[10px] text-slate-400">Входящих</div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-950/60 border border-white/10 text-center">
            <div class="text-sm font-bold text-emerald-300 font-mono-code">${node.outEdges.length}</div>
            <div class="text-[10px] text-slate-400">Импортов</div>
          </div>
        </div>

        ${node.secrets && node.secrets.length > 0 ? `
        <div class="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 space-y-2">
          <div class="text-[11px] font-bold text-rose-200 flex items-center justify-between">
            <span>🛡️ Найдены секреты (${node.secrets.length})</span>
            <span class="text-[10px] font-normal text-rose-300/80">клик → к строке</span>
          </div>
          <div class="space-y-1.5">
            ${node.secrets.map((s, sIdx) => `
              <div onclick="highlightCodeLine(${s.line})" class="p-2 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-white/10 hover:border-amber-400/50 space-y-1 cursor-pointer transition">
                <div class="flex items-center justify-between text-[10.5px]">
                  <span class="font-semibold text-rose-300">${escapeHtml(s.title)}</span>
                  <span class="font-mono-code text-cyan-300">↗ стр. ${s.line}</span>
                </div>
                <div class="flex items-start justify-between gap-2">
                  <code class="text-[11px] font-mono-code text-amber-300 break-all select-text">${escapeHtml(s.raw)}</code>
                  <button onclick="event.stopPropagation(); copyNodeSecret('${escapeHtml(node.id)}', ${sIdx})" class="text-[10px] text-cyan-300 hover:text-white px-1.5 py-0.5 rounded bg-white/10 shrink-0">Копировать</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>` : ''}

        <div class="grid grid-cols-2 gap-2">
          <button onclick="askAgentAboutSelectedNode()" class="py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-xs transition">✨ R&D Агент</button>
          <button id="btn-file-git-history" onclick="loadSelectedFileGitHistory()" class="py-2.5 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-slate-200 font-semibold text-xs transition">🕰️ Git-история</button>
        </div>
        <div id="file-git-history-box" class="hidden p-3 rounded-xl bg-slate-950/75 border border-white/10 space-y-2"></div>
        ${node.exports.length > 0 ? `
        <div class="space-y-1.5">
          <div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Экспорты / функции</div>
          <div class="flex flex-wrap gap-1.5">
            ${node.exports.map(fn => `<span class="px-2 py-0.5 rounded-lg text-[11px] font-mono-code bg-emerald-500/12 text-emerald-300 border border-emerald-400/25">ƒ ${escapeHtml(fn)}</span>`).join('')}
          </div>
        </div>` : ''}

        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Код файла</span>
            <button onclick="copySelectedCode()" class="text-[11px] text-cyan-300 hover:text-cyan-200 transition">Копировать</button>
          </div>
          <div id="inspector-code-viewer" class="py-2 rounded-xl bg-slate-950/95 border border-white/10 text-[11px] font-mono-code overflow-auto max-h-80 select-text leading-relaxed">${numberedCodeHtml}</div>
        </div>
      </div>
    `;
    return;
  }

  const totalLines = state.nodes.reduce((sum, n) => sum + n.lines, 0);
  const topHubs = [...state.nodes]
    .sort((a, b) => (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length))
    .slice(0, 5);

  const repoCard = state.sourceType === 'github' && state.repoMeta ? `
    <div class="p-3 rounded-xl bg-violet-500/10 border border-violet-400/30 space-y-1.5">
      <div class="flex items-center justify-between gap-2">
        <a href="${escapeHtml(state.repoMeta.url)}" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-violet-200 hover:underline truncate">↗ ${escapeHtml(state.repoMeta.owner)}/${escapeHtml(state.repoMeta.repo)}</a>
        <span class="text-[10.5px] font-mono-code text-amber-300 shrink-0">★ ${state.repoMeta.stars.toLocaleString('ru-RU')}</span>
      </div>
      ${state.repoMeta.description ? `<p class="text-[11px] text-slate-300 leading-relaxed">${escapeHtml(state.repoMeta.description)}</p>` : ''}
    </div>
  ` : '';

  inspectorEl.innerHTML = `
    <div class="space-y-4">
      <div class="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/10 via-slate-900/80 to-violet-500/10 border border-white/10 space-y-2">
        <div class="text-xs font-bold text-cyan-300">${escapeHtml(state.projectName)}</div>
        <p class="text-xs text-slate-300 leading-relaxed">
          Загрузите свой <strong class="text-white">Repomix</strong> и нажмите <strong class="text-emerald-300">📌 Закрепить как Мой проект</strong>, а затем откройте любой чужой репозиторий через <strong class="text-violet-300">GitHub</strong> для R&D-сравнения.
        </p>
      </div>

      ${repoCard}

      <div class="grid grid-cols-3 gap-2">
        <div class="p-3 rounded-xl bg-slate-950/60 border border-white/10 text-center">
          <div class="text-base font-extrabold text-white font-mono-code">${state.nodes.length}</div>
          <div class="text-[10px] text-slate-400">Файлов</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-950/60 border border-white/10 text-center">
          <div class="text-base font-extrabold text-cyan-300 font-mono-code">${state.edges.length}</div>
          <div class="text-[10px] text-slate-400">Связей</div>
        </div>
        <div class="p-3 rounded-xl bg-slate-950/60 border border-white/10 text-center">
          <div class="text-base font-extrabold text-emerald-300 font-mono-code">${totalLines.toLocaleString('ru-RU')}</div>
          <div class="text-[10px] text-slate-400">Строк кода</div>
        </div>
      </div>

      <div class="space-y-2">
        <div class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Ключевые узлы архитектуры</div>
        <div class="space-y-1.5">
          ${topHubs.map(n => {
            const c = CATEGORIES[n.category] || CATEGORIES.core;
            return `
              <button onclick="jumpToNode('${escapeHtml(n.id)}')" class="w-full p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center justify-between gap-2 text-left">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-white truncate">${escapeHtml(n.name)}</div>
                  <div class="text-[10px] font-mono-code text-slate-400 truncate">${escapeHtml(n.path)}</div>
                </div>
                <span class="px-2 py-0.5 rounded-lg text-[10px] font-mono-code shrink-0" style="background:${c.color}20; color:${c.color}">⇄ ${n.inEdges.length + n.outEdges.length}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <button onclick="switchTab('agent')" class="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2 transition">
        <span>🤖 Открыть R&D ИИ-Агента</span>
      </button>
    </div>
  `;
}

window.highlightCodeLine = function(lineNum) {
  const lineEl = document.getElementById(`code-line-${lineNum}`);
  if (!lineEl) return;
  lineEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  lineEl.classList.remove('flash-highlight');
  void lineEl.offsetWidth; // перезапуск анимации
  lineEl.classList.add('flash-highlight');
};

window.jumpToNode = function(nodeId, targetLine = null) {
  const node = state.nodeMap.get(nodeId);
  if (!node) return;
  if (!state.activeCategories.has(node.category)) {
    state.activeCategories.add(node.category);
    renderCategoryFilters();
    renderGraph();
  }
  selectNode(nodeId);
  flyToNode(nodeId);
  if (targetLine) {
    setTimeout(() => window.highlightCodeLine(targetLine), 80);
  }
};
window.selectEdge = selectEdge;
window.clearSelection = clearSelection;
window.copySelectedCode = function() {
  const node = state.nodeMap.get(state.selectedNodeId);
  if (node) copyTextToClipboard(node.code);
};

function renderNebulaProjectInfoInInspector() {
  state.selectedNodeId = null;
  state.selectedEdgeId = null;
  updateHighlightStates();
  updateAgentContextLabel();

  inspectorEl.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/40">
          NEBULA CODE MAP • ОСНОВНОЙ ПРОЕКТ
        </span>
        <button onclick="renderInspector()" class="text-xs text-slate-400 hover:text-white">К обзору</button>
      </div>

      <div class="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 space-y-2.5 select-text">
        <div class="text-[10px] font-mono-code uppercase text-cyan-300">Текущий инструмент</div>
        <p class="text-xs text-slate-300 leading-relaxed">
          <strong class="text-white">NEBULA Code Map</strong> — интерактивная карта архитектуры, сканер связей и R&amp;D-помощник. Главный акцент экосистемы — на основном продукте <strong class="text-white">NEBULA Oracle Terminal</strong>.
        </p>
        <div class="nebula-billboard-pill">
          <img src="banner-4.jpg" alt="Билборд NEBULA Code Map" class="nebula-billboard-img" onerror="this.style.display='none'" />
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-slate-950/80 border border-rose-500/35 space-y-3 select-text">
        <div class="flex items-center gap-2.5">
          <span class="nebula-logo-ring" style="width:36px;height:36px;">
            <img src="titlebar-logo1.png" alt="NEBULA Oracle Terminal" class="nebula-logo-img" onerror="this.style.display='none'" />
          </span>
          <div class="min-w-0">
            <div class="text-[10px] font-mono-code uppercase text-rose-300">Основной проект</div>
            <div class="text-xs font-extrabold text-white truncate">NEBULA Oracle Terminal</div>
          </div>
        </div>
        <p class="text-xs text-slate-300 leading-relaxed">
          Паспорт основного проекта <strong class="text-white">NEBULA Oracle Terminal</strong> (Web, Android, Windows). Все релизы программ доступны для скачивания в боте:
          <a href="https://t.me/NebulaTerminalBot" target="_blank" rel="noopener noreferrer" class="text-cyan-300 underline font-mono-code">https://t.me/NebulaTerminalBot</a>.
        </p>
        <div class="nebula-billboard-pill">
          <div id="nebula-inspector-slider" class="nebula-billboard-slider">
            <img src="banner-1.jpg" alt="Билборд NEBULA Oracle Terminal 1" class="nebula-slide-img is-active" onerror="this.style.display='none'" />
            <img src="banner-2.jpg" alt="Билборд NEBULA Oracle Terminal 2" class="nebula-slide-img" onerror="this.style.display='none'" />
            <div class="nebula-slider-dots">
              <button type="button" class="nebula-slider-dot is-active" data-slide-to="0" title="Слайд 1"></button>
              <button type="button" class="nebula-slider-dot" data-slide-to="1" title="Слайд 2"></button>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 py-1">
        <div class="flex-grow border-t border-rose-500/35"></div>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono-code uppercase bg-rose-500/15 text-rose-300 border border-rose-500/35">
          Дополнительные проекты
        </span>
        <div class="flex-grow border-t border-rose-500/35"></div>
      </div>

      <div id="inspector-additional-projects" class="p-3.5 rounded-2xl bg-slate-950/60 border border-dashed border-white/15 space-y-2">
        <div class="text-xs font-bold text-white">Блок дополнительных проектов</div>
        <p class="text-[11px] text-slate-400 leading-relaxed">
          Зарезервировано под билборды и файлы дополнительных проектов.
        </p>
      </div>
    </div>
  `;
}
window.renderNebulaProjectInfoInInspector = renderNebulaProjectInfoInInspector;
window.askAgentAboutSelectedNode = function() {
  const node = state.nodeMap.get(state.selectedNodeId);
  if (!node) return;
  switchTab('agent');
  sendAgentMessage(`Объясни роль файла \`${node.path}\`: за что он отвечает, какие ключевые функции в нём есть и что полезного из него можно перенять?`);
};
window.askAgentAboutSelectedEdge = function() {
  const edge = state.edges.find(e => e.id === state.selectedEdgeId);
  if (!edge) return;
  switchTab('agent');
  sendAgentMessage(`Объясни связку между \`${edge.source}\` и \`${edge.target}\` (${edge.symbols.join(', ')}): зачем они связаны и как устроен поток данных?`);
};

window.loadSelectedFileGitHistory = async function() {
  const node = state.nodeMap.get(state.selectedNodeId);
  const box = document.getElementById('file-git-history-box');
  if (!node || !box) return;

  box.classList.remove('hidden');
  box.innerHTML = `<div class="text-[11px] text-slate-400">⏳ Загружаю историю изменений...</div>`;

  try {
    let commits = [];

    if (state.sourceType === 'github' && state.repoMeta) {
      const { owner, repo } = state.repoMeta;
      const token = (localStorage.getItem(STORAGE.GITHUB_TOKEN) || '').trim();
      const headers = { 'Accept': 'application/vnd.github+json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const url = `https://api.github.com/repos/${owner}/${repo}/commits?path=${encodeURIComponent(node.path)}&per_page=8`;
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(res.status === 403 ? 'Лимит GitHub API — добавьте токен в ⚙' : `HTTP ${res.status}`);
      const data = await res.json();
      commits = (data || []).map(c => ({
        sha: (c.sha || '').slice(0, 7),
        author: c.commit?.author?.name || c.author?.login || 'unknown',
        date: (c.commit?.author?.date || '').slice(0, 10),
        message: (c.commit?.message || '').split('\n')[0]
      }));
    } else if (window.eel && typeof window.eel.get_file_git_history_pc === 'function') {
      const res = await window.eel.get_file_git_history_pc(node.path, 8)();
      if (!res || !res.ok) throw new Error(res?.error || 'Git-история недоступна');
      commits = res.commits || [];
    } else {
      throw new Error('Git-история доступна для GitHub-репозиториев и локальных Git-папок через app.py');
    }

    if (commits.length === 0) {
      box.innerHTML = `<div class="text-[11px] text-slate-400">Коммиты по этому файлу не найдены.</div>`;
      return;
    }

    box.innerHTML = `
      <div class="text-[10.5px] font-bold text-cyan-300 uppercase tracking-wider">Последние изменения (${commits.length})</div>
      <div class="space-y-1.5 max-h-52 overflow-y-auto pr-1">
        ${commits.map(c => `
          <div class="p-2 rounded-lg bg-white/5 border border-white/5 space-y-0.5">
            <div class="flex items-center justify-between gap-2 text-[10px]">
              <span class="font-semibold text-violet-300 truncate">${escapeHtml(c.author)}</span>
              <span class="font-mono-code text-slate-400 shrink-0">${escapeHtml(c.date)} • ${escapeHtml(c.sha)}</span>
            </div>
            <div class="text-[11px] text-slate-200 leading-snug">${escapeHtml(c.message)}</div>
          </div>
        `).join('')}
      </div>
    `;
  } catch (err) {
    box.innerHTML = `<div class="text-[11px] text-rose-300">${escapeHtml(err.message)}</div>`;
  }
};