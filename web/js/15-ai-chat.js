/* =========================================================================
   15-ai-chat.js
   Чат с ИИ-Агентом: контекст проекта, markdown-рендер, сообщения, welcome
   ========================================================================= */

async function sendAgentMessage(text) {
  const clean = text.trim();
  if (!clean || state.isAiLoading) return;
  state.isAiLoading = true;
  document.getElementById('agent-send-btn').disabled = true;
  appendChatMessage('user', clean);
  showAiTypingIndicator();
  let streamBubbleEl = null;
  let lastRenderTs = 0;

  const handleStreamChunk = (partialText) => {
    const now = performance.now();
    if (now - lastRenderTs < 70) return;
    lastRenderTs = now;
    if (!streamBubbleEl) {
      removeAiTypingIndicator();
      streamBubbleEl = appendChatMessage('assistant', partialText);
    } else {
      const mdBox = streamBubbleEl.querySelector('.ai-markdown');
      if (mdBox) mdBox.innerHTML = renderSimpleMarkdown(partialText);
      agentMessagesEl.scrollTop = agentMessagesEl.scrollHeight;
    }
  };

  try {
    const historyBlock = state.chatHistory.slice(-6).map(m => `${m.role === 'user' ? 'Пользователь' : 'Архитектор'}: ${m.text.slice(0, 1200)}`).join('\n\n');
    const promptWithMemory = historyBlock
      ? `=== ИСТОРИЯ ДИАЛОГА ===\n${historyBlock}\n\n=== ТЕКУЩИЙ ВОПРОС ===\n${clean}`
      : clean;
    const { text: reply, sources } = await runSmartAgentPipeline(promptWithMemory, handleStreamChunk);
    state.chatHistory.push({ role: 'user', text: clean }, { role: 'assistant', text: reply });
    if (state.chatHistory.length > 12) state.chatHistory = state.chatHistory.slice(-12);
    removeAiTypingIndicator();
    if (streamBubbleEl) {
      streamBubbleEl.remove();
    }
    appendChatMessage('assistant', reply, sources);
  } catch (err) {
    if (streamBubbleEl) streamBubbleEl.remove();
    removeAiTypingIndicator();
    appendChatMessage(
      'assistant',
      `Не удалось получить ответ (**${err.message}**).\n\nОткройте настройки ⚙, добавьте ключи (**Groq / Gemini / OpenRouter / Cerebras / Mistral**) и нажмите **Сохранить**.`
    );
  } finally {
    state.isAiLoading = false;
    document.getElementById('agent-send-btn').disabled = false;
  }
}

function updateAgentContextLabel() {
  const dualTag = state.pinnedProject && state.pinnedProject.name !== state.projectName
    ? ` + Мой проект`
    : '';

  if (state.selectedEdgeId) {
    const edge = state.edges.find(e => e.id === state.selectedEdgeId);
    if (edge) {
      agentContextLabelEl.textContent = `Связка: ${state.nodeMap.get(edge.source)?.name} → ${state.nodeMap.get(edge.target)?.name}${dualTag}`;
      return;
    }
  }
  if (state.selectedNodeId) {
    const node = state.nodeMap.get(state.selectedNodeId);
    if (node) {
      agentContextLabelEl.textContent = `Файл: ${node.name}${dualTag}`;
      return;
    }
  }
  agentContextLabelEl.textContent = `Карта: ${state.projectName} (${state.nodes.length} ф.)${dualTag}`;
}

function buildProjectContextForAI() {
  const filesSummary = state.nodes.slice(0, 100).map(n => {
    const exp = n.exports.length ? ` [exports: ${n.exports.slice(0, 6).join(', ')}]` : '';
    return `- ${n.path} (${n.category}, ${n.lines}L)${exp}`;
  }).join('\n');

  const edgesSummary = state.edges.slice(0, 120).map(e => `- ${e.source} -> ${e.target} (${e.symbols.slice(0, 4).join(', ')})`).join('\n');

  // Подмешиваем README.md, package.json и дополнительные релевантные файлы
  let keyMetaDocs = '';
  const readmeNode = state.nodes.find(n => n.name.toLowerCase() === 'readme.md');
  const pkgNode = state.nodes.find(n => n.name.toLowerCase() === 'package.json' || n.name.toLowerCase() === 'cargo.toml');
  if (readmeNode) keyMetaDocs += `\n--- README.md ---\n${readmeNode.code.slice(0, 5000)}\n`;
  if (pkgNode) keyMetaDocs += `\n--- ${pkgNode.name} ---\n${pkgNode.code.slice(0, 3500)}\n`;

  let focusedCode = '';
  if (state.selectedEdgeId) {
    const edge = state.edges.find(e => e.id === state.selectedEdgeId);
    if (edge) {
      const src = state.nodeMap.get(edge.source);
      const tgt = state.nodeMap.get(edge.target);
      focusedCode = `\n=== ВЫБРАННАЯ СВЯЗКА: ${edge.source} -> ${edge.target} ===\n--- ${src?.path} ---\n${(src?.code || '').slice(0, 14000)}\n--- ${tgt?.path} ---\n${(tgt?.code || '').slice(0, 14000)}`;
    }
  } else if (state.selectedNodeId) {
    const node = state.nodeMap.get(state.selectedNodeId);
    if (node) {
      focusedCode = `\n=== ВЫБРАННЫЙ ФАЙЛ: ${node.path} ===\n${(node.code || '').slice(0, 24000)}`;
    }
  }

  let myProjectBlock = '';
  if (state.pinnedProject && state.pinnedProject.name !== state.projectName) {
    myProjectBlock = `\n==============================\n=== ПАСПОРТ МОЕГО ПРОЕКТА (КУДА ВНЕДРЯЕМ ИДЕИ) ===\n${state.pinnedProject.passportText.slice(0, 9000)}\n==============================\n`;
  }

  const securitySummary = state.securityFindings.length > 0
    ? `\n=== ОТЧЁТ SECRET SCANNER (НАЙДЕНЫ ПОТЕНЦИАЛЬНЫЕ УТЕЧКИ: ${state.securityFindings.length}) ===\n` +
      state.securityFindings.slice(0, 40).map(s => `- [${s.severity}] ${s.title} в файле ${s.path}:${s.line} (значение: ${s.masked})`).join('\n')
    : '\n=== ОТЧЁТ SECRET SCANNER ===\nЯвных утечек ключей и паролей не обнаружено.';

  const cyclesSummary = state.circularDeps?.length
    ? `\n=== ЦИКЛИЧЕСКИЕ ЗАВИСИМОСТИ (${state.circularDeps.length}) ===\n` + state.circularDeps.slice(0, 10).map(c => `- ${c.join(' -> ')}`).join('\n')
    : '';

  return `${myProjectBlock}=== ТЕКУЩИЙ ПРОЕКТ НА КАРТЕ (${state.sourceType.toUpperCase()}): ${state.projectName} ===
Всего файлов: ${state.totalScannedFiles || state.nodes.length} (на карте: ${state.nodes.length}), связей: ${state.edges.length}
${keyMetaDocs}${securitySummary}${cyclesSummary}
=== КАРТА ФАЙЛОВ ===
${filesSummary}

=== ГРАФ ЗАВИСИМОСТЕЙ ===
${edgesSummary || 'Связи не обнаружены'}
${focusedCode}`;
}

function renderSimpleMarkdown(md) {
  const codeBlocks = [];
  const inlineCodes = [];
  let raw = String(md || '').replace(/\r\n/g, '\n');

  // 1. Вырезаем многострочные блоки кода ДО экранирования и разбора таблиц
  raw = raw.replace(/```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push({ lang: (lang || 'code').toLowerCase(), code: code.replace(/^\n|\n$/g, '') });
    return `\n@@CODEBLOCK_${idx}@@\n`;
  });

  // 2. Вырезаем inline-код, чтобы символы "|" внутри `a | b` не ломали таблицы
  raw = raw.replace(/`([^`\n]+)`/g, (_, code) => {
    const idx = inlineCodes.length;
    inlineCodes.push(code);
    return `@@INLINECODE_${idx}@@`;
  });

  let html = escapeHtml(raw);

  // 3. Таблицы Markdown (с поддержкой <br> внутри ячеек)
  html = html.replace(/(?:^|\n)((?:\|.*\|(?:\n|$))+)/g, (match, block) => {
    const rows = block.trim().split('\n').filter(Boolean);
    if (rows.length < 2 || !rows[1].includes('---')) return match;
    const parse = r => r.replace(/^\||\|$/g, '').split('|').map(c =>
      c.trim().replace(/&lt;br\s*\/?&gt;/gi, '<br>')
    );
    const head = parse(rows[0]);
    const body = rows.slice(2).map(parse);
    return `\n<div class="overflow-x-auto"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>\n`;
  });

  // 4. Заголовки, разделители, цитаты, списки
  html = html.replace(/^---$/gm, '<hr class="my-2.5 border-white/10">');
  html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');
  html = html.replace(/^&gt;\s+(.+)$/gm, '<blockquote>$1</blockquote>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(?:^|\n)((?:[-*]\s+.+(?:\n|$))+)/g, (_, b) =>
    `\n<ul>${b.trim().split('\n').map(l => `<li>${l.replace(/^[-*]\s+/, '')}</li>`).join('')}</ul>\n`
  );
  html = html.replace(/(?:^|\n)((?:\d+\.\s+.+(?:\n|$))+)/g, (_, b) =>
    `\n<ol>${b.trim().split('\n').map(l => `<li>${l.replace(/^\d+\.\s+/, '')}</li>`).join('')}</ol>\n`
  );

  // 5. Абзацы
  const parts = html.split(/(@@CODEBLOCK_\d+@@|<ul>[\s\S]*?<\/ul>|<ol>[\s\S]*?<\/ol>|<h[1-3]>[\s\S]*?<\/h[1-3]>|<div class="overflow-x-auto">[\s\S]*?<\/div>|<blockquote>[\s\S]*?<\/blockquote>|<hr[^>]*>)/g);
  html = parts.map(p => {
    if (!p) return '';
    if (p.startsWith('<') || p.startsWith('@@CODEBLOCK_')) return p;
    return p.trim().split(/\n\n+/).map(para => para.trim() ? `<p>${para.replace(/\n/g, '<br>')}</p>` : '').join('');
  }).join('');

  // 6. Возвращаем inline-код и отдельные окна для блоков кода с кнопкой копирования
  html = html.replace(/@@INLINECODE_(\d+)@@/g, (_, idx) => `<code>${escapeHtml(inlineCodes[Number(idx)] || '')}</code>`);
  html = html.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => {
    const blk = codeBlocks[Number(idx)];
    if (!blk) return '';
    const encoded = encodeURIComponent(blk.code);
    return `
      <div class="code-block-wrap">
        <div class="code-block-header">
          <span class="font-mono-code uppercase tracking-wider">${escapeHtml(blk.lang)}</span>
          <button type="button" class="code-copy-btn" data-copy-code="${encoded}">Копировать</button>
        </div>
        <pre><code>${escapeHtml(blk.code)}</code></pre>
      </div>
    `;
  });

  return html;
}

// Копирование кода по клику на кнопку внутри окна кода
agentMessagesEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-copy-code]');
  if (!btn) return;
  copyTextToClipboard(decodeURIComponent(btn.dataset.copyCode));
  const oldText = btn.textContent;
  btn.textContent = 'Скопировано ✓';
  setTimeout(() => { btn.textContent = oldText; }, 1400);
});

function appendChatMessage(role, content, sources = []) {
  const wrap = document.createElement('div');
  if (role === 'user') {
    wrap.className = 'flex justify-end';
    wrap.innerHTML = `<div class="max-w-[88%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-cyan-500/20 border border-cyan-400/35 text-xs sm:text-[13px] text-cyan-50 select-text leading-relaxed">${escapeHtml(content)}</div>`;
  } else {
    wrap.className = 'flex justify-start';
    const sourcesHtml = sources.length > 0 ? `
      <div class="mt-2.5 pt-2 border-t border-white/10">
        <div class="text-[10px] font-semibold text-slate-400 mb-1">Источники из интернета:</div>
        <div class="flex flex-wrap gap-1.5">
          ${sources.slice(0, 4).map(s => `<a href="${escapeHtml(s.uri)}" target="_blank" rel="noopener noreferrer" class="text-[10px] px-2 py-0.5 rounded-md bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border border-white/10 truncate max-w-[180px]">↗ ${escapeHtml(s.title)}</a>`).join('')}
        </div>
      </div>` : '';
    wrap.innerHTML = `
      <div class="max-w-[96%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-slate-900/90 border border-white/10 shadow-lg">
        <div class="flex items-center gap-1.5 mb-1.5">
          <span class="w-4 h-4 rounded-md bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center text-[9px] text-slate-950 font-black">N</span>
          <span class="text-[11px] font-bold text-slate-200">NEBULA R&D Архитектор</span>
        </div>
        <div class="ai-markdown">${renderSimpleMarkdown(content)}</div>
        ${sourcesHtml}
      </div>`;
  }
  agentMessagesEl.appendChild(wrap);
  agentMessagesEl.scrollTop = agentMessagesEl.scrollHeight;
  return wrap;
}

function showAiTypingIndicator() {
  const el = document.createElement('div');
  el.id = 'ai-typing-indicator';
  el.className = 'flex justify-start';
  el.innerHTML = `<div class="px-4 py-3 rounded-2xl rounded-tl-sm bg-slate-900/90 border border-white/10 flex items-center gap-2"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div><span class="text-[11px] text-slate-400 ml-1">Анализирую архитектуру...</span></div>`;
  agentMessagesEl.appendChild(el);
  agentMessagesEl.scrollTop = agentMessagesEl.scrollHeight;
}

function removeAiTypingIndicator() {
  document.getElementById('ai-typing-indicator')?.remove();
}

function initAgentWelcome() {
  state.chatHistory = [];
  agentMessagesEl.innerHTML = '';
  const dualNote = state.pinnedProject && state.pinnedProject.name !== state.projectName
    ? `\n\n📌 **Режим сравнения активен!** Я вижу и открытый проект **${state.projectName}**, и ваш закреплённый проект **${state.pinnedProject.name}**. Нажмите **«💡 Что перенять к нам»** для R&D-разбора.`
    : `\n\nВы можете закрепить свой проект кнопкой **📌**, а затем загрузить любой чужой репозиторий через **GitHub**, чтобы сравнивать их и забирать лучшие идеи.`;
  appendChatMessage(
    'assistant',
    `Привет! На карте загружен проект **${state.projectName}** (${state.nodes.length} файлов, ${state.edges.length} связей).${dualNote}`
  );
}