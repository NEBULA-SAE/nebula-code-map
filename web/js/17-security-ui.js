/* =========================================================================
   17-security-ui.js
   Security UI: сводка находок, полный скан репо, история коммитов, экспорт
   ========================================================================= */

function updateSecurityBadgeUI() {
  const btn = document.getElementById('btn-security-audit');
  const countEl = document.getElementById('security-audit-count');
  const total = state.securityFindings.length;
  const showAlways = state.sourceType === 'github';
  if (total > 0 || showAlways) {
    btn.classList.remove('hidden');
    btn.classList.add('flex');
    countEl.textContent = `Аудит: ${total}`;
  } else {
    btn.classList.add('hidden');
    btn.classList.remove('flex');
  }
}

function renderSecuritySummaryInInspector() {
  const list = state.securityFindings;
  inspectorEl.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-200 border border-rose-400/40">🛡️ НАЙДЕНО СЕКРЕТОВ: ${list.length}</span>
        <button onclick="renderInspector()" class="text-xs text-slate-400 hover:text-white">К обзору</button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed">Нажмите на файл, чтобы перейти к узлу на карте и открыть код.</p>
      <div class="space-y-2">
        ${list.map((f, idx) => `
          <div class="p-3 rounded-xl bg-slate-950/85 border border-rose-400/30 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-rose-300">${escapeHtml(f.title)}</span>
              <span class="px-1.5 py-0.5 rounded text-[9.5px] font-mono-code bg-rose-500/20 text-rose-200">${f.severity}</span>
            </div>
            <button onclick="jumpToNode('${escapeHtml(f.path)}', ${f.line})" class="text-left text-[11px] font-mono-code text-cyan-300 hover:underline break-all">
              📄 ${escapeHtml(f.path)} : строка ${f.line} ↗
            </button>
            <div class="flex items-start justify-between gap-2 bg-black/50 px-2.5 py-1.5 rounded-lg border border-white/10">
              <code class="text-[11px] font-mono-code text-amber-300 break-all select-text">${escapeHtml(f.raw)}</code>
              <button onclick="copySecretByIndex(${idx})" class="text-[10px] text-slate-300 hover:text-white shrink-0 px-2 py-0.5 rounded bg-white/10">Копировать</button>
            </div>
          </div>
        `).join('')}
      </div>
      ${state.sourceType === 'github' && state.repoMeta && state.repoMeta.allBlobs && state.repoMeta.allBlobs.length > state.repoMeta.scannedPaths.size ? `
      <button id="btn-scan-all-repo" onclick="scanAllRemainingRepoFiles()" class="w-full py-2 px-4 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-bold text-xs transition">
        🌐 Просканировать ВСЕ файлы репо (+${state.repoMeta.allBlobs.length - state.repoMeta.scannedPaths.size} шт.)
      </button>` : ''}
      ${state.sourceType === 'github' && state.repoMeta ? `
      <button id="btn-scan-git-history" onclick="scanGitHubCommitHistory()" class="w-full py-2 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold text-xs transition">
        🕰️ Проверить историю коммитов (последние 15)
      </button>` : ''}
      ${list.length > 0 ? `
      <div class="grid grid-cols-2 gap-2">
        <button onclick="exportSecurityFindings('txt')" class="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-bold text-xs transition">
          ⬇ Отчёт (.txt)
        </button>
        <button onclick="exportSecurityFindings('json')" class="py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-white/15 text-slate-200 font-bold text-xs transition">
          ⬇ Данные (.json)
        </button>
      </div>` : ''}
      <button onclick="askAgentSecurityAudit()" class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-violet-500 hover:from-rose-400 hover:to-violet-400 text-white font-bold text-xs transition">
        🤖 ИИ-Агент: разобрать риски и как исправить
      </button>
    </div>
  `;
}

window.copyNodeSecret = function(nodeId, sIdx) {
  const node = state.nodeMap.get(nodeId);
  if (node && node.secrets && node.secrets[sIdx]) {
    copyTextToClipboard(node.secrets[sIdx].raw);
  }
};

window.copySecretByIndex = function(idx) {
  const item = state.securityFindings[idx];
  if (item) copyTextToClipboard(item.raw);
};

window.exportSecurityFindings = function(format = 'txt') {
  const list = state.securityFindings || [];
  if (list.length === 0) {
    showToast('Нет находок для выгрузки', 'warn');
    return;
  }

  const safeName = (state.projectName || 'repo').replace(/[^a-zA-Z0-9а-яА-Я._-]+/g, '_').slice(0, 40);
  let content = '';
  let mime = 'text/plain;charset=utf-8';
  let ext = 'txt';

  if (format === 'json') {
    ext = 'json';
    mime = 'application/json;charset=utf-8';
    content = JSON.stringify({
      project: state.projectName,
      source: state.sourceType,
      url: state.repoMeta?.url || null,
      exportedAt: new Date().toISOString(),
      totalFindings: list.length,
      findings: list.map(f => ({
        file: f.path,
        line: f.line,
        severity: f.severity,
        category: f.category,
        title: f.title,
        value: f.raw,
        context: f.contextLine
      }))
    }, null, 2);
  } else {
    // Группируем находки по файлам для удобного чтения
    const byFile = new Map();
    for (const f of list) {
      if (!byFile.has(f.path)) byFile.set(f.path, []);
      byFile.get(f.path).push(f);
    }

    const lines = [
      `NEBULA Code Map v2 — ОТЧЁТ АУДИТА БЕЗОПАСНОСТИ`,
      `Проект: ${state.projectName}`,
      ...(state.repoMeta?.url ? [`URL: ${state.repoMeta.url}`] : []),
      `Дата: ${new Date().toLocaleString('ru-RU')}`,
      `Всего находок: ${list.length} (в ${byFile.size} файлах)`,
      `======================================================================`,
      ``
    ];

    for (const [filePath, items] of byFile.entries()) {
      lines.push(`ФАЙЛ: ${filePath} (находок: ${items.length})`);
      lines.push(`----------------------------------------------------------------------`);
      items.forEach((item, i) => {
        lines.push(`  ${i + 1}. [${item.severity}] ${item.title} (${item.category})`);
        lines.push(`     Строка:   ${item.line}`);
        lines.push(`     Значение: ${item.raw}`);
        if (item.contextLine) {
          lines.push(`     Контекст: ${item.contextLine}`);
        }
        lines.push(``);
      });
    }
    content = lines.join('\n');
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nebula-audit-${safeName}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Отчёт сохранён: nebula-audit-${safeName}.${ext} (${list.length} находок)`, 'success');
};

window.scanAllRemainingRepoFiles = async function() {
  if (!state.repoMeta || !state.repoMeta.allBlobs) return;
  const { owner, repo, branch, allBlobs, scannedPaths } = state.repoMeta;
  const remaining = allBlobs.filter(b => !scannedPaths.has(b.path));
  if (remaining.length === 0) {
    showToast('Все файлы репозитория уже просканированы', 'info');
    return;
  }

  const btn = document.getElementById('btn-scan-all-repo');
  if (btn) btn.disabled = true;

  const existingKeys = new Set(state.securityFindings.map(f => `${f.path}:${f.line}:${f.raw}`));
  let done = 0;
  let added = 0;
  const batchSize = 15;

  try {
    for (let i = 0; i < remaining.length; i += batchSize) {
      const batch = remaining.slice(i, i + batchSize);
      await Promise.all(batch.map(async (item) => {
        const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${item.path.split('/').map(encodeURIComponent).join('/')}`;
        try {
          const r = await fetch(rawUrl);
          if (r.ok) {
            const text = await r.text();
            const found = scanCodeForSecrets(item.path, text);
            for (const f of found) {
              const k = `${f.path}:${f.line}:${f.raw}`;
              if (!existingKeys.has(k)) {
                existingKeys.add(k);
                state.securityFindings.push(f);
                added++;
              }
            }
          }
        } catch (_) {}
        scannedPaths.add(item.path);
        done++;
      }));
      if (btn) btn.textContent = `⏳ Сканирую весь репо: ${done} / ${remaining.length} (найдено: +${added})`;
    }

    updateSecurityBadgeUI();
    renderSecuritySummaryInInspector();
    showToast(
      added > 0 ? `Полный скан завершён (${remaining.length} ф.): найдено ещё ${added} секретов!` : `Полный скан завершён (${remaining.length} ф.): новых секретов нет`,
      added > 0 ? 'warn' : 'success'
    );
  } catch (err) {
    showToast(`Ошибка полного скана: ${err.message}`, 'error');
    if (btn) btn.disabled = false;
  }
};

window.scanGitHubCommitHistory = async function() {
  if (!state.repoMeta) return;
  const { owner, repo } = state.repoMeta;
  const token = (localStorage.getItem(STORAGE.GITHUB_TOKEN) || '').trim();
  const headers = { 'Accept': 'application/vnd.github+json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const btn = document.getElementById('btn-scan-git-history');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Сканирую историю коммитов...'; }

  try {
    const listRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=15`, { headers });
    if (!listRes.ok) throw new Error(listRes.status === 403 ? 'Лимит GitHub API исчерпан — добавьте GitHub Token в ⚙' : `HTTP ${listRes.status}`);
    const commits = await listRes.json();

    const existingRaw = new Set(state.securityFindings.map(f => f.raw));
    let added = 0;

    for (let i = 0; i < commits.length; i += 5) {
      const batch = commits.slice(i, i + 5);
      await Promise.all(batch.map(async (c) => {
        try {
          const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits/${c.sha}`, { headers });
          if (!r.ok) return;
          const detail = await r.json();
          for (const f of (detail.files || [])) {
            if (!f.patch) continue;
            const found = scanCodeForSecrets(`${f.filename} [git:${c.sha.slice(0, 7)}]`, f.patch);
            for (const item of found) {
              if (!existingRaw.has(item.raw)) {
                existingRaw.add(item.raw);
                state.securityFindings.push(item);
                added++;
              }
            }
          }
        } catch (_) {}
      }));
    }

    updateSecurityBadgeUI();
    renderSecuritySummaryInInspector();
    showToast(added > 0 ? `В истории коммитов найдено ещё ${added} скрытых секретов!` : 'В последних 15 коммитах новых утечек не найдено', added > 0 ? 'warn' : 'success');
  } catch (err) {
    showToast(`Ошибка сканирования истории: ${err.message}`, 'error');
    if (btn) { btn.disabled = false; btn.textContent = '🕰️ Проверить историю коммитов (последние 15)'; }
  }
};

window.askAgentSecurityAudit = function() {
  switchTab('agent');
  sendAgentMessage('Проведи подробный аудит безопасности по всем найденным секретам и ключам в этом репозитории: оцени критичность каждой утечки, какие сервисы затронуты и напиши пошаговый план исправления (отзыв ключей + перенос в .env).');
};

document.getElementById('btn-security-audit').addEventListener('click', () => {
  clearSelection();
  if (window.innerWidth < 1024) rightSidebarEl.classList.remove('translate-x-full');
  switchTab('inspector');
  renderSecuritySummaryInInspector();
});