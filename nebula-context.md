This file is a merged representation of a subset of the codebase, containing specifically included files, combined into a single document by Repomix.

<file_summary>
This section contains a summary of this file.

<purpose>
This file contains a packed representation of a subset of the repository's contents that is considered the most important context.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.
</purpose>

<file_format>
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  - File path as an attribute
  - Full contents of the file
</file_format>

<usage_guidelines>
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.
</usage_guidelines>

<notes>
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Only files matching these patterns are included: web/**/*.js, web/**/*.css, web/**/*.html, app.py
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)
</notes>

</file_summary>

<directory_structure>
web/
  css/
    01-variables.css
    02-layout.css
    03-graph.css
    04-inspector.css
    05-components.css
  js/
    00-config.js
    01-state.js
    02-utils.js
    03-demo-data.js
    04-security.js
    05-parser.js
    06-analyzer.js
    07-layout.js
    08-canvas-render.js
    09-camera.js
    10-inspector.js
    11-filters-search.js
    12-my-project.js
    13-github-scanner.js
    14-ai-providers.js
    15-ai-chat.js
    16-settings.js
    17-security-ui.js
    18-upload.js
    19-project-loader.js
    20-event-bindings.js
    21-bootstrap.js
  index.html
app.py
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="web/css/01-variables.css">
/* =========================================================================
   01-variables.css
   CSS-переменные, сброс и базовая типографика
   ========================================================================= */

:root {
  --bg-deep: #06080f;
  --bg-panel: rgba(12, 16, 28, 0.84);
  --bg-node: rgba(15, 20, 34, 0.94);
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.16);
  --cyan: #5ecbff;
  --violet: #a78bfa;
  --mint: #45e0a8;
  --amber: #f59e0b;
  --crimson: #ff5c7c;
  --slate: #94a3b8;
}

* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: var(--bg-deep);
  color: #e2e8f0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  user-select: none;
}

.font-mono-code {
  font-family: 'JetBrains Mono', monospace;
}
</file>

<file path="web/css/02-layout.css">
/* =========================================================================
   02-layout.css
   Канвас, viewport, слои и стеклянные панели
   ========================================================================= */

#graph-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* Бесконечная точечная сетка в стиле n8n */
#canvas-viewport {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: var(--bg-deep);
  background-image:
    radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.18) 1.15px, transparent 0),
    radial-gradient(ellipse at 50% 45%, rgba(94, 203, 255, 0.05) 0%, transparent 65%);
  background-size: 26px 26px, 100% 100%;
  cursor: grab;
  touch-action: none;
}

#canvas-viewport.panning {
  cursor: grabbing;
}

/* Слои мира — используются старой DOM-версией графа (сейчас всё в canvas) */
#world-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  transform-origin: 0 0;
  will-change: transform;
}

#edges-svg {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
  pointer-events: none;
  z-index: 1;
}

#nodes-layer {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
}

/* Стеклянные панели */
.glass-panel {
  background: var(--bg-panel);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--border-subtle);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55);
}
</file>

<file path="web/css/03-graph.css">
/* =========================================================================
   03-graph.css
   Стили DOM-узлов и SVG-рёбер (легаси-версия графа, сейчас рендер в canvas)
   ========================================================================= */

/* Узел файла в стиле n8n */
.graph-node {
  position: absolute;
  width: 248px;
  border-radius: 14px;
  background: var(--bg-node);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: box-shadow 0.2s ease, border-color 0.2s ease, opacity 0.25s ease, filter 0.25s ease;
  contain: layout style;
}

.graph-node:hover {
  border-color: rgba(255, 255, 255, 0.22);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.7), 0 0 22px color-mix(in srgb, var(--node-color) 28%, transparent);
  z-index: 20;
}

.graph-node.selected {
  border-color: var(--node-color);
  box-shadow:
    0 16px 42px rgba(0, 0, 0, 0.8),
    0 0 0 1px var(--node-color),
    0 0 28px color-mix(in srgb, var(--node-color) 42%, transparent);
  z-index: 30;
}

.graph-node.connected-highlight {
  border-color: color-mix(in srgb, var(--node-color) 65%, white);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65), 0 0 18px color-mix(in srgb, var(--node-color) 25%, transparent);
  z-index: 15;
}

.graph-node.dimmed {
  opacity: 0.17;
  filter: saturate(0.35);
}

.graph-node.dragging {
  cursor: grabbing;
  z-index: 50;
  transition: none;
  will-change: transform;
}

.node-accent-bar {
  position: absolute;
  left: 0;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 0 4px 4px 0;
  background: var(--node-color);
  box-shadow: 0 0 10px var(--node-color);
}

.node-port {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #0b101d;
  border: 2px solid rgba(148, 163, 184, 0.45);
  transform: translateY(-50%);
  transition: transform 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
  z-index: 4;
}

.node-port.port-in { left: -6px; }
.node-port.port-out { right: -6px; }

.node-port.has-links {
  border-color: var(--node-color);
  background: #11192d;
}

.graph-node:hover .node-port.has-links,
.graph-node.selected .node-port.has-links,
.graph-node.connected-highlight .node-port.has-links {
  background: var(--node-color);
  box-shadow: 0 0 10px var(--node-color);
  transform: translateY(-50%) scale(1.18);
}

/* Бейдж аудита безопасности на узле */
.node-sec-badge {
  position: absolute;
  top: -8px;
  right: 10px;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  background: rgba(255, 92, 124, 0.22);
  color: #ff8fa3;
  border: 1px solid rgba(255, 92, 124, 0.65);
  box-shadow: 0 0 12px rgba(255, 92, 124, 0.45);
  z-index: 6;
  animation: secPulse 2.2s infinite ease-in-out;
}

.graph-node.has-secrets {
  border-color: rgba(255, 92, 124, 0.48);
}

@keyframes secPulse {
  0%, 100% { box-shadow: 0 0 8px rgba(255, 92, 124, 0.35); }
  50% { box-shadow: 0 0 16px rgba(255, 92, 124, 0.75); }
}

/* SVG Рёбра */
.edge-hit {
  fill: none;
  stroke: transparent;
  stroke-width: 16;
  cursor: pointer;
  pointer-events: stroke;
}

.edge-line {
  fill: none;
  stroke: rgba(148, 163, 184, 0.28);
  stroke-width: 1.8;
  transition: stroke 0.2s ease, stroke-width 0.2s ease, opacity 0.25s ease;
  pointer-events: none;
}

.edge-pulse {
  fill: none;
  stroke: var(--cyan);
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-dasharray: 5 18;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.edge-group:hover .edge-line {
  stroke: rgba(94, 203, 255, 0.85);
  stroke-width: 2.5;
}

.edge-group:hover .edge-pulse,
.edge-group.active .edge-pulse {
  opacity: 1;
  animation: flowDash 1.05s linear infinite;
}

.edge-group.active .edge-line {
  stroke: var(--edge-color, #5ecbff);
  stroke-width: 2.4;
  opacity: 0.95;
}

.edge-group.selected .edge-line {
  stroke: var(--edge-color, #5ecbff);
  stroke-width: 3.2;
  filter: drop-shadow(0 0 6px var(--edge-color, #5ecbff));
}

.edge-group.dimmed .edge-line { opacity: 0.08; }
.edge-group.dimmed .edge-pulse { opacity: 0 !important; }

@keyframes flowDash {
  from { stroke-dashoffset: 23; }
  to { stroke-dashoffset: 0; }
}
</file>

<file path="web/css/04-inspector.css">
/* =========================================================================
   04-inspector.css
   Просмотрщик кода с подсветкой строк + Markdown-контент ИИ-Агента
   ========================================================================= */

/* --- Интерактивный просмотрщик кода с подсветкой строк --- */
.code-line {
  display: flex;
  gap: 10px;
  padding: 1px 8px;
  border-left: 2px solid transparent;
  transition: background-color 0.25s ease;
}

.code-line-num {
  min-width: 30px;
  text-align: right;
  color: #475569;
  user-select: none;
  flex-shrink: 0;
}

.code-line-text {
  white-space: pre;
  color: #cbd5e1;
}

.code-line.has-secret-line {
  background: rgba(255, 92, 124, 0.14);
  border-left-color: #ff5c7c;
}

.code-line.has-secret-line .code-line-num {
  color: #ff8fa3;
  font-weight: 700;
}

.code-line.flash-highlight {
  background: rgba(245, 158, 11, 0.38) !important;
  border-left-color: #fbbf24 !important;
  animation: lineFlash 1.6s ease-out;
}

@keyframes lineFlash {
  0% { background: rgba(245, 158, 11, 0.65); }
  100% { background: rgba(255, 92, 124, 0.14); }
}

/* --- Markdown контент ИИ-Агента --- */
.ai-markdown {
  user-select: text;
  line-height: 1.58;
  font-size: 13px;
  color: #dbe4f0;
  word-break: break-word;
}

.ai-markdown h1,
.ai-markdown h2,
.ai-markdown h3 {
  font-weight: 700;
  color: #ffffff;
  margin: 12px 0 6px;
  line-height: 1.3;
}

.ai-markdown h2 { font-size: 14px; color: #8be0ff; }
.ai-markdown h3 { font-size: 13.5px; color: #c4b5fd; }
.ai-markdown p { margin: 6px 0; }
.ai-markdown ul,
.ai-markdown ol { margin: 6px 0; padding-left: 18px; }
.ai-markdown ul { list-style-type: disc; }
.ai-markdown ol { list-style-type: decimal; }
.ai-markdown li { margin: 3px 0; }
.ai-markdown strong { color: #ffffff; font-weight: 600; }

.ai-markdown blockquote {
  border-left: 3px solid var(--cyan);
  background: rgba(94, 203, 255, 0.08);
  padding: 6px 10px;
  margin: 8px 0;
  border-radius: 0 8px 8px 0;
  color: #cbd5e1;
}

.ai-markdown code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  background: rgba(94, 203, 255, 0.12);
  color: #8be0ff;
  padding: 1px 5px;
  border-radius: 5px;
  border: 1px solid rgba(94, 203, 255, 0.18);
}

.ai-markdown .code-block-wrap {
  margin: 10px 0;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(94, 203, 255, 0.22);
  background: #04070f;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
}

.ai-markdown .code-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 10.5px;
  color: #94a3b8;
}

.ai-markdown .code-copy-btn {
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(94, 203, 255, 0.12);
  border: 1px solid rgba(94, 203, 255, 0.28);
  color: #8be0ff;
  font-size: 10.5px;
  font-weight: 600;
  transition: background 0.15s ease, color 0.15s ease;
}

.ai-markdown .code-copy-btn:hover {
  background: rgba(94, 203, 255, 0.25);
  color: #ffffff;
}

.ai-markdown pre {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 10px 12px;
  overflow-x: auto;
  margin: 0;
  line-height: 1.5;
}

.ai-markdown pre code {
  background: transparent;
  border: none;
  padding: 0;
  color: #dbeafe;
  font-size: 11.5px;
  white-space: pre;
}

.ai-markdown table {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
  font-size: 11.5px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.ai-markdown th {
  background: rgba(94, 203, 255, 0.1);
  color: #fff;
  padding: 5px 8px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.ai-markdown td {
  padding: 5px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: #cbd5e1;
}
</file>

<file path="web/css/05-components.css">
/* =========================================================================
   05-components.css
   Скроллбары, анимация точек загрузки, оверлей drag&drop
   ========================================================================= */

/* --- Скроллбары --- */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.22); border-radius: 999px; }
::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.42); }

/* --- Анимация точек загрузки --- */
.typing-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--cyan);
  animation: typingBounce 1.2s infinite ease-in-out;
}

.typing-dot:nth-child(2) { animation-delay: 0.18s; background: var(--violet); }
.typing-dot:nth-child(3) { animation-delay: 0.36s; background: var(--mint); }

@keyframes typingBounce {
  0%, 80%, 100% { transform: scale(0.5); opacity: 0.4; }
  40% { transform: scale(1.1); opacity: 1; }
}

/* --- Оверлей drag&drop --- */
#drop-overlay {
  transition: opacity 0.2s ease, visibility 0.2s ease;
}

#drop-overlay.hidden-overlay {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
</file>

<file path="web/js/00-config.js">
/* =========================================================================
   00-config.js
   Глобальные константы: категории файлов, ключи localStorage, режимы раскладки
   ========================================================================= */

const CATEGORIES = {
  entry:  { label: 'Вход / HTML',    color: '#f59e0b', marker: 'arrow-amber',   order: 0, icon: '⚡' },
  ui:     { label: 'UI / Экраны',    color: '#5ecbff', marker: 'arrow-cyan',    order: 1, icon: '❖' },
  core:   { label: 'Ядро / Логика',  color: '#45e0a8', marker: 'arrow-mint',    order: 2, icon: '⚙' },
  api:    { label: 'API / PRO',      color: '#ff5c7c', marker: 'arrow-crimson', order: 3, icon: '🔐' },
  style:  { label: 'Стили / CSS',    color: '#a78bfa', marker: 'arrow-violet',  order: 4, icon: '✦' },
  config: { label: 'Конфиг / Tauri', color: '#94a3b8', marker: 'arrow-default', order: 5, icon: '📦' }
};

const STORAGE = {
  PROVIDER: 'nebulaMapAiProvider',
  TIER: 'nebulaMapAiTier',
  CUSTOM_MODEL: 'nebulaMapAiCustomModel',
  GROQ_KEY: 'nebulaMapCustomGroqKey',
  GEMINI_KEY: 'nebulaMapCustomGeminiKey',
  OPENROUTER_KEY: 'nebulaMapCustomOpenRouterKey',
  CEREBRAS_KEY: 'nebulaMapCustomCerebrasKey',
  MISTRAL_KEY: 'nebulaMapCustomMistralKey',
  DEEPSEEK_KEY: 'nebulaMapCustomDeepSeekKey',
  GITHUB_TOKEN: 'nebulaMapGithubToken',
  MAX_TOKENS: 'nebulaMapAiMaxTokens',
  SMART_ROUTER: 'nebulaMapAiSmartRouter',
  MY_PROJECT: 'nebulaMapPinnedMyProjectV2'
};

const LAYOUT_MODES = [
  { id: 'orbits',   label: '🌌 Орбиты' },
  { id: 'clusters', label: '✨ Созвездия' },
  { id: 'layers',   label: '▤ Слои' }
];
</file>

<file path="web/js/01-state.js">
/* =========================================================================
   01-state.js
   Глобальный state + все DOM-кэши, на которые ссылаются другие модули
   ========================================================================= */

const state = {
  projectName: 'NEBULA Oracle Terminal (Демо)',
  sourceType: 'demo', // 'demo' | 'repomix' | 'github'
  repoMeta: null,     // { owner, repo, branch, stars, description, url }
  nodes: [],
  edges: [],
  nodeMap: new Map(),
  activeCategories: new Set(Object.keys(CATEGORIES)),
  selectedNodeId: null,
  selectedEdgeId: null,
  hoveredNodeId: null,
  focusMode: true,
  panX: 80,
  panY: 80,
  zoom: 0.92,
  activeTab: 'inspector',
  isAiLoading: false,
  pinnedProject: null, // { name, fileCount, edgeCount, pinnedAt, passportText }
  securityFindings: [],
  layoutMode: 'orbits', // 'orbits' | 'clusters' | 'layers'
  orbitRings: [],
  clusterMeta: []
};

/* --- DOM-кэш: граф и канвас --- */
const viewportEl = document.getElementById('canvas-viewport');
const canvasEl = document.getElementById('graph-canvas');
const ctx = canvasEl.getContext('2d');
let visibleNodes = [];
let visibleEdges = [];
let canvasCssW = 800;
let canvasCssH = 600;

/* --- DOM-кэш: общие панели --- */
const categoryFiltersEl = document.getElementById('category-filters');
const inspectorEl = document.getElementById('panel-inspector');
const agentPanelEl = document.getElementById('panel-agent');
const agentMessagesEl = document.getElementById('agent-messages');
const agentContextLabelEl = document.getElementById('agent-context-label');
const searchInputEl = document.getElementById('search-input');
const searchResultsEl = document.getElementById('search-results');
const searchClearEl = document.getElementById('search-clear');
const zoomLabelEl = document.getElementById('zoom-label');
const projectStatsEl = document.getElementById('project-stats');
const projectBadgeEl = document.getElementById('project-badge');
const rightSidebarEl = document.getElementById('right-sidebar');

/* --- DOM-кэш: модалка настроек ИИ --- */
const settingsModal = document.getElementById('settings-modal');
const providerSelect = document.getElementById('ai-provider-select');
const quickProviderSelect = document.getElementById('quick-provider-select');
const geminiKeyWrap = document.getElementById('gemini-key-wrap');
const groqKeyWrap = document.getElementById('groq-key-wrap');
const apiKeyInput = document.getElementById('custom-api-key-input');

const tierSelect = document.getElementById('ai-tier-select');
const customModelInput = document.getElementById('ai-custom-model-input');
const groqKeyInput = document.getElementById('groq-api-key-input');
const openRouterKeyInput = document.getElementById('openrouter-api-key-input');
const cerebrasKeyInput = document.getElementById('cerebras-api-key-input');
const mistralKeyInput = document.getElementById('mistral-api-key-input');
const deepSeekKeyInput = document.getElementById('deepseek-api-key-input');
const openRouterKeyWrap = document.getElementById('openrouter-key-wrap');
const cerebrasKeyWrap = document.getElementById('cerebras-key-wrap');
const mistralKeyWrap = document.getElementById('mistral-key-wrap');
const deepSeekKeyWrap = document.getElementById('deepseek-key-wrap');
const customModelWrap = document.getElementById('custom-model-wrap');
const maxTokensSelect = document.getElementById('ai-max-tokens-select');
const smartRouterToggle = document.getElementById('ai-smart-router-toggle');
const githubTokenInput = document.getElementById('github-token-input');
const importKeysFileInput = document.getElementById('import-keys-file-input');

/* --- DOM-кэш: чат, загрузка, модалка GitHub, управление --- */
const agentInput = document.getElementById('agent-input');
const fileInputEl = document.getElementById('repomix-file-input');
const dropOverlay = document.getElementById('drop-overlay');
const githubModal = document.getElementById('github-modal');
const githubUrlInput = document.getElementById('github-url-input');
const focusBtn = document.getElementById('btn-focus-mode');
const focusDot = document.getElementById('focus-dot');
</file>

<file path="web/js/02-utils.js">
/* =========================================================================
   02-utils.js
   Утилиты: тосты, экранирование, копирование, нормализация путей
   ========================================================================= */

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    info: 'border-cyan-400/40 text-cyan-100 bg-slate-900/95',
    success: 'border-emerald-400/40 text-emerald-100 bg-slate-900/95',
    warn: 'border-amber-400/40 text-amber-100 bg-slate-900/95',
    error: 'border-rose-400/40 text-rose-100 bg-slate-900/95'
  };
  const toast = document.createElement('div');
  toast.className = `px-4 py-2 rounded-xl border text-xs font-medium shadow-2xl backdrop-blur-md transition-all duration-300 opacity-0 -translate-y-2 ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.remove('opacity-0', '-translate-y-2'));
  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3400);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyTextToClipboard(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('Скопировано в буфер обмена', 'success');
  } catch (e) {
    showToast('Не удалось скопировать текст', 'error');
  }
}

function normalizePath(p) {
  return String(p || '').trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}
</file>

<file path="web/js/03-demo-data.js">
/* =========================================================================
   03-demo-data.js
   Демо-проект NEBULA Oracle Terminal — 12 файлов с реальным кодом
   ========================================================================= */

function getDemoFiles() {
  return [
    {
      path: 'index.html',
      code: `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>NEBULA · Oracle Terminal</title>
  <link rel="stylesheet" href="/styles/screens.css" />
  <link rel="stylesheet" href="/styles/new-skin.css" />
</head>
<body class="skin-active">
  <div id="app">
    <nav id="main-nav"></nav>
    <div id="radar-overlay" class="radar-overlay orbital-mode"></div>
    <main id="chart-stage"></main>
  </div>
  <script type="module" src="/src/main.ts"><\/script>
</body>
</html>`
    },
    {
      path: 'src/main.ts',
      code: `import { initI18n } from './i18n';
import { initRadarMenu, switchScreen } from './ui/screens';
import { initOracleEngine } from './ui/oracle';
import { checkLocalProStatus, openProModal } from './pro';
import { initScannerWorker } from './worker';
import { toast, state } from './utils';

export function bootstrapTerminal() {
  initI18n();
  initRadarMenu();
  initOracleEngine();
  initScannerWorker();
  const pro = checkLocalProStatus();
  state.isPro = pro.active;
  if (!pro.active) toast('Режим FREE: доступны базовые графики', 'info');
  switchScreen('chart');
}

window.addEventListener('DOMContentLoaded', bootstrapTerminal);
export { openProModal };`
    },
    {
      path: 'src/ui/screens.ts',
      code: `import { isEN } from '../i18n';
import { state, toast } from '../utils';
import { openProModal } from '../pro';
import { refreshOraclePanel } from './oracle';

export function initRadarMenu() {
  const overlay = document.getElementById('radar-overlay');
  if (!overlay) return;
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) closeOrbit();
  });
}

export function closeOrbit() {
  document.getElementById('radar-overlay')?.classList.remove('open');
}

export function switchScreen(screenId: string) {
  state.currentScreen = screenId;
  if (screenId === 'oracle') refreshOraclePanel();
  if (screenId === 'pro') openProModal();
  toast(isEN() ? 'Switched screen' : 'Экран открыт: ' + screenId, 'info');
}`
    },
    {
      path: 'src/ui/oracle.ts',
      code: `import { state, formatPrice } from '../utils';
import { checkLocalProStatus } from '../pro';
import { computeIndicators } from '../indicators';

export interface OracleSignal {
  symbol: string;
  rsi: number;
  trend: 'BULL' | 'BEAR' | 'HOLD';
}

export function initOracleEngine() {
  state.oracleReady = true;
}

export function refreshOraclePanel(): OracleSignal {
  const pro = checkLocalProStatus();
  const ind = computeIndicators([34.2, 34.8, 35.14]);
  const price = formatPrice(state.lastPrice || 35.14);
  return {
    symbol: state.symbol || 'DASH',
    rsi: pro.active ? ind.rsi : 50,
    trend: Number(price) > 30 ? 'BULL' : 'HOLD'
  };
}`
    },
    {
      path: 'src/indicators.ts',
      code: `export function computeIndicators(closes: number[]) {
  const last = closes[closes.length - 1] || 0;
  return { ema: last * 0.99, rsi: 31.4, macd: 0.12 };
}`
    },
    {
      path: 'src/worker.ts',
      code: `import { computeIndicators } from './indicators';

export function initScannerWorker() {
  return { ready: true, run: (arr: number[]) => computeIndicators(arr) };
}`
    },
    {
      path: 'src/pro.ts',
      code: `import { isEN } from './i18n';
import { toast, state } from './utils';

export function getHardwareId(): string {
  return localStorage.getItem('nebulaDeviceHwid') || 'hwid-demo';
}

export function checkLocalProStatus() {
  const raw = localStorage.getItem('nebulaProToken');
  return raw ? { active: true, type: 'lifetime' } : { active: false };
}

export function openProModal() {
  toast(isEN() ? 'PRO modal opened' : 'Окно подписки PRO', 'info');
  state.modalOpen = true;
}`
    },
    {
      path: 'src/i18n.ts',
      code: `const LANG_KEY = 'nebulaLang';
export function initI18n() {
  if (!localStorage.getItem(LANG_KEY)) localStorage.setItem(LANG_KEY, 'ru');
}
export function isEN(): boolean {
  return localStorage.getItem(LANG_KEY) === 'en';
}`
    },
    {
      path: 'src/utils.ts',
      code: `export const state: Record<string, any> = {
  symbol: 'DASH',
  lastPrice: 35.14,
  currentScreen: 'chart',
  isPro: false
};
export function toast(message: string, type = 'info') { console.log(type, message); }
export function formatPrice(val: number): string { return val.toFixed(2); }`
    },
    {
      path: 'public/styles/new-skin.css',
      code: `body.skin-active .radar-overlay.orbital-mode {
  background: rgba(6, 8, 15, 0.92);
  backdrop-filter: blur(18px);
}`
    },
    {
      path: 'public/styles/screens.css',
      code: `#chart-stage { display: grid; grid-template-columns: 1fr; gap: 12px; }`
    },
    {
      path: 'src-tauri/tauri.conf.json',
      code: `{\n  "productName": "NEBULA Oracle Terminal",\n  "version": "2.4.0",\n  "build": { "frontendDist": "../dist" }\n}`
    }
  ];
}
</file>

<file path="web/js/04-security.js">
/* =========================================================================
   04-security.js
   Secret Scanner: правила, энтропия Шеннона, детект хардкод-секретов
   ========================================================================= */

const SECRET_RULES = [
  // --- ИИ-провайдеры ---
  { id: 'openai',      category: 'AI Key', severity: 'CRITICAL', minEntropy: 3.3, title: 'OpenAI / DeepSeek Key',    rx: /\bsk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{24,}\b/g },
  { id: 'anthropic',   category: 'AI Key', severity: 'CRITICAL', title: 'Anthropic Claude Key',     rx: /\bsk-ant-api03-[A-Za-z0-9_-]{40,}\b/g },
  { id: 'gemini',      category: 'AI Key', severity: 'CRITICAL', title: 'Google Gemini / GCP Key',  rx: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'groq',        category: 'AI Key', severity: 'CRITICAL', title: 'Groq API Key',             rx: /\bgsk_[A-Za-z0-9]{20,}\b/g },
  { id: 'openrouter',  category: 'AI Key', severity: 'CRITICAL', title: 'OpenRouter API Key',       rx: /\bsk-or-v1-[a-f0-9]{32,}\b/gi },
  { id: 'cerebras',    category: 'AI Key', severity: 'CRITICAL', title: 'Cerebras API Key',         rx: /\bcsk-[A-Za-z0-9]{20,}\b/g },
  { id: 'xai',         category: 'AI Key', severity: 'CRITICAL', title: 'xAI (Grok) API Key',       rx: /\bxai-[A-Za-z0-9]{32,}\b/g },
  { id: 'perplexity',  category: 'AI Key', severity: 'CRITICAL', title: 'Perplexity API Key',       rx: /\bpplx-[a-fA-F0-9]{32,}\b/g },
  { id: 'replicate',   category: 'AI Key', severity: 'HIGH',     title: 'Replicate API Token',      rx: /\br8_[A-Za-z0-9]{30,}\b/g },
  { id: 'huggingface', category: 'AI Key', severity: 'HIGH',     title: 'HuggingFace Token',        rx: /\bhf_[A-Za-z0-9]{25,}\b/g },

  // --- Криптокошельки, сид-фразы и криптобиржи ---
  { id: 'btc_xprv',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'BTC/BIP32 Extended Private Key', rx: /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{95,115}\b/g },
  { id: 'btc_wif',     category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Bitcoin WIF Private Key',        rx: /(?:wif|btc|bitcoin|private[_-]?key|priv[_-]?key|secret)\s*[:=]\s*['"`]?([5KL][1-9A-HJ-NP-Za-km-z]{50,51})['"`]?/gi },
  { id: 'evm_priv',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'EVM / ETH / BSC Private Key',    rx: /(?:private[_-]?key|priv[_-]?key|wallet[_-]?key|eth[_-]?key|signer|deployer|secret)\s*[:=]\s*['"`]?(?:0x)?([a-fA-F0-9]{64})['"`]?/gi },
  { id: 'sol_priv',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Solana / Base58 Private Key',    rx: /(?:private[_-]?key|secret[_-]?key|keypair|sol[_-]?key|wallet)\s*[:=]\s*['"`]?([1-9A-HJ-NP-Za-km-z]{64,88})['"`]?/gi },
  { id: 'sol_array',   category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Solana Keypair Byte Array',      rx: /\[\s*(?:\d{1,3}\s*,\s*){63}\d{1,3}\s*\]/g },
  { id: 'mnemonic',    category: 'Crypto Wallet', severity: 'CRITICAL', title: 'Seed / Mnemonic Phrase (12-24)', rx: /(?:mnemonic|seed(?:[_-]?phrase)?|recovery[_-]?phrase|secret[_-]?phrase|ton[_-]?words)\s*[:=]\s*['"`]?([a-z]{3,12}(?:\s+[a-z]{3,12}){11,23})['"`]?/gi },
  { id: 'cex_api',     category: 'Crypto Exchange', severity: 'CRITICAL', minEntropy: 3.4, title: 'Crypto Exchange API Key/Secret', rx: /\b(?:binance|bybit|mexc|okx|bitget|kucoin|coinex|gateio|kraken)_[a-z0-9_]*(?:key|secret|passphrase)\s*[:=]\s*['"`]?([A-Za-z0-9+/=_-]{16,128})['"`]?/gi },

  // --- Облака, БД, платёжки, мессенджеры ---
  { id: 'aws',         category: 'Cloud',       severity: 'CRITICAL', title: 'AWS Access Key ID',        rx: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: 'gcp_sa',      category: 'Cloud',       severity: 'CRITICAL', title: 'GCP Service Account JSON', rx: /"type"\s*:\s*"service_account"/g },
  { id: 'github',      category: 'Auth Token',  severity: 'CRITICAL', title: 'GitHub Token',             rx: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/g },
  { id: 'telegram',    category: 'Bot Token',   severity: 'HIGH',     title: 'Telegram Bot Token',       rx: /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/g },
  { id: 'discord',     category: 'Bot Token',   severity: 'HIGH',     title: 'Discord Bot Token',        rx: /\b[MN][A-Za-z\d]{23,25}\.[\w-]{6}\.[\w-]{27,38}\b/g },
  { id: 'slack',       category: 'Bot Token',   severity: 'HIGH',     title: 'Slack Token',              rx: /\bxox[baprs]-[0-9]{10,13}-[0-9]{10,13}-[a-zA-Z0-9]{20,32}\b/g },
  { id: 'stripe',      category: 'Payment',     severity: 'CRITICAL', title: 'Stripe Live Secret Key',   rx: /\b(?:sk|rk)_live_[0-9a-zA-Z]{24,}\b/g },
  { id: 'sendgrid',    category: 'Cloud',       severity: 'HIGH',     title: 'SendGrid API Key',         rx: /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/g },
  { id: 'digitalocean',category: 'Cloud',       severity: 'CRITICAL', title: 'DigitalOcean Token',       rx: /\bdop_v1_[a-f0-9]{64}\b/g },
  { id: 'pem',         category: 'Private Key', severity: 'CRITICAL', title: 'PEM / SSH Private Key',    rx: /-----BEGIN (?:RSA|EC|DSA|OPENSSH|PGP|ENCRYPTED) PRIVATE KEY-----/g },
  { id: 'db_uri',      category: 'Database',    severity: 'CRITICAL', title: 'DB Connection String',     rx: /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|amqp):\/\/[^:\s'"]+:[^@\s'"]+@[^\s'"`]+/gi },
  { id: 'jwt',         category: 'Auth Token',  severity: 'MEDIUM',   title: 'Hardcoded JWT / Supabase', rx: /\beyJ[A-Za-z0-9_-]{12,}\.eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b/g },

  // --- Пароли и учётки (включая .env без кавычек) ---
  { id: 'hardcoded_pass', category: 'Credentials', severity: 'HIGH', title: 'Хардкод пароля / секрета', rx: /\b(?:password|passwd|pwd|admin_pass|db_password|secret_key|api_secret|auth_token|bot_token|supabase_service_role_key)\s*[:=]\s*['"`]?([^\s'"`,;#]{6,90})['"`]?/gi }
];

function calcShannonEntropy(str) {
  if (!str) return 0;
  const freq = {};
  for (let i = 0; i < str.length; i++) freq[str[i]] = (freq[str[i]] || 0) + 1;
  let entropy = 0;
  const len = str.length;
  for (const ch in freq) {
    const p = freq[ch] / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function isEnvLikeFile(path) {
  const p = String(path || '').toLowerCase();
  const name = p.split('/').pop() || '';
  return (
    name === '.env' || name.startsWith('.env.') ||
    /\.(?:env|ini|conf|cfg|properties|yml|yaml|sh|bash|txt)$/.test(name)
  );
}

function isLikelyPlaceholder(val) {
  const v = String(val || '').trim().toLowerCase();
  if (!v || v.length < 6) return true;
  // Отсекаем типы TypeScript/JS/Python и синтаксис кода
  if (/^(?:string|number|boolean|object|unknown|never|undefined|null|promise|record|buffer|uint8array|crypto|secret|password|passwd|token|apikey|api_key)$/.test(v)) return true;
  if (/[(){}\[\];]/.test(v) || v.includes('=>') || v.includes('::')) return true;
  if (/^(?:your[_-]|my[_-]|example|sample|test|demo|dummy|fake|changeme|replace|insert|todo|xxx+|000+|111+|12345|none|empty|true|false|localhost|http:\/\/|https:\/\/)/.test(v)) return true;
  if (v.includes('process.env') || v.includes('import.meta.env') || v.includes('${') || v.includes('os.getenv') || v.includes('os.environ') || v.includes('<your')) return true;
  if (/^([a-z0-9])\1{5,}$/i.test(v)) return true;
  return false;
}

function maskSecretValue(val) {
  const s = String(val || '').trim();
  if (s.length <= 10) return s.slice(0, 2) + '***' + s.slice(-2);
  return s.slice(0, 6) + '••••••' + s.slice(-4);
}

function scanCodeForSecrets(path, code) {
  if (!code) return [];
  const findings = [];
  const seenValues = new Set();
  const lines = code.split(/\r?\n/);
  const allowUnquoted = isEnvLikeFile(path);

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    if (rawLine.length > 2500) return;
    const lineText = rawLine.replace(/^[+-](?![+-])/, '');

    // 1. Точные правила (ключи ИИ, крипты, облаков, БД)
    for (const rule of SECRET_RULES) {
      if (rule.id === 'hardcoded_pass') continue; // обрабатываем ниже с учётом типа файла
      rule.rx.lastIndex = 0;
      let m;
      while ((m = rule.rx.exec(lineText)) !== null) {
        const extracted = (m[1] || m[0]).trim();
        if (isLikelyPlaceholder(extracted)) continue;
        if (rule.minEntropy && calcShannonEntropy(extracted) < rule.minEntropy) continue;
        const dedupKey = `${lineNum}:${extracted}`;
        if (seenValues.has(dedupKey)) continue;
        seenValues.add(dedupKey);
        findings.push({
          path, line: lineNum, category: rule.category, severity: rule.severity,
          title: rule.title, raw: extracted, masked: maskSecretValue(extracted),
          contextLine: lineText.trim().slice(0, 140)
        });
      }
    }

    // 2. Хардкод паролей: сначала ловим значения в кавычках (сохраняя # и спецсимволы), затем без кавычек в .env/.yml
    const passRx = allowUnquoted
      ? /\b(?:password|passwd|pwd|admin_pass|db_password|secret_key|api_secret|auth_token|bot_token|supabase_service_role_key)\s*[:=]\s*(?:['"`]([^'"`\r\n]{6,120})['"`]|([^\s'"`,;#]{6,90}))/gi
      : /\b(?:password|passwd|pwd|admin_pass|db_password|secret_key|api_secret|auth_token|bot_token|supabase_service_role_key)\s*[:=]\s*['"`]([^'"`\r\n]{6,120})['"`]/gi;
    let pm;
    while ((pm = passRx.exec(lineText)) !== null) {
      const val = (pm[1] || pm[2] || '').trim();
      if (isLikelyPlaceholder(val)) continue;
      const dedupKey = `${lineNum}:${val}`;
      if (seenValues.has(dedupKey)) continue;
      seenValues.add(dedupKey);
      findings.push({
        path, line: lineNum, category: 'Credentials', severity: 'HIGH',
        title: 'Хардкод пароля / секрета', raw: val, masked: maskSecretValue(val),
        contextLine: lineText.trim().slice(0, 140)
      });
    }

    // 3. Высокоэнтропийные неизвестные токены (с отсечкой публичных ключей, адресов и camelCase-слов)
    const assignRx = allowUnquoted
      ? /\b([A-Za-z0-9_]*(?:KEY|TOKEN|SECRET|PASS|PWD|CREDENTIAL|SIGN|WALLET|PRIVATE|API)[A-Za-z0-9_]*)\s*[:=]\s*['"`]?([A-Za-z0-9+/=_-]{18,128})['"`]?(?:\s|$|,|;|#)/gi
      : /\b([A-Za-z0-9_]*(?:KEY|TOKEN|SECRET|PASS|PWD|CREDENTIAL|SIGN|WALLET|PRIVATE|API)[A-Za-z0-9_]*)\s*[:=]\s*['"`]([A-Za-z0-9+/=_-]{18,128})['"`]/gi;
    let am;
    while ((am = assignRx.exec(lineText)) !== null) {
      const varName = am[1], val = am[2];
      if (/public|pubkey|address|addr|challenge|icon|label|title|name|route/i.test(varName)) continue;
      if (/^0x[a-fA-F0-9]{40}$/.test(val)) continue; // публичный EVM-адрес, не приватный ключ
      if (isLikelyPlaceholder(val)) continue;
      if (/^[a-z]+(?:_[a-z]+)+$/i.test(val)) continue; // SNAKE_CASE константы
      if (/^[a-zA-Z]+$/.test(val) && !/^[A-Z]{24,}$/.test(val)) continue; // обычные camelCase слова без цифр (оставляем Base32/TOTP)
      const dedupKey = `${lineNum}:${val}`;
      if (seenValues.has(dedupKey)) continue;
      if (calcShannonEntropy(val) >= 3.65) {
        seenValues.add(dedupKey);
        findings.push({
          path, line: lineNum, category: 'High Entropy', severity: 'HIGH',
          title: `Подозрительный секрет (${varName})`, raw: val, masked: maskSecretValue(val),
          contextLine: lineText.trim().slice(0, 140)
        });
      }
    }
  });

  return findings;
}
</file>

<file path="web/js/05-parser.js">
/* =========================================================================
   05-parser.js
   Парсер дампов Repomix (.md и .xml) → массив { path, code }
   ========================================================================= */

function parseRepomixContent(content, filename = '') {
  const files = [];
  const trimmed = content.trim();

  if (filename.toLowerCase().endsWith('.xml') || trimmed.includes('<file path="')) {
    const xmlRegex = /<file\s+path="([^"]+)">([\s\S]*?)<\/file>/g;
    let match;
    while ((match = xmlRegex.exec(content)) !== null) {
      const path = normalizePath(match[1]);
      const code = match[2].replace(/^\r?\n/, '').replace(/\r?\n$/, '');
      if (path) files.push({ path, code });
    }
    if (files.length > 0) return files;
  }

  const lines = content.split(/\r?\n/);
  let currentPath = null;
  let inCodeBlock = false;
  let fenceMarker = '';
  let codeBuffer = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!inCodeBlock) {
      const headerMatch = line.match(/^#{2,4}\s+(?:File:\s*)?`?([^\s`][^`]*?(?:\.[a-zA-Z0-9_-]{1,12}|\/\.env(?:\.[a-zA-Z0-9_-]+)?|\.env(?:\.[a-zA-Z0-9_-]+)?))`?\s*$/);
      if (headerMatch) {
        const candidate = normalizePath(headerMatch[1]);
        if (candidate && !candidate.startsWith('http')) currentPath = candidate;
        continue;
      }
      const fenceStart = line.match(/^(`{3,})/);
      if (fenceStart && currentPath) {
        inCodeBlock = true;
        fenceMarker = fenceStart[1];
        codeBuffer = [];
        continue;
      }
    } else {
      if (line.trim().startsWith(fenceMarker) && line.trim().replace(/`/g, '') === '') {
        files.push({ path: currentPath, code: codeBuffer.join('\n') });
        inCodeBlock = false;
        currentPath = null;
        fenceMarker = '';
        codeBuffer = [];
      } else {
        codeBuffer.push(line);
      }
    }
  }
  return files;
}
</file>

<file path="web/js/06-analyzer.js">
/* =========================================================================
   06-analyzer.js
   Анализ проекта: категории, экспорты, импорты, построение графа
   ========================================================================= */

function detectCategory(path) {
  const p = path.toLowerCase();
  if (p.endsWith('.css') || p.endsWith('.scss') || p.endsWith('.less') || p.includes('/styles/')) return 'style';
  if (p === 'index.html' || p.endsWith('.html') || p.endsWith('/main.ts') || p.endsWith('/main.js') || p.endsWith('/index.ts') || p.endsWith('/index.js') || p.endsWith('/app.ts') || p.endsWith('/app.tsx') || p.endsWith('/main.rs') || p.endsWith('/main.py')) return 'entry';
  if (p.includes('pro.') || p.includes('api') || p.includes('server') || p.includes('auth') || p.includes('license') || p.includes('socket') || p.includes('fetch') || p.includes('route') || p.includes('client')) return 'api';
  if (p.includes('/ui/') || p.includes('screen') || p.includes('modal') || p.includes('component') || p.includes('chart') || p.includes('oracle') || p.endsWith('.tsx') || p.endsWith('.jsx') || p.endsWith('.vue') || p.endsWith('.svelte')) return 'ui';
  if (p.endsWith('.json') || p.endsWith('.toml') || p.endsWith('.yml') || p.endsWith('.yaml') || p.endsWith('.md') || p.endsWith('.config.ts') || p.endsWith('.config.js') || p.includes('tauri') || p.includes('capacitor')) return 'config';
  return 'core';
}

function extractExports(code, path) {
  const exportsSet = new Set();
  if (!code || path.endsWith('.json') || path.endsWith('.css') || path.endsWith('.md')) return [];

  const patterns = [
    /export\s+(?:async\s+)?function\s+([A-Za-z0-9_$]+)/g,
    /export\s+(?:const|let|var|class|interface|type|enum)\s+([A-Za-z0-9_$]+)/g,
    /export\s+default\s+(?:async\s+)?(?:function|class)\s+([A-Za-z0-9_$]+)/g,
    /^\s*(?:async\s+)?def\s+([A-Za-z0-9_]+)\s*\(/gm,
    /^\s*class\s+([A-Za-z0-9_]+)/gm,
    /pub\s+(?:async\s+)?(?:fn|struct|enum|trait)\s+([A-Za-z0-9_]+)/g
  ];

  for (const rx of patterns) {
    let m;
    while ((m = rx.exec(code)) !== null) exportsSet.add(m[1]);
  }

  const namedBlock = /export\s*\{([^}]+)\}/g;
  let m;
  while ((m = namedBlock.exec(code)) !== null) {
    m[1].split(',').forEach(part => {
      const clean = part.trim().split(/\s+as\s+/)[0].trim();
      if (clean && /^[A-Za-z0-9_$]+$/.test(clean)) exportsSet.add(clean);
    });
  }

  return Array.from(exportsSet).slice(0, 24);
}

function resolveImportPath(fromPath, rawSpec, allPathsSet) {
  if (!rawSpec) return null;
  let spec = rawSpec.trim().split('?')[0].split('#')[0];
  if (!spec || spec.startsWith('http://') || spec.startsWith('https://') || spec.startsWith('data:')) return null;

  const candidates = [];
  if (spec.startsWith('/')) {
    const clean = spec.replace(/^\/+/, '');
    candidates.push(clean, `public/${clean}`, `src/${clean}`);
  } else if (spec.startsWith('.')) {
    const fromParts = fromPath.split('/');
    fromParts.pop();
    for (const part of spec.split('/')) {
      if (part === '.' || part === '') continue;
      if (part === '..') fromParts.pop();
      else fromParts.push(part);
    }
    candidates.push(fromParts.join('/'));
  } else if (spec.startsWith('@/')) {
    candidates.push('src/' + spec.slice(2), spec.slice(2));
  } else if (spec.startsWith('~/')) {
    candidates.push('src/' + spec.slice(2), spec.slice(2));
  } else {
    candidates.push(spec, `public/${spec}`, `src/${spec}`);
  }

  const exts = ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.json', '.py', '.rs', '/index.ts', '/index.js', '/index.tsx', '/mod.rs', '/__init__.py'];
  for (const base of candidates) {
    const normBase = normalizePath(base);
    for (const ext of exts) {
      const full = normBase + ext;
      if (allPathsSet.has(full)) return full;
    }
  }
  return null;
}

function analyzeProject(rawFiles) {
  const uniqueMap = new Map();
  for (const f of rawFiles) {
    const p = normalizePath(f.path);
    if (!p || uniqueMap.has(p)) continue;
    uniqueMap.set(p, f.code || '');
  }

  const allPathsSet = new Set(uniqueMap.keys());
  const nodes = [];
  const edges = [];
  const edgeDedup = new Map();

  for (const [path, code] of uniqueMap.entries()) {
    const parts = path.split('/');
    const name = parts[parts.length - 1];
    const dir = parts.length > 1 ? parts.slice(0, -1).join('/') : 'корень';
    const lines = code ? code.split(/\r?\n/).length : 0;

    nodes.push({
      id: path, path, name, dir,
      category: detectCategory(path),
      lines, code,
      exports: extractExports(code, path),
      secrets: scanCodeForSecrets(path, code),
      inEdges: [], outEdges: [],
      x: 0, y: 0, el: null
    });
  }

  const addEdge = (source, target, symbols, reason, linePreview) => {
    if (!target || source === target) return;
    const key = `${source}->${target}`;
    if (edgeDedup.has(key)) {
      const existing = edgeDedup.get(key);
      symbols.forEach(s => { if (s && !existing.symbols.includes(s)) existing.symbols.push(s); });
      return;
    }
    const edge = {
      id: key, source, target,
      symbols: symbols.filter(Boolean),
      reason,
      linePreview: (linePreview || '').trim().slice(0, 140),
      groupEl: null
    };
    edgeDedup.set(key, edge);
    edges.push(edge);
  };

  for (const node of nodes) {
    const { path, code } = node;
    if (!code) continue;

    // 1. ES Modules
    const importRx = /import\s+(?:type\s+)?(?:([\s\S]*?)\s+from\s+)?['"]([^'"]+)['"]/g;
    let m;
    while ((m = importRx.exec(code)) !== null) {
      const rawClause = (m[1] || '').trim();
      const target = resolveImportPath(path, m[2], allPathsSet);
      if (target) {
        const syms = [];
        if (rawClause) {
          rawClause.replace(/[{}*]/g, ' ').replace(/\bas\s+\w+/g, '').split(/[\s,]+/).forEach(s => {
            if (s && s !== 'type') syms.push(s);
          });
        }
        addEdge(path, target, syms.length ? syms : ['модуль'], 'ES Import', m[0]);
      }
    }

    // 2. CommonJS require
    const reqRx = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
    while ((m = reqRx.exec(code)) !== null) {
      const target = resolveImportPath(path, m[1], allPathsSet);
      if (target) addEdge(path, target, ['require'], 'CommonJS', m[0]);
    }

    // 3. HTML scripts/links
    if (path.endsWith('.html')) {
      const htmlSrcRx = /<(?:script|link)\b[^>]*\b(?:src|href)=['"]([^'"]+)['"][^>]*>/gi;
      while ((m = htmlSrcRx.exec(code)) !== null) {
        const target = resolveImportPath(path, m[1], allPathsSet);
        if (target) {
          const isCss = target.endsWith('.css');
          addEdge(path, target, [isCss ? 'CSS стили' : 'Скрипт входа'], isCss ? 'HTML CSS' : 'HTML Script', m[0]);
        }
      }
    }

    // 4. Python from X import Y
    if (path.endsWith('.py')) {
      const pyRx = /^\s*from\s+([.\w]+)\s+import\s+([^\n#]+)/gm;
      while ((m = pyRx.exec(code)) !== null) {
        const modPath = m[1].replace(/^\.+/, './').replace(/\./g, '/');
        const target = resolveImportPath(path, modPath, allPathsSet);
        if (target) addEdge(path, target, m[2].split(',').map(s => s.trim()).slice(0, 5), 'Python Import', m[0]);
      }
    }

    // 5. Tauri config
    if (path.endsWith('tauri.conf.json') && allPathsSet.has('index.html')) {
      addEdge(path, 'index.html', ['frontendDist'], 'Tauri Entry', '"frontendDist": "../dist"');
    }
  }

  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  for (const edge of edges) {
    const src = nodeMap.get(edge.source);
    const tgt = nodeMap.get(edge.target);
    if (src) src.outEdges.push(edge);
    if (tgt) tgt.inEdges.push(edge);
  }

  const securityFindings = nodes.flatMap(n => n.secrets || []);
  return { nodes, edges, nodeMap, securityFindings };
}
</file>

<file path="web/js/07-layout.js">
/* =========================================================================
   07-layout.js
   Авто-раскладка: радиусы узлов + 3 режима (orbits / clusters / layers)
   Оптимизировано под крупные репозитории (500+ файлов) без слипания
   ========================================================================= */

function computeNodeRadius(node) {
  const deg = node.inEdges.length + node.outEdges.length;
  return Math.min(24, Math.max(7.5, 8 + Math.sqrt(deg) * 2.4));
}

function getClusterGroupKey(dir, maxDepth) {
  if (!dir || dir === 'корень') return 'корень';
  const parts = dir.split('/').filter(Boolean);
  if (parts.length <= maxDepth) return parts.join('/');
  return parts.slice(0, maxDepth).join('/');
}

function computeAutoLayout(nodes) {
  const activeNodes = nodes.filter(n => state.activeCategories.has(n.category));
  activeNodes.forEach(n => { n.r = computeNodeRadius(n); });
  state.orbitRings = [];
  state.clusterMeta = [];
  if (activeNodes.length === 0) return;

  // =========================================================================
  // 1. КОНЦЕНТРИЧЕСКИЕ ОРБИТЫ ПО КАТЕГОРИЯМ
  // =========================================================================
  if (state.layoutMode === 'orbits') {
    const orderedCats = Object.keys(CATEGORIES).sort((a, b) => CATEGORIES[a].order - CATEGORIES[b].order);
    const buckets = {};
    orderedCats.forEach(c => { buckets[c] = []; });
    activeNodes.forEach(n => (buckets[n.category] || buckets.core).push(n));

    let currentRadius = 0;
    const ringGap = 84;
    const arcStep = 58;

    for (const cat of orderedCats) {
      const list = buckets[cat];
      if (!list || list.length === 0) continue;

      list.sort((a, b) =>
        (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length) ||
        a.path.localeCompare(b.path)
      );

      let idx = 0;
      if (currentRadius === 0 && list.length <= 6) {
        if (list.length === 1) {
          list[0].x = 0;
          list[0].y = 0;
          idx = 1;
          currentRadius = 110;
        } else {
          const r0 = 76;
          state.orbitRings.push({ r: r0, color: CATEGORIES[cat].color, label: CATEGORIES[cat].label.split(' ')[0] });
          list.forEach((n, i) => {
            const a = (i / list.length) * Math.PI * 2 - Math.PI / 2;
            n.x = Math.cos(a) * r0;
            n.y = Math.sin(a) * r0;
          });
          idx = list.length;
          currentRadius = r0 + ringGap + 36;
        }
      } else if (currentRadius === 0) {
        currentRadius = 115;
      }

      let firstSubRing = true;
      let subRingIndex = 0;
      while (idx < list.length) {
        const capacity = Math.max(8, Math.floor((2 * Math.PI * currentRadius) / arcStep));
        const slice = list.slice(idx, idx + capacity);
        if (firstSubRing) {
          state.orbitRings.push({ r: currentRadius, color: CATEGORIES[cat].color, label: CATEGORIES[cat].label.split(' ')[0] });
          firstSubRing = false;
        }
        const angleOffset = (subRingIndex % 2) * (Math.PI / Math.max(1, slice.length));
        slice.forEach((n, i) => {
          const a = (i / slice.length) * Math.PI * 2 - Math.PI / 2 + angleOffset;
          n.x = Math.cos(a) * currentRadius;
          n.y = Math.sin(a) * currentRadius;
        });
        idx += slice.length;
        subRingIndex++;
        currentRadius += ringGap;
      }
      currentRadius += 42;
    }
    return;
  }

  // =========================================================================
  // 2. СОЗВЕЗДИЯ ПО МОДУЛЯМ/ПАПКАМ (с авто-укрупнением для 500+ файлов)
  // =========================================================================
  if (state.layoutMode === 'clusters') {
    // Подбираем глубину группировки, чтобы не плодить 200 пустых пузырей по 1 файлу
    const rawDirs = new Set(activeNodes.map(n => n.dir || 'корень'));
    const maxDepth = rawDirs.size > 45 ? 2 : rawDirs.size > 24 ? 3 : 6;

    const dirMap = new Map();
    for (const n of activeNodes) {
      const groupKey = getClusterGroupKey(n.dir, maxDepth);
      if (!dirMap.has(groupKey)) dirMap.set(groupKey, []);
      dirMap.get(groupKey).push(n);
    }

    const clusters = Array.from(dirMap.entries())
      .map(([dir, list]) => {
        list.sort((a, b) =>
          (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length) ||
          a.name.localeCompare(b.name)
        );

        const spacing = 48;
        const localPos = list.map((n, i) => {
          if (i === 0) return { x: 0, y: 0 };
          const angle = i * 2.3999632; // золотой угол (филлотаксис)
          const dist = spacing * Math.sqrt(i);
          return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
        });

        const maxR = localPos.reduce((m, p) => Math.max(m, Math.hypot(p.x, p.y)), 0) + 58;

        // Выбираем доминирующую категорию внутри кластера для цвета ореола
        const catFreq = {};
        let dominantCat = list[0]?.category || 'core';
        let maxFreq = 0;
        for (const item of list) {
          catFreq[item.category] = (catFreq[item.category] || 0) + 1;
          if (catFreq[item.category] > maxFreq) {
            maxFreq = catFreq[item.category];
            dominantCat = item.category;
          }
        }

        return {
          dir,
          list,
          localPos,
          radius: maxR,
          color: (CATEGORIES[dominantCat] || CATEGORIES.core).color,
          cx: 0,
          cy: 0
        };
      })
      .sort((a, b) => b.list.length - a.list.length);

    // Плотное, но просторное размещение кластеров по спирали без пересечений
    const placed = [];
    const clusterGap = 72;

    for (const cl of clusters) {
      if (placed.length === 0) {
        cl.cx = 0;
        cl.cy = 0;
      } else {
        let angle = placed.length * 1.1;
        let dist = placed[0].radius + cl.radius + clusterGap;
        for (let step = 0; step < 3600; step++) {
          const cx = Math.cos(angle) * dist;
          const cy = Math.sin(angle) * dist;
          let overlaps = false;
          for (const p of placed) {
            const minDist = p.radius + cl.radius + clusterGap;
            if ((cx - p.cx) ** 2 + (cy - p.cy) ** 2 < minDist * minDist) {
              overlaps = true;
              break;
            }
          }
          if (!overlaps) {
            cl.cx = cx;
            cl.cy = cy;
            break;
          }
          angle += 0.28;
          dist += 8;
        }
      }

      placed.push(cl);
      cl.list.forEach((n, i) => {
        n.x = cl.cx + cl.localPos[i].x;
        n.y = cl.cy + cl.localPos[i].y;
      });

      state.clusterMeta.push({
        dir: cl.dir,
        cx: cl.cx,
        cy: cl.cy,
        r: cl.radius,
        color: cl.color,
        count: cl.list.length
      });
    }
    return;
  }

  // =========================================================================
  // 3. КОМПАКТНЫЕ СЛОИ (сетка по категориям с запасом под HUD-подписи)
  // =========================================================================
  const buckets = {};
  Object.keys(CATEGORIES).forEach(cat => { buckets[cat] = []; });
  activeNodes.forEach(n => (buckets[n.category] || buckets.core).push(n));

  const colGap = 135;
  const rowGap = 86;
  let colIndex = 0;
  const orderedCats = Object.keys(CATEGORIES).sort((a, b) => CATEGORIES[a].order - CATEGORIES[b].order);

  for (const cat of orderedCats) {
    const list = buckets[cat];
    if (!list || list.length === 0) continue;

    list.sort((a, b) =>
      (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length) ||
      a.path.localeCompare(b.path)
    );

    const maxPerCol = Math.max(10, Math.min(22, Math.ceil(Math.sqrt(list.length) * 1.35)));
    const subCols = Math.ceil(list.length / maxPerCol);

    for (let sc = 0; sc < subCols; sc++) {
      const slice = list.slice(sc * maxPerCol, (sc + 1) * maxPerCol);
      const totalH = (slice.length - 1) * rowGap;
      slice.forEach((n, idx) => {
        n.x = colIndex * colGap;
        n.y = -totalH / 2 + idx * rowGap;
      });
      colIndex++;
    }
    colIndex += 0.9;
  }
}
</file>

<file path="web/js/08-canvas-render.js">
/* =========================================================================
   08-canvas-render.js
   NEBULA Engine — GPU Sprite Caching, Smart 60 FPS Loop & Cyberpunk HUD
   ========================================================================= */

// Кэш предрендеренных текстур (Offscreen Sprites) — ноль shadowBlur в циклах
const glowSpriteCache = new Map();
const particleSpriteCache = new Map();
const textWidthCache = new Map();

function getGlowSprite(color) {
  if (glowSpriteCache.has(color)) return glowSpriteCache.get(color);
  const size = 128;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  const half = size / 2;
  const grad = octx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0, color + 'b3');   // 70%
  grad.addColorStop(0.32, color + '48'); // 28%
  grad.addColorStop(0.7, color + '12');  // 7%
  grad.addColorStop(1, color + '00');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  glowSpriteCache.set(color, off);
  return off;
}

function getParticleSprite(color) {
  if (particleSpriteCache.has(color)) return particleSpriteCache.get(color);
  const size = 32;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  const half = size / 2;
  const grad = octx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, color + '00');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  particleSpriteCache.set(color, off);
  return off;
}

function getCachedTextWidth(text, font) {
  const key = font + '|' + text;
  let w = textWidthCache.get(key);
  if (w === undefined) {
    ctx.font = font;
    w = ctx.measureText(text).width;
    if (textWidthCache.size > 4000) textWidthCache.clear();
    textWidthCache.set(key, w);
  }
  return w;
}

// Детерминированный хэш для плавного сдвига фаз частиц (без Math.random)
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function resizeGraphCanvas() {
  const rect = viewportEl.getBoundingClientRect();
  canvasCssW = Math.max(1, rect.width);
  canvasCssH = Math.max(1, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasEl.width = Math.round(canvasCssW * dpr);
  canvasEl.height = Math.round(canvasCssH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  requestRedraw();
}

if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(resizeGraphCanvas).observe(viewportEl);
} else {
  window.addEventListener('resize', resizeGraphCanvas);
}

function renderGraph() {
  const visibleSet = new Set();
  visibleNodes = [];
  for (const node of state.nodes) {
    const vis = state.activeCategories.has(node.category);
    node.visible = vis;
    if (vis) {
      if (!node.r) node.r = computeNodeRadius(node);
      visibleSet.add(node.id);
      visibleNodes.push(node);
    }
  }

  visibleEdges = [];
  for (const edge of state.edges) {
    const vis = visibleSet.has(edge.source) && visibleSet.has(edge.target);
    edge.visible = vis;
    if (vis) {
      if (edge._phase === undefined) edge._phase = hashString(edge.id);
      visibleEdges.push(edge);
    }
  }

  updateHeaderStats();
  requestRedraw();
}

function updateHighlightStates() {
  requestRedraw();
}

// Умный цикл: крутит 60 FPS пока есть фокус/анимация, и сам засыпает в простое
let rafId = null;
let renderTime = 0;

function needsContinuousAnimation() {
  return Boolean(state.selectedNodeId || state.hoveredNodeId || state.selectedEdgeId);
}

function frameTick(now) {
  rafId = null;
  renderTime = now || performance.now();
  drawCanvas();
  if (needsContinuousAnimation()) {
    rafId = requestAnimationFrame(frameTick);
  }
}

function requestRedraw() {
  if (rafId !== null) return;
  rafId = requestAnimationFrame(frameTick);
}

function drawRoundedRect(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  if (c.roundRect) {
    c.roundRect(x, y, w, h, rad);
  } else {
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }
}

// Хелпер для рисования sci-fi полигонов
function traceNodeShape(c, x, y, r, category) {
  c.beginPath();
  if (category === 'entry') {
    // Шестиугольник-реактор
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = x + Math.cos(a) * (r * 1.08);
      const py = y + Math.sin(a) * (r * 1.08);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  } else if (category === 'api') {
    // Восьмиугольник-щит
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      const px = x + Math.cos(a) * (r * 1.06);
      const py = y + Math.sin(a) * (r * 1.06);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  } else if (category === 'ui') {
    // Техно-ромб (кристалл UI)
    const d = r * 1.18;
    c.moveTo(x, y - d);
    c.lineTo(x + d, y);
    c.lineTo(x, y + d);
    c.lineTo(x - d, y);
    c.closePath();
  } else if (category === 'style' || category === 'config') {
    // Скруглённый техно-квадрат
    const s = r * 1.65;
    drawRoundedRect(c, x - s * 0.5, y - s * 0.5, s, s, r * 0.38);
  } else {
    // Классическая сфера ядра
    c.arc(x, y, r, 0, Math.PI * 2);
  }
}

function drawCanvas() {
  if (!ctx || canvasCssW <= 0 || canvasCssH <= 0) return;

  const zoom = state.zoom;
  const invZoom = 1 / Math.max(0.2, zoom);

  // Синхронизация фоновой сетки
  const gridSize = Math.max(10, 26 * zoom);
  viewportEl.style.backgroundSize = `${gridSize}px ${gridSize}px, 100% 100%`;
  viewportEl.style.backgroundPosition = `${state.panX}px ${state.panY}px, 0 0`;
  zoomLabelEl.textContent = `${Math.round(zoom * 100)}%`;

  ctx.clearRect(0, 0, canvasCssW, canvasCssH);
  ctx.save();
  ctx.translate(state.panX, state.panY);
  ctx.scale(zoom, zoom);

  // Границы экрана (Frustum Culling)
  const pad = 160 * invZoom;
  const viewMinX = -state.panX / zoom - pad;
  const viewMaxX = (canvasCssW - state.panX) / zoom + pad;
  const viewMinY = -state.panY / zoom - pad;
  const viewMaxY = (canvasCssH - state.panY) / zoom + pad;

  // Логика фокуса
  const focusNodeId = state.selectedNodeId || state.hoveredNodeId;
  const selectedEdge = state.selectedEdgeId ? state.edges.find(e => e.id === state.selectedEdgeId) : null;
  const relatedNodes = new Set();
  const relatedEdges = new Set();

  if (selectedEdge) {
    relatedEdges.add(selectedEdge.id);
    relatedNodes.add(selectedEdge.source);
    relatedNodes.add(selectedEdge.target);
  } else if (focusNodeId) {
    relatedNodes.add(focusNodeId);
    const fNode = state.nodeMap.get(focusNodeId);
    if (fNode) {
      fNode.inEdges.forEach(e => { relatedEdges.add(e.id); relatedNodes.add(e.source); });
      fNode.outEdges.forEach(e => { relatedEdges.add(e.id); relatedNodes.add(e.target); });
    }
  }

  const hasFocus = Boolean(focusNodeId || selectedEdge);
  const shouldDim = state.focusMode && Boolean(state.selectedNodeId || state.selectedEdgeId);
  const pulse = Math.sin(renderTime * 0.004) * 0.5 + 0.5;

  // ==========================================
  // 1. ФОН РАСКЛАДКИ (Орбиты / Кластеры)
  // ==========================================
  if (state.layoutMode === 'orbits' && state.orbitRings && state.orbitRings.length > 0) {
    ctx.save();
    ctx.setLineDash([5 * invZoom, 9 * invZoom]);
    ctx.lineWidth = 1 * invZoom;
    for (const ring of state.orbitRings) {
      ctx.beginPath();
      ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color + '26';
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.layoutMode === 'clusters' && state.clusterMeta && state.clusterMeta.length > 0) {
    for (const cl of state.clusterMeta) {
      if (cl.cx + cl.r < viewMinX || cl.cx - cl.r > viewMaxX || cl.cy + cl.r < viewMinY || cl.cy - cl.r > viewMaxY) continue;

      ctx.beginPath();
      ctx.arc(cl.cx, cl.cy, cl.r, 0, Math.PI * 2);
      ctx.fillStyle = cl.color + '0d';
      ctx.fill();
      ctx.lineWidth = 1.2 * invZoom;
      ctx.strokeStyle = cl.color + '38';
      ctx.stroke();

      // На сильном отдалении подписываем только крупные кластеры, при приближении — все
      const showClusterLabel = zoom < 0.95 && (zoom >= 0.25 || cl.count >= 5);
      if (showClusterLabel) {
        const shortDir = cl.dir.split('/').slice(-2).join('/');
        const fs = Math.max(10, Math.min(15, 11 / Math.max(0.22, zoom)));
        ctx.font = `600 ${fs}px Inter, sans-serif`;
        ctx.fillStyle = cl.color + 'dd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${shortDir} (${cl.count})`, cl.cx, cl.cy - cl.r - 6 / Math.max(0.22, zoom));
      }
    }
  }

  // ==========================================
  // 2. ФОНОВЫЕ СВЯЗИ (Один батч-проход)
  // ==========================================
  const heavyGraph = visibleEdges.length > 1400;
  const baseEdgeAlpha = shouldDim ? 0.03 : (heavyGraph ? 0.06 : 0.16);
  const activeEdgesToDraw = [];

  ctx.beginPath();
  ctx.lineWidth = Math.max(0.6, 1.05 * invZoom);
  ctx.strokeStyle = `rgba(148, 163, 184, ${baseEdgeAlpha})`;

  for (const edge of visibleEdges) {
    const src = state.nodeMap.get(edge.source);
    const tgt = state.nodeMap.get(edge.target);
    if (!src || !tgt) continue;

    if (Math.max(src.x, tgt.x) < viewMinX || Math.min(src.x, tgt.x) > viewMaxX ||
        Math.max(src.y, tgt.y) < viewMinY || Math.min(src.y, tgt.y) > viewMaxY) continue;

    if (relatedEdges.has(edge.id) || edge.id === state.selectedEdgeId) {
      activeEdgesToDraw.push({ edge, src, tgt });
      continue;
    }

    if (heavyGraph) {
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
    } else {
      const dx = tgt.x - src.x;
      const dy = tgt.y - src.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = Math.min(26, dist * 0.09);
      const cpx = (src.x + tgt.x) * 0.5 - (dy / dist) * curve;
      const cpy = (src.y + tgt.y) * 0.5 + (dx / dist) * curve;
      ctx.moveTo(src.x, src.y);
      ctx.quadraticCurveTo(cpx, cpy, tgt.x, tgt.y);
    }
  }
  ctx.stroke();

  // ==========================================
  // 3. АКТИВНЫЕ СВЯЗИ (Неон + Кометы Data Flow)
  // ==========================================
  if (activeEdgesToDraw.length > 0) {
    for (const { edge, src, tgt } of activeEdgesToDraw) {
      const isSelEdge = edge.id === state.selectedEdgeId;
      const srcColor = (CATEGORIES[src.category] || CATEGORIES.core).color;
      const tgtColor = (CATEGORIES[tgt.category] || CATEGORIES.core).color;

      const dx = tgt.x - src.x;
      const dy = tgt.y - src.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = Math.min(48, dist * 0.15);
      const cpx = (src.x + tgt.x) * 0.5 - (dy / dist) * curve;
      const cpy = (src.y + tgt.y) * 0.5 + (dx / dist) * curve;

      const grad = ctx.createLinearGradient(src.x, src.y, tgt.x, tgt.y);
      grad.addColorStop(0, srcColor);
      grad.addColorStop(1, tgtColor);

      // Внешнее мягкое свечение линии (без shadowBlur)
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.quadraticCurveTo(cpx, cpy, tgt.x, tgt.y);
      ctx.strokeStyle = srcColor;
      ctx.globalAlpha = isSelEdge ? 0.3 : 0.16;
      ctx.lineWidth = (isSelEdge ? 9 : 6) / Math.max(0.5, zoom);
      ctx.stroke();

      // Основная чёткая линия
      ctx.globalAlpha = isSelEdge ? 1 : 0.92;
      ctx.strokeStyle = grad;
      ctx.lineWidth = (isSelEdge ? 3 : 2) / Math.max(0.5, zoom);
      ctx.stroke();

      // Стрелка направления у цели
      const ang = Math.atan2(tgt.y - cpy, tgt.x - cpx);
      const arrowLen = Math.max(6, 9 / Math.max(0.55, zoom));
      const ax = tgt.x - Math.cos(ang) * (tgt.r + 3);
      const ay = tgt.y - Math.sin(ang) * (tgt.r + 3);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - arrowLen * Math.cos(ang - 0.42), ay - arrowLen * Math.sin(ang - 0.42));
      ctx.lineTo(ax - arrowLen * Math.cos(ang + 0.42), ay - arrowLen * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fillStyle = tgtColor;
      ctx.fill();

      // Плавная комета передачи данных (голова + 3 сегмента хвоста)
      if (zoom > 0.28) {
        const speed = isSelEdge ? 1100 : 1900;
        const baseT = ((renderTime / speed) + (edge._phase || 0)) % 1;
        const sprite = getParticleSprite(srcColor);
        const headSize = Math.max(10, 16 / Math.max(0.5, zoom));

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let s = 3; s >= 0; s--) {
          const t = baseT - s * 0.025;
          if (t < 0 || t > 1) continue;
          const u = 1 - t;
          const px = u * u * src.x + 2 * u * t * cpx + t * t * tgt.x;
          const py = u * u * src.y + 2 * u * t * cpy + t * t * tgt.y;
          const sz = headSize * (1 - s * 0.2);
          ctx.globalAlpha = 1 - s * 0.26;
          ctx.drawImage(sprite, px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ==========================================
  // 4. УЗЛЫ: ПРОХОД 1 — АППАРАТНЫЙ НЕОН (Additive)
  // ==========================================
  const visibleInFrame = [];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const node of visibleNodes) {
    const r = node.r || 10;
    if (node.x + r * 3 < viewMinX || node.x - r * 3 > viewMaxX ||
        node.y + r * 3 < viewMinY || node.y - r * 3 > viewMaxY) continue;

    const cat = CATEGORIES[node.category] || CATEGORIES.core;
    const isSel = node.id === state.selectedNodeId;
    const isHov = node.id === state.hoveredNodeId;
    const isRel = relatedNodes.has(node.id);
    const isDim = shouldDim && !isRel;
    const hasSecrets = Boolean(node.secrets && node.secrets.length > 0);

    visibleInFrame.push({ node, cat, r, isSel, isHov, isRel, isDim, hasSecrets });

    if (!isDim && zoom > 0.18 && (isSel || isHov || isRel || hasSecrets || r >= 12)) {
      const glowColor = hasSecrets && !isSel ? '#ff5c7c' : cat.color;
      const mult = isSel ? 4.4 + pulse * 0.5 : (isHov || hasSecrets ? 3.4 : 2.5);
      const sz = r * mult * 2;
      ctx.globalAlpha = isSel ? 0.95 : (isHov ? 0.8 : 0.55);
      ctx.drawImage(getGlowSprite(glowColor), node.x - sz * 0.5, node.y - sz * 0.5, sz, sz);
    }
  }
  ctx.restore();

  // ==========================================
  // 5. УЗЛЫ: ПРОХОД 2 — ГЕОМЕТРИЯ, ТЕЛЕМЕТРИЯ, РАДАР И HUD
  // ==========================================
  const labelsToDraw = [];
  const shockPhase = (renderTime % 1800) / 1800; // 0..1 для радар-волны секретов

  for (const item of visibleInFrame) {
    const { node, cat, r, isSel, isHov, isRel, isDim, hasSecrets } = item;
    ctx.globalAlpha = isDim ? 0.14 : 1;

    // 1. Импульсная радар-волна (Shockwave) для файлов с утечками
    if (hasSecrets && !isDim && zoom > 0.25) {
      const waveR = r + shockPhase * (r * 2.4);
      ctx.beginPath();
      ctx.arc(node.x, node.y, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff5c7c';
      ctx.globalAlpha = (1 - shockPhase) * 0.65;
      ctx.lineWidth = 1.6 / Math.max(0.5, zoom);
      ctx.stroke();
      ctx.globalAlpha = isDim ? 0.14 : 1; // Возвращаем прозрачность
    }

    // 2. Дуги живой телеметрии (входящие vs исходящие связи вокруг узла)
    const totalDeg = node.inEdges.length + node.outEdges.length;
    if (!isDim && totalDeg > 0 && zoom >= 0.42) {
      const telR = r + 3.8 / Math.max(0.6, zoom);
      const inRatio = node.inEdges.length / totalDeg;
      const startA = -Math.PI / 2;
      const splitA = startA + inRatio * Math.PI * 2;

      ctx.lineWidth = 1.8 / Math.max(0.6, zoom);
      if (node.inEdges.length > 0) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, telR, startA, splitA - 0.12);
        ctx.strokeStyle = '#5ecbffaa'; // Входящие (Cyan)
        ctx.stroke();
      }
      if (node.outEdges.length > 0) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, telR, splitA + 0.12, startA + Math.PI * 2 - 0.12);
        ctx.strokeStyle = cat.color + 'cc'; // Исходящие (Цвет категории)
        ctx.stroke();
      }
    }

    // 3. Вращающийся HUD-прицел (Target Lock) вокруг выбранного или наведённого узла
    if (isSel || isHov) {
      const rot = renderTime * (isSel ? 0.0016 : -0.0009);
      const hudR = r + (isSel ? 9 : 7) / Math.max(0.55, zoom);
      ctx.save();
      ctx.translate(node.x, node.y);
      ctx.rotate(rot);
      ctx.strokeStyle = isSel ? '#ffffff' : cat.color;
      ctx.lineWidth = (isSel ? 1.8 : 1.3) / Math.max(0.55, zoom);
      for (let k = 0; k < 4; k++) {
        const a0 = k * (Math.PI / 2) + 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, hudR, a0, a0 + 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Корпус узла с уникальной геометрией категории
    traceNodeShape(ctx, node.x, node.y, r, node.category);
    ctx.fillStyle = isSel ? cat.color : '#090e1c';
    ctx.fill();

    // Внешний неоновый контур
    ctx.lineWidth = (isSel ? 2.6 : isHov ? 2.2 : hasSecrets ? 2 : 1.4) / Math.max(0.5, zoom);
    ctx.strokeStyle = hasSecrets && !isSel ? '#ff5c7c' : (isSel ? '#ffffff' : cat.color);
    ctx.stroke();

    // 5. Внутренний энергетический реактор / ядро
    if (node.category === 'entry' && !isSel) {
      // Вращающийся внутренний треугольник-реактор для точек входа
      ctx.save();
      ctx.translate(node.x, node.y);
      ctx.rotate(renderTime * 0.0012);
      ctx.beginPath();
      const ir = r * 0.52;
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 / 3) * i;
        if (i === 0) ctx.moveTo(Math.cos(a) * ir, Math.sin(a) * ir);
        else ctx.lineTo(Math.cos(a) * ir, Math.sin(a) * ir);
      }
      ctx.closePath();
      ctx.fillStyle = cat.color;
      ctx.fill();
      ctx.restore();
    } else if (!isSel) {
      const coreR = Math.max(2.2, r * (isHov ? 0.46 : 0.34));
      ctx.beginPath();
      ctx.arc(node.x, node.y, coreR, 0, Math.PI * 2);
      ctx.fillStyle = cat.color;
      ctx.fill();
    } else {
      // Белая точка-фокус в центре выбранного узла
      ctx.beginPath();
      ctx.arc(node.x, node.y, Math.max(2.6, r * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    // 6. Бейдж секретов
    if (hasSecrets && !isDim) {
      const bx = node.x + r * 0.78;
      const by = node.y - r * 0.78;
      const br = Math.max(5.5, 7 / Math.max(0.65, zoom));
      ctx.beginPath();
      ctx.arc(bx, by, br + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 92, 124, 0.32)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = '#ff5c7c';
      ctx.fill();

      if (zoom >= 0.45) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${Math.round(br * 1.2)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(node.secrets.length), bx, by + 0.5);
      }
    }

    // Умный LOD для подписей
    const showLabel =
      isSel || isHov || (hasFocus && isRel) ||
      (zoom >= 0.72 && !isDim) ||
      (zoom >= 0.38 && !isDim && (r >= 13 || hasSecrets));

    if (showLabel) {
      labelsToDraw.push({ node, color: cat.color, priority: isSel || isHov });
    }
  }

  ctx.globalAlpha = 1;

  // ==========================================
  // 6. ПОДПИСИ (HUD-плашки + микро-телеметрия)
  // ==========================================
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const fontSize = Math.max(10, Math.min(13.5, 11.5 / Math.max(0.55, zoom)));
  const subFontSize = Math.max(8.5, fontSize * 0.78);
  const padX = 8 / Math.max(0.6, zoom);
  const padY = 4 / Math.max(0.6, zoom);

  for (const item of labelsToDraw) {
    const { node, color, priority } = item;
    const font = `${priority ? '700' : '500'} ${fontSize}px Inter, sans-serif`;
    const text = node.name.length > 26 && !priority ? node.name.slice(0, 24) + '…' : node.name;
    const ty = node.y + (node.r || 10) + (priority ? 12 : 7) / Math.max(0.6, zoom);

    const showMeta = priority || zoom >= 1.25;
    const metaText = showMeta ? `${node.lines}L • ƒ${node.exports.length} • ⇄${node.inEdges.length + node.outEdges.length}` : '';
    const subFont = `500 ${subFontSize}px "JetBrains Mono", monospace`;

    const tw = Math.max(
      getCachedTextWidth(text, font),
      showMeta ? getCachedTextWidth(metaText, subFont) : 0
    );
    const boxW = tw + padX * 2;
    const boxH = fontSize + (showMeta ? subFontSize + 4 : 0) + padY * 2;
    const px = node.x - boxW * 0.5;
    const py = ty - padY;

    if (priority || zoom > 0.52) {
      drawRoundedRect(ctx, px, py, boxW, boxH, 7 / Math.max(0.55, zoom));
      ctx.fillStyle = priority ? 'rgba(9, 14, 28, 0.95)' : 'rgba(6, 9, 18, 0.82)';
      ctx.fill();
      ctx.lineWidth = (priority ? 1.4 : 0.9) / Math.max(0.55, zoom);
      ctx.strokeStyle = priority ? color : 'rgba(255, 255, 255, 0.14)';
      ctx.stroke();

      // Акцентная полоска слева на HUD-плашке
      if (priority) {
        drawRoundedRect(ctx, px + 2, py + 3, 2.5 / Math.max(0.6, zoom), boxH - 6, 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    }

    ctx.font = font;
    ctx.fillStyle = priority ? '#ffffff' : 'rgba(226, 232, 240, 0.92)';
    ctx.fillText(text, node.x, ty);

    if (showMeta) {
      ctx.font = subFont;
      ctx.fillStyle = color + 'dd';
      ctx.fillText(metaText, node.x, ty + fontSize + 3);
    }
  }

  ctx.restore();
}

function updateHeaderStats() {
  const visibleCount = visibleNodes.length;
  const visibleEdgesCount = visibleEdges.length;
  projectStatsEl.textContent = `${visibleCount} файлов • ${visibleEdgesCount} связей`;

  if (state.sourceType === 'github') {
    projectBadgeEl.textContent = 'GITHUB';
    projectBadgeEl.className = 'hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-500/20 text-violet-300 border border-violet-400/35';
  } else if (state.sourceType === 'repomix') {
    projectBadgeEl.textContent = 'REPOMIX';
    projectBadgeEl.className = 'hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25';
  } else {
    projectBadgeEl.textContent = 'ДЕМО';
    projectBadgeEl.className = 'hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/25';
  }
}
</file>

<file path="web/js/09-camera.js">
/* =========================================================================
   09-camera.js
   Камера: pan / zoom / fly-to, hit-testing на canvas, pointer events
   ========================================================================= */

function applyCameraTransform() {
  requestRedraw();
}

function fitToScreen(animate = false) {
  if (visibleNodes.length === 0) return;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of visibleNodes) {
    const r = n.r || 20;
    if (n.x - r < minX) minX = n.x - r;
    if (n.y - r < minY) minY = n.y - r;
    if (n.x + r > maxX) maxX = n.x + r;
    if (n.y + r > maxY) maxY = n.y + r;
  }

  const rect = viewportEl.getBoundingClientRect();
  const pad = 75;
  const graphW = Math.max(200, maxX - minX);
  const graphH = Math.max(200, maxY - minY);

  const targetZoom = Math.max(0.06, Math.min(1.25, Math.min((rect.width - pad * 2) / graphW, (rect.height - pad * 2) / graphH)));
  const targetPanX = rect.width / 2 - ((minX + maxX) / 2) * targetZoom;
  const targetPanY = rect.height / 2 - ((minY + maxY) / 2) * targetZoom;

  if (animate) animateCameraTo(targetPanX, targetPanY, targetZoom);
  else {
    state.zoom = targetZoom;
    state.panX = targetPanX;
    state.panY = targetPanY;
    requestRedraw();
  }
}

function flyToNode(nodeId) {
  const node = state.nodeMap.get(nodeId);
  if (!node || !node.visible) return;
  const rect = viewportEl.getBoundingClientRect();
  const targetZoom = Math.max(0.95, Math.min(1.5, state.zoom < 0.85 ? 1.1 : state.zoom));
  animateCameraTo(
    rect.width / 2 - node.x * targetZoom,
    rect.height / 2 - node.y * targetZoom,
    targetZoom
  );
}

let cameraAnimRaf = null;
function animateCameraTo(tx, ty, tz) {
  if (cameraAnimRaf) cancelAnimationFrame(cameraAnimRaf);
  const sx = state.panX, sy = state.panY, sz = state.zoom;
  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / 340);
    const ease = 1 - Math.pow(1 - t, 3);
    state.panX = sx + (tx - sx) * ease;
    state.panY = sy + (ty - sy) * ease;
    state.zoom = sz + (tz - sz) * ease;
    requestRedraw();
    if (t < 1) cameraAnimRaf = requestAnimationFrame(step);
  }
  cameraAnimRaf = requestAnimationFrame(step);
}

function screenToWorld(clientX, clientY) {
  const rect = viewportEl.getBoundingClientRect();
  return {
    wx: (clientX - rect.left - state.panX) / state.zoom,
    wy: (clientY - rect.top - state.panY) / state.zoom
  };
}

function findNodeAt(wx, wy) {
  const extra = 6 / state.zoom;
  for (let i = visibleNodes.length - 1; i >= 0; i--) {
    const n = visibleNodes[i];
    const hitR = (n.r || 10) + extra;
    const dx = wx - n.x;
    const dy = wy - n.y;
    if (dx * dx + dy * dy <= hitR * hitR) return n;
  }
  return null;
}

function distToSegmentSq(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - x1) ** 2 + (py - y1) ** 2;
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx, projY = y1 + t * dy;
  return (px - projX) ** 2 + (py - projY) ** 2;
}

function findEdgeAt(wx, wy) {
  const maxDistSq = (11 / Math.max(0.45, state.zoom)) ** 2;
  let bestEdge = null;
  let bestDist = maxDistSq;
  for (const edge of visibleEdges) {
    const src = state.nodeMap.get(edge.source);
    const tgt = state.nodeMap.get(edge.target);
    if (!src || !tgt) continue;
    const dSq = distToSegmentSq(wx, wy, src.x, src.y, tgt.x, tgt.y);
    if (dSq < bestDist) {
      bestDist = dSq;
      bestEdge = edge;
    }
  }
  return bestEdge;
}

let isPanning = false, draggingNode = null;
let pointerStartX = 0, pointerStartY = 0, origPanX = 0, origPanY = 0, origNodeX = 0, origNodeY = 0, pointerMoved = false;

viewportEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;
  pointerMoved = false;

  const hitNode = findNodeAt(wx, wy);
  if (hitNode) {
    draggingNode = hitNode;
    origNodeX = hitNode.x;
    origNodeY = hitNode.y;
    viewportEl.classList.add('panning');
  } else {
    isPanning = true;
    origPanX = state.panX;
    origPanY = state.panY;
    viewportEl.classList.add('panning');
  }
  viewportEl.setPointerCapture(e.pointerId);
});

viewportEl.addEventListener('pointermove', (e) => {
  if (draggingNode) {
    const dx = (e.clientX - pointerStartX) / state.zoom;
    const dy = (e.clientY - pointerStartY) / state.zoom;
    if (Math.abs(e.clientX - pointerStartX) > 3 || Math.abs(e.clientY - pointerStartY) > 3) pointerMoved = true;
    if (pointerMoved) {
      draggingNode.x = origNodeX + dx;
      draggingNode.y = origNodeY + dy;
      requestRedraw();
    }
    return;
  }

  if (isPanning) {
    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pointerMoved = true;
    state.panX = origPanX + dx;
    state.panY = origPanY + dy;
    requestRedraw();
    return;
  }

  // Наведение на узел
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  const hovered = findNodeAt(wx, wy);
  const nextId = hovered ? hovered.id : null;
  viewportEl.style.cursor = hovered ? 'pointer' : 'grab';
  if (state.hoveredNodeId !== nextId) {
    state.hoveredNodeId = nextId;
    requestRedraw();
  }
});

const endPointer = (e) => {
  if (!isPanning && !draggingNode) return;
  const wasDraggingNode = draggingNode;
  draggingNode = null;
  isPanning = false;
  viewportEl.classList.remove('panning');
  if (viewportEl.hasPointerCapture(e.pointerId)) viewportEl.releasePointerCapture(e.pointerId);

  if (!pointerMoved) {
    if (wasDraggingNode) {
      selectNode(wasDraggingNode.id);
    } else {
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      const hitEdge = findEdgeAt(wx, wy);
      if (hitEdge) selectEdge(hitEdge.id);
      else clearSelection();
    }
  }
};
viewportEl.addEventListener('pointerup', endPointer);
viewportEl.addEventListener('pointercancel', endPointer);

viewportEl.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = viewportEl.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const newZoom = Math.max(0.06, Math.min(3.5, state.zoom * (e.deltaY < 0 ? 1.12 : 0.89)));
  const ratio = newZoom / state.zoom;
  state.panX = mx - (mx - state.panX) * ratio;
  state.panY = my - (my - state.panY) * ratio;
  state.zoom = newZoom;
  requestRedraw();
}, { passive: false });
</file>

<file path="web/js/10-inspector.js">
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
    const codeLines = (node.code || '').split(/\r?\n/);
    const maxPreviewLines = 1500;
    const numberedCodeHtml = codeLines.slice(0, maxPreviewLines).map((ln, idx) => {
      const num = idx + 1;
      const isSec = secretLinesSet.has(num);
      return `<div id="code-line-${num}" class="code-line${isSec ? ' has-secret-line' : ''}"><span class="code-line-num">${num}</span><span class="code-line-text">${escapeHtml(ln) || ' '}</span></div>`;
    }).join('') + (codeLines.length > maxPreviewLines ? `<div class="code-line text-slate-500">... ещё ${codeLines.length - maxPreviewLines} строк ...</div>` : '');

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

        <button onclick="askAgentAboutSelectedNode()" class="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-xs transition">✨ Спросить R&D Агента об этом файле</button>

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
</file>

<file path="web/js/11-filters-search.js">
/* =========================================================================
   11-filters-search.js
   Фильтры категорий + живой поиск по путям и экспортам + горячие клавиши
   ========================================================================= */

function renderCategoryFilters() {
  const counts = {};
  Object.keys(CATEGORIES).forEach(k => counts[k] = 0);
  state.nodes.forEach(n => { counts[n.category] = (counts[n.category] || 0) + 1; });

  categoryFiltersEl.innerHTML = Object.entries(CATEGORIES)
    .filter(([key]) => counts[key] > 0)
    .map(([key, cat]) => {
      const active = state.activeCategories.has(key);
      return `
        <button
          data-cat="${key}"
          class="cat-chip glass-panel px-2.5 py-1 rounded-xl text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${active ? 'text-white' : 'text-slate-500 opacity-55'}"
          style="border-color: ${active ? cat.color + '66' : 'rgba(255,255,255,0.08)'}"
        >
          <span class="w-2 h-2 rounded-full" style="background:${cat.color}"></span>
          <span>${cat.label.split(' ')[0]}</span>
          <span class="text-[10px] font-mono-code opacity-75">${counts[key]}</span>
        </button>
      `;
    }).join('');

  categoryFiltersEl.querySelectorAll('.cat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      if (state.activeCategories.has(cat)) {
        if (state.activeCategories.size > 1) state.activeCategories.delete(cat);
      } else {
        state.activeCategories.add(cat);
      }
      renderCategoryFilters();
      renderGraph();
    });
  });
}

function handleSearch() {
  const q = searchInputEl.value.trim().toLowerCase();
  searchClearEl.classList.toggle('hidden', !q);
  if (!q) { searchResultsEl.classList.add('hidden'); return; }

  const matches = [];
  for (const node of state.nodes) {
    const pathMatch = node.path.toLowerCase().includes(q);
    const fnMatches = node.exports.filter(fn => fn.toLowerCase().includes(q));
    if (pathMatch || fnMatches.length > 0) matches.push({ node, fnMatches });
  }

  if (matches.length === 0) {
    searchResultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400 text-center">Ничего не найдено по «${escapeHtml(q)}»</div>`;
  } else {
    searchResultsEl.innerHTML = matches.slice(0, 14).map(({ node, fnMatches }) => {
      const cat = CATEGORIES[node.category] || CATEGORIES.core;
      return `
        <button data-jump="${escapeHtml(node.id)}" class="w-full px-3 py-2 text-left hover:bg-white/10 transition flex items-center justify-between gap-2 border-b border-white/5 last:border-0">
          <div class="min-w-0">
            <div class="text-xs font-semibold text-white truncate">${escapeHtml(node.name)}</div>
            <div class="text-[10px] font-mono-code text-slate-400 truncate">${escapeHtml(node.path)}</div>
            ${fnMatches.length > 0 ? `<div class="text-[10px] font-mono-code text-emerald-300 truncate mt-0.5">ƒ ${escapeHtml(fnMatches.join(', '))}</div>` : ''}
          </div>
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${cat.color}"></span>
        </button>
      `;
    }).join('');
    searchResultsEl.querySelectorAll('button[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => { window.jumpToNode(btn.dataset.jump); searchResultsEl.classList.add('hidden'); });
    });
  }
  searchResultsEl.classList.remove('hidden');
}

searchInputEl.addEventListener('input', handleSearch);
searchInputEl.addEventListener('focus', () => { if (searchInputEl.value.trim()) handleSearch(); });
searchClearEl.addEventListener('click', () => { searchInputEl.value = ''; handleSearch(); searchInputEl.focus(); });
document.addEventListener('click', (e) => {
  if (!searchInputEl.contains(e.target) && !searchResultsEl.contains(e.target)) searchResultsEl.classList.add('hidden');
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInputEl.focus();
    searchInputEl.select();
    return;
  }
  if (e.key === 'Escape') {
    document.getElementById('github-modal')?.classList.add('hidden');
    settingsModal?.classList.add('hidden');
    searchResultsEl?.classList.add('hidden');
    clearSelection();
  }
});
</file>

<file path="web/js/12-my-project.js">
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
</file>

<file path="web/js/13-github-scanner.js">
/* =========================================================================
   13-github-scanner.js
   GitHub-сканер: парсинг URL, фильтрация файлов, приоритеты, загрузка
   ========================================================================= */

// 🔧 ГЛАВНЫЕ НАСТРОЙКИ СКАНЕРА
const GITHUB_MAX_FILES = 500;          // Сколько файлов максимум качаем
const GITHUB_MAX_FILE_SIZE = 250000;   // 250 КБ на файл (было 180 КБ)
const GITHUB_BATCH_SIZE = 25;          // Параллельных запросов за раз
const GITHUB_PROGRESS_THROTTLE = 8;    // Обновлять UI раз в N файлов

function parseGitHubUrl(raw) {
  const cleaned = raw.trim().replace(/\/+$/, '').replace(/\.git$/, '');
  const fullMatch = cleaned.match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
  if (fullMatch) return { owner: fullMatch[1], repo: fullMatch[2] };
  const shortMatch = cleaned.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) return { owner: shortMatch[1], repo: shortMatch[2] };
  return null;
}

function isIgnoredRepoPath(path) {
  const p = path.toLowerCase();
  const name = p.split('/').pop() || '';

  // Файлы высокого риска всегда пропускаем в сканер
  if (
    name === '.env' || name.startsWith('.env.') ||
    name === '.npmrc' || name === '.pypirc' || name === '.netrc' ||
    name.includes('secret') || name.includes('credential') ||
    name.endsWith('.pem') || name.endsWith('.key') || name.endsWith('.p12')
  ) return false;

  const ignoredDirs = [
    'node_modules/', 'dist/', 'build/', '.git/', '.vscode/',
    '.next/', '.nuxt/', 'coverage/', 'vendor/', 'target/', '__pycache__/',
    '.venv/', 'venv/', 'assets/', 'images/', 'img/', 'fonts/', 'icons/',
    '__tests__/', 'e2e/', 'cypress/', 'fixtures/', 'docs/assets/'
  ];
  if (ignoredDirs.some(d => p.startsWith(d) || p.includes('/' + d))) return true;

  const ignoredFiles = [
    'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb',
    'cargo.lock', 'poetry.lock', 'composer.lock', '.ds_store', 'license'
  ];
  if (ignoredFiles.includes(name)) return true;
  if (/\.(test|spec|d)\.(ts|tsx|js|jsx)$/i.test(name)) return true;
  if (/\.min\.(js|css)$/i.test(name)) return true;

  const allowedExts = [
    '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.rs', '.go', '.php', '.rb', '.java', '.kt', '.cs', '.dart',
    '.html', '.css', '.scss', '.vue', '.svelte', '.json', '.toml', '.yml', '.yaml', '.ini', '.conf', '.cfg',
    '.properties', '.sh', '.bash', '.ps1', '.bat', '.md', '.sql', '.txt', '.xml', '.env'
  ];
  return !allowedExts.some(ext => p.endsWith(ext));
}

function scoreRepoFilePriority(path, size = 0) {
  const p = path.toLowerCase();
  const name = p.split('/').pop() || '';
  let score = 0;

  // Максимальный приоритет файлам, где чаще всего лежат ключи и конфиги
  if (name === '.env' || name.startsWith('.env.')) score += 260;
  if (name.includes('secret') || name.includes('credential') || name.includes('wallet') || name.includes('keystore')) score += 220;
  if (name.endsWith('.pem') || name.endsWith('.key')) score += 220;
  if (name.includes('config') || name.includes('docker-compose') || p.startsWith('.github/workflows/')) score += 150;

  if (p === 'readme.md') score += 120;
  if (p === 'package.json' || p === 'cargo.toml' || p === 'pyproject.toml') score += 110;
  if (p === 'index.html' || p.endsWith('/main.ts') || p.endsWith('/index.ts') || p.endsWith('/app.tsx') || p.endsWith('/main.rs') || p.endsWith('/main.py')) score += 95;
  if (p.startsWith('src/')) score += 55;
  if (p.startsWith('app/') || p.startsWith('lib/') || p.startsWith('packages/')) score += 40;
  if (p.endsWith('.ts') || p.endsWith('.tsx') || p.endsWith('.rs') || p.endsWith('.py')) score += 25;
  if (p.endsWith('.js') || p.endsWith('.jsx') || p.endsWith('.vue') || p.endsWith('.svelte')) score += 20;
  if (p.endsWith('.yml') || p.endsWith('.yaml') || p.endsWith('.sh') || p.endsWith('.ini')) score += 18;
  if (p.endsWith('.css') || p.endsWith('.html')) score += 12;
  if (p.endsWith('.json') || p.endsWith('.md')) score += 5;
  if (size > GITHUB_MAX_FILE_SIZE) score -= 80;
  const depth = p.split('/').length;
  score -= depth * 2;
  return score;
}

function setGithubProgress(show, title = '', sub = '', done = 0, total = 0) {
  const overlay = document.getElementById('github-progress-overlay');
  overlay.classList.toggle('hidden', !show);
  if (!show) return;
  document.getElementById('gh-progress-title').textContent = title;
  document.getElementById('gh-progress-sub').textContent = sub;
  const pct = total > 0 ? Math.max(8, Math.round((done / total) * 100)) : 12;
  document.getElementById('gh-progress-bar').style.width = `${pct}%`;
  document.getElementById('gh-progress-count').textContent = total > 0 ? `${done} / ${total} файлов` : 'Запрос к API...';
}

async function scanGitHubRepository(rawInput) {
  const parsed = parseGitHubUrl(rawInput);
  if (!parsed) {
    showToast('Неверный формат ссылки. Используйте https://github.com/user/repo или user/repo', 'error');
    return;
  }

  const { owner, repo } = parsed;
  const token = (localStorage.getItem(STORAGE.GITHUB_TOKEN) || '').trim();
  const ghHeaders = { 'Accept': 'application/vnd.github+json' };
  if (token) ghHeaders['Authorization'] = `Bearer ${token}`;

  document.getElementById('github-modal').classList.add('hidden');
  setGithubProgress(true, `Сканирование ${owner}/${repo}`, 'Получение метаданных репозитория...', 0, 0);

  try {
    // 1. Метаданные репозитория (узнаём default_branch)
    const metaRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: ghHeaders });
    if (!metaRes.ok) {
      if (metaRes.status === 404) throw new Error('Репозиторий не найден или он приватный');
      if (metaRes.status === 403) throw new Error('Превышен лимит GitHub API (60/час). Добавьте GitHub Token в настройках ⚙');
      throw new Error(`GitHub API HTTP ${metaRes.status}`);
    }
    const meta = await metaRes.json();
    const branch = meta.default_branch || 'main';

    // 2. Дерево файлов
    setGithubProgress(true, `Сканирование ${owner}/${repo}`, `Читаю дерево ветки ${branch}...`, 0, 0);
    const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`, { headers: ghHeaders });
    if (!treeRes.ok) throw new Error(`Не удалось получить дерево файлов (HTTP ${treeRes.status})`);
    const treeData = await treeRes.json();

    const blobs = (treeData.tree || [])
      .filter(item => item.type === 'blob' && item.path && !isIgnoredRepoPath(item.path) && (item.size || 0) < GITHUB_MAX_FILE_SIZE);

    if (blobs.length === 0) {
      throw new Error('В репозитории не найдено подходящих исходных файлов');
    }

    // 3. Приоритетный отбор (до 500 самых важных файлов)
    blobs.sort((a, b) => scoreRepoFilePriority(b.path, b.size) - scoreRepoFilePriority(a.path, a.size));
    const selected = blobs.slice(0, GITHUB_MAX_FILES);

    // 4. Параллельная загрузка батчами через raw.githubusercontent.com
    const rawFiles = [];
    let completed = 0;
    let lastProgressUpdate = 0;

    for (let i = 0; i < selected.length; i += GITHUB_BATCH_SIZE) {
      const batch = selected.slice(i, i + GITHUB_BATCH_SIZE);
      await Promise.all(batch.map(async (item) => {
        const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${item.path.split('/').map(encodeURIComponent).join('/')}`;
        try {
          const r = await fetch(rawUrl);
          if (r.ok) {
            const text = await r.text();
            rawFiles.push({ path: item.path, code: text });
          }
        } catch (_) {}
        completed++;
      }));

      // Троттлинг UI: обновляем прогресс раз в N файлов
      if (completed - lastProgressUpdate >= GITHUB_PROGRESS_THROTTLE || completed === selected.length) {
        setGithubProgress(true, `Загрузка ${owner}/${repo}`,
          `Скачано ${rawFiles.length} из ${completed} (батч ${Math.ceil(completed / GITHUB_BATCH_SIZE)})`,
          completed, selected.length);
        lastProgressUpdate = completed;
      }
    }

    setGithubProgress(false);

    if (rawFiles.length === 0) {
      throw new Error('Не удалось скачать содержимое файлов с raw.githubusercontent.com');
    }

    state.repoMeta = {
      owner,
      repo,
      branch,
      stars: meta.stargazers_count || 0,
      description: meta.description || '',
      url: meta.html_url || `https://github.com/${owner}/${repo}`,
      allBlobs: blobs,
      scannedPaths: new Set(selected.map(b => b.path))
    };

    loadProjectFiles(rawFiles, `${owner}/${repo}`, 'github');
    showToast(`GitHub ${owner}/${repo}: загружено ${rawFiles.length} файлов и ${state.edges.length} связей!`, 'success');
  } catch (err) {
    setGithubProgress(false);
    showToast(`Ошибка GitHub-сканера: ${err.message}`, 'error');
  }
}
</file>

<file path="web/js/14-ai-providers.js">
/* =========================================================================
   14-ai-providers.js
   Провайдеры ИИ: Groq / Gemini / OpenRouter / Cerebras / Mistral / GitHub / DeepSeek
   + AUTO-роутер с умным фоллбэком
   ========================================================================= */

function getMaxTokensSetting() {
  const n = Number(localStorage.getItem(STORAGE.MAX_TOKENS) || '8192');
  return Number.isFinite(n) && n >= 1024 ? Math.min(32768, n) : 8192;
}

function isSmartRouterEnabled() {
  const raw = localStorage.getItem(STORAGE.SMART_ROUTER);
  return raw === null ? true : raw === '1';
}

const RD_SYSTEM_PROMPT = `Ты — старший R&D архитектор ПО внутри инструмента "NEBULA Code Map v2".
Отвечай строго на русском языке, чётко, полно и без обрезания мыслей или списков.
Если в контексте передан и «ПАСПОРТ МОЕГО ПРОЕКТА», и «ТЕКУЩИЙ ПРОЕКТ НА КАРТЕ» (донор с GitHub), проводи глубокое сравнение: выделяй лучшие фишки донора и предлагай конкретно, что и в какие файлы моего проекта стоит перенять.
Правила форматирования:
- В таблицах пиши только короткий текст (без многострочного кода и без тегов <br>).
- Любые примеры кода оформляй строго отдельными блоками \`\`\`ts ... \`\`\` после таблицы или списка.`;

let cachedGroqModel = '';

function getAiTier() {
  return localStorage.getItem(STORAGE.TIER) === 'paid' ? 'paid' : 'free';
}

async function pickAvailableGroqModel(apiKey) {
  if (cachedGroqModel) return cachedGroqModel;
  const res = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { 'Authorization': `Bearer ${apiKey}` }
  });
  if (!res.ok) return 'llama-3.3-70b-versatile';
  const data = await res.json();
  const ids = (data.data || [])
    .map(m => m.id)
    .filter(id => id && !/whisper|tts|guard|safeguard|playai|orpheus|allam|compound/i.test(id));
  const preferred = [
    'llama-3.3-70b-versatile',
    'meta-llama/llama-4-maverick-17b-128e-instruct',
    'meta-llama/llama-4-scout-17b-16e-instruct',
    'qwen/qwen3-32b',
    'llama-3.1-8b-instant'
  ];
  for (const pref of preferred) {
    const found = ids.find(id => id.includes(pref) || id === pref);
    if (found) { cachedGroqModel = found; return found; }
  }
  cachedGroqModel = ids[0] || 'llama-3.3-70b-versatile';
  return cachedGroqModel;
}

async function callGroqAPI(userText, contextStr) {
  const apiKey = (localStorage.getItem(STORAGE.GROQ_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ Groq API');
  const model = await pickAvailableGroqModel(apiKey);
  const maxTokens = Math.min(16384, getMaxTokensSetting());
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: RD_SYSTEM_PROMPT },
        { role: 'user', content: `${contextStr.slice(0, 42000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
      ]
    })
  });
  if (!response.ok) {
    cachedGroqModel = '';
    const errData = await response.json().catch(() => ({}));
    throw new Error(`[Groq:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
  }
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('Пустой ответ от Groq');
  return { text, sources: [], usedEngine: `Groq (${model})` };
}

async function callGeminiAPI(userText, contextStr) {
  const apiKey = (localStorage.getItem(STORAGE.GEMINI_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ Gemini API');
  const useWebSearch = document.getElementById('toggle-web-search')?.checked ?? false;
  const maxTokens = getMaxTokensSetting();
  const payload = {
    contents: [{ role: 'user', parts: [{ text: `${contextStr.slice(0, 80000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }] }],
    systemInstruction: { parts: [{ text: RD_SYSTEM_PROMPT }] },
    generationConfig: { temperature: 0.3, maxOutputTokens: maxTokens }
  };
  if (useWebSearch) payload.tools = [{ google_search: {} }];
  const models = ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];
  let lastError = null;
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastError = new Error(`[Gemini:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
        if (response.status === 429 || response.status === 404) continue;
        throw lastError;
      }
      const result = await response.json();
      const candidate = result.candidates?.[0];
      const text = candidate?.content?.parts?.map(p => p.text).filter(Boolean).join('\n');
      if (!text) throw new Error('Пустой ответ Gemini');
      let sources = [];
      const gm = candidate?.groundingMetadata;
      if (gm && Array.isArray(gm.groundingChunks)) {
        sources = gm.groundingChunks.map(c => ({ uri: c.web?.uri, title: c.web?.title })).filter(s => s.uri && s.title);
      }
      return { text, sources, usedEngine: `Gemini (${model})` };
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Gemini API недоступен');
}

async function callOpenRouterFreeAPI(userText, contextStr) {
  const apiKey = (localStorage.getItem(STORAGE.OPENROUTER_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ OpenRouter API');
  const maxTokens = getMaxTokensSetting();
  const tier = getAiTier();
  const customModel = (localStorage.getItem(STORAGE.CUSTOM_MODEL) || '').trim();

  const models = tier === 'paid'
    ? [
        ...(customModel ? [customModel] : []),
        'anthropic/claude-sonnet-4',
        'google/gemini-2.5-pro',
        'openai/gpt-4.1',
        'deepseek/deepseek-r1'
      ]
    : [
        'openrouter/free',
        'qwen/qwen-2.5-coder-32b-instruct:free',
        'meta-llama/llama-3.3-70b-instruct:free',
        'deepseek/deepseek-r1:free'
      ];

  let lastErr = null;
  for (const model of models) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.origin || 'https://localhost',
          'X-Title': 'NEBULA Code Map v2'
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: RD_SYSTEM_PROMPT },
            { role: 'user', content: `${contextStr.slice(0, tier === 'paid' ? 90000 : 48000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
          ]
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastErr = new Error(`[OpenRouter:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
        continue;
      }
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) { lastErr = new Error(`[OpenRouter:${model}] Пустой ответ`); continue; }
      return { text, sources: [], usedEngine: `OpenRouter (${model})` };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('Модели OpenRouter не ответили');
}

async function callCerebrasAPI(userText, contextStr) {
  const apiKey = (localStorage.getItem(STORAGE.CEREBRAS_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ Cerebras API');
  const maxTokens = Math.min(16384, getMaxTokensSetting());
  const models = ['llama-3.3-70b', 'qwen-3-32b', 'llama3.1-8b'];
  let lastErr = null;
  for (const model of models) {
    try {
      const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: RD_SYSTEM_PROMPT },
            { role: 'user', content: `${contextStr.slice(0, 42000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
          ]
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastErr = new Error(`[Cerebras:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
        continue;
      }
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) { lastErr = new Error(`[Cerebras:${model}] Пустой ответ`); continue; }
      return { text, sources: [], usedEngine: `Cerebras (${model})` };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('Cerebras API недоступен');
}

async function callMistralAPI(userText, contextStr) {
  const apiKey = (localStorage.getItem(STORAGE.MISTRAL_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ Mistral API');
  const maxTokens = Math.min(16384, getMaxTokensSetting());
  const models = ['codestral-latest', 'mistral-large-latest', 'mistral-small-latest', 'open-mistral-nemo'];
  let lastErr = null;
  for (const model of models) {
    try {
      const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: RD_SYSTEM_PROMPT },
            { role: 'user', content: `${contextStr.slice(0, 48000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
          ]
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastErr = new Error(`[Mistral:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
        continue;
      }
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) { lastErr = new Error(`[Mistral:${model}] Пустой ответ`); continue; }
      return { text, sources: [], usedEngine: `Mistral (${model})` };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('Mistral API недоступен');
}

async function callGitHubModelsAPI(userText, contextStr) {
  const token = (localStorage.getItem(STORAGE.GITHUB_TOKEN) || '').trim();
  if (!token) throw new Error('Не указан GitHub Token (нужен для GitHub Models)');
  const maxTokens = Math.min(8192, getMaxTokensSetting());
  const models = ['gpt-4o-mini', 'Llama-3.3-70B-Instruct', 'DeepSeek-R1', 'gpt-4o'];
  let lastErr = null;
  for (const model of models) {
    try {
      const response = await fetch('https://models.inference.ai.azure.com/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: RD_SYSTEM_PROMPT },
            { role: 'user', content: `${contextStr.slice(0, 28000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
          ]
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastErr = new Error(`[GitHub:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
        continue;
      }
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) { lastErr = new Error(`[GitHub:${model}] Пустой ответ`); continue; }
      return { text, sources: [], usedEngine: `GitHub AI (${model})` };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('GitHub Models недоступен');
}

async function callDeepSeekAPI(userText, contextStr) {
  const apiKey = (localStorage.getItem(STORAGE.DEEPSEEK_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ DeepSeek API');
  const maxTokens = Math.min(8192, getMaxTokensSetting());
  const models = ['deepseek-chat', 'deepseek-reasoner'];
  let lastErr = null;
  for (const model of models) {
    try {
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          messages: [
            { role: 'system', content: RD_SYSTEM_PROMPT },
            { role: 'user', content: `${contextStr.slice(0, 64000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
          ]
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        lastErr = new Error(`[DeepSeek:${model}] ${errData?.error?.message || `HTTP ${response.status}`}`);
        continue;
      }
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content;
      if (!text) { lastErr = new Error(`[DeepSeek:${model}] Пустой ответ`); continue; }
      return { text, sources: [], usedEngine: `DeepSeek (${model})` };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('DeepSeek API недоступен');
}

async function runSmartAgentPipeline(userText) {
  const selectedMode = localStorage.getItem(STORAGE.PROVIDER) || 'auto';
  const tier = getAiTier();
  const smartFallback = isSmartRouterEnabled();
  const contextStr = buildProjectContextForAI();
  const keyMap = {
    gemini: (localStorage.getItem(STORAGE.GEMINI_KEY) || '').trim(),
    mistral: (localStorage.getItem(STORAGE.MISTRAL_KEY) || '').trim(),
    cerebras: (localStorage.getItem(STORAGE.CEREBRAS_KEY) || '').trim(),
    groq: (localStorage.getItem(STORAGE.GROQ_KEY) || '').trim(),
    github: (localStorage.getItem(STORAGE.GITHUB_TOKEN) || '').trim(),
    openrouter: (localStorage.getItem(STORAGE.OPENROUTER_KEY) || '').trim(),
    deepseek: (localStorage.getItem(STORAGE.DEEPSEEK_KEY) || '').trim()
  };
  const runners = {
    gemini: () => callGeminiAPI(userText, contextStr),
    mistral: () => callMistralAPI(userText, contextStr),
    cerebras: () => callCerebrasAPI(userText, contextStr),
    groq: () => callGroqAPI(userText, contextStr),
    github: () => callGitHubModelsAPI(userText, contextStr),
    openrouter: () => callOpenRouterFreeAPI(userText, contextStr),
    deepseek: () => callDeepSeekAPI(userText, contextStr)
  };

  // В платном режиме приоритет у OpenRouter Pro и DeepSeek, в бесплатном — у Gemini (1M контекст) и больших free-пулов
  const priorityList = tier === 'paid'
    ? ['openrouter', 'deepseek', 'gemini', 'mistral', 'cerebras', 'groq', 'github']
    : ['gemini', 'mistral', 'cerebras', 'groq', 'github', 'openrouter', 'deepseek'];

  const allConfigured = priorityList.filter(k => Boolean(keyMap[k]));
  if (allConfigured.length === 0) {
    throw new Error('Не добавлен ни один API-ключ. Откройте настройки ⚙ и создайте бесплатный ключ по ссылкам.');
  }
  let order = [];
  if (selectedMode === 'auto') {
    order = [...allConfigured];
  } else {
    if (keyMap[selectedMode]) order.push(selectedMode);
    if (smartFallback || !keyMap[selectedMode]) {
      for (const k of allConfigured) {
        if (!order.includes(k)) order.push(k);
      }
    }
  }
  const errors = [];
  for (const engineKey of order) {
    try {
      const res = await runners[engineKey]();
      if (errors.length > 0) {
        res.text = `> ⚡ *Авто-переключение на **${res.usedEngine}** после сбоя (${errors[errors.length - 1]})*\n\n${res.text}`;
      }
      return res;
    } catch (err) {
      errors.push(err?.message || String(err));
    }
  }
  throw new Error(errors.join(' | ') || 'Все настроенные ИИ-провайдеры не ответили');
}
</file>

<file path="web/js/15-ai-chat.js">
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
  try {
    const { text: reply, sources } = await runSmartAgentPipeline(clean);
    removeAiTypingIndicator();
    appendChatMessage('assistant', reply, sources);
  } catch (err) {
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

  return `${myProjectBlock}=== ТЕКУЩИЙ ПРОЕКТ НА КАРТЕ (${state.sourceType.toUpperCase()}): ${state.projectName} ===
Всего файлов: ${state.nodes.length}, связей: ${state.edges.length}
${keyMetaDocs}${securitySummary}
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
  agentMessagesEl.innerHTML = '';
  const dualNote = state.pinnedProject && state.pinnedProject.name !== state.projectName
    ? `\n\n📌 **Режим сравнения активен!** Я вижу и открытый проект **${state.projectName}**, и ваш закреплённый проект **${state.pinnedProject.name}**. Нажмите **«💡 Что перенять к нам»** для R&D-разбора.`
    : `\n\nВы можете закрепить свой проект кнопкой **📌**, а затем загрузить любой чужой репозиторий через **GitHub**, чтобы сравнивать их и забирать лучшие идеи.`;
  appendChatMessage(
    'assistant',
    `Привет! На карте загружен проект **${state.projectName}** (${state.nodes.length} файлов, ${state.edges.length} связей).${dualNote}`
  );
}
</file>

<file path="web/js/16-settings.js">
/* =========================================================================
   16-settings.js
   Настройки ИИ: бейдж провайдера, форма, сохранение, экспорт/импорт workspace
   ========================================================================= */

function updateProviderBadgeUI() {
  const provider = localStorage.getItem(STORAGE.PROVIDER) || 'auto';
  const tier = getAiTier();
  const badge = document.getElementById('agent-provider-badge');
  const labels = {
    auto: tier === 'paid' ? 'AUTO·PRO' : 'AUTO',
    groq: 'GROQ',
    gemini: 'GEMINI',
    openrouter: tier === 'paid' ? 'OR-PRO' : 'OR-FREE',
    cerebras: 'CEREBRAS',
    mistral: 'MISTRAL',
    github: 'GH-AI',
    deepseek: 'DEEPSEEK'
  };
  if (badge) badge.textContent = labels[provider] || provider.toUpperCase();
  if (quickProviderSelect && quickProviderSelect.value !== provider) {
    quickProviderSelect.value = provider;
  }
}

function syncProviderFields() {
  const mode = providerSelect.value;
  const isPaid = tierSelect.value === 'paid';
  const showAllKeys = mode === 'auto';
  groqKeyWrap.classList.toggle('hidden', !showAllKeys && mode !== 'groq');
  geminiKeyWrap.classList.toggle('hidden', !showAllKeys && mode !== 'gemini');
  openRouterKeyWrap.classList.toggle('hidden', !showAllKeys && mode !== 'openrouter');
  cerebrasKeyWrap.classList.toggle('hidden', !showAllKeys && mode !== 'cerebras');
  mistralKeyWrap.classList.toggle('hidden', !showAllKeys && mode !== 'mistral');
  deepSeekKeyWrap.classList.toggle('hidden', !showAllKeys && mode !== 'deepseek');
  customModelWrap.classList.toggle('hidden', !isPaid && mode !== 'openrouter');
}

function fillSettingsFormFromStorage() {
  providerSelect.value = localStorage.getItem(STORAGE.PROVIDER) || 'auto';
  tierSelect.value = getAiTier();
  customModelInput.value = localStorage.getItem(STORAGE.CUSTOM_MODEL) || '';
  apiKeyInput.value = localStorage.getItem(STORAGE.GEMINI_KEY) || '';
  groqKeyInput.value = localStorage.getItem(STORAGE.GROQ_KEY) || '';
  openRouterKeyInput.value = localStorage.getItem(STORAGE.OPENROUTER_KEY) || '';
  cerebrasKeyInput.value = localStorage.getItem(STORAGE.CEREBRAS_KEY) || '';
  mistralKeyInput.value = localStorage.getItem(STORAGE.MISTRAL_KEY) || '';
  deepSeekKeyInput.value = localStorage.getItem(STORAGE.DEEPSEEK_KEY) || '';
  maxTokensSelect.value = localStorage.getItem(STORAGE.MAX_TOKENS) || '8192';
  smartRouterToggle.checked = isSmartRouterEnabled();
  githubTokenInput.value = localStorage.getItem(STORAGE.GITHUB_TOKEN) || '';
  syncProviderFields();
}

function persistSettingsFromForm(showFeedback = true) {
  localStorage.setItem(STORAGE.PROVIDER, providerSelect.value);
  localStorage.setItem(STORAGE.TIER, tierSelect.value);
  localStorage.setItem(STORAGE.CUSTOM_MODEL, customModelInput.value.trim());
  localStorage.setItem(STORAGE.GEMINI_KEY, apiKeyInput.value.trim());
  localStorage.setItem(STORAGE.GROQ_KEY, groqKeyInput.value.trim());
  localStorage.setItem(STORAGE.OPENROUTER_KEY, openRouterKeyInput.value.trim());
  localStorage.setItem(STORAGE.CEREBRAS_KEY, cerebrasKeyInput.value.trim());
  localStorage.setItem(STORAGE.MISTRAL_KEY, mistralKeyInput.value.trim());
  localStorage.setItem(STORAGE.DEEPSEEK_KEY, deepSeekKeyInput.value.trim());
  localStorage.setItem(STORAGE.MAX_TOKENS, maxTokensSelect.value || '8192');
  localStorage.setItem(STORAGE.SMART_ROUTER, smartRouterToggle.checked ? '1' : '0');
  localStorage.setItem(STORAGE.GITHUB_TOKEN, githubTokenInput.value.trim());
  cachedGroqModel = '';
  updateProviderBadgeUI();
  if (showFeedback) {
    showToast(`Сохранено: ${providerSelect.value.toUpperCase()} (${tierSelect.value.toUpperCase()}), лимит ${maxTokensSelect.value}`, 'success');
  }
}

// Единый экспорт: ключи + настройки + загруженные файлы + координаты + ссылка GitHub + Мой проект
function exportFullWorkspace() {
  if (!settingsModal.classList.contains('hidden')) {
    persistSettingsFromForm(false);
  }
  const bundle = {
    app: 'NEBULA Code Map v2',
    formatVersion: 2,
    exportedAt: new Date().toISOString(),
    provider: localStorage.getItem(STORAGE.PROVIDER) || 'auto',
    tier: getAiTier(),
    customModel: (localStorage.getItem(STORAGE.CUSTOM_MODEL) || '').trim(),
    maxTokens: getMaxTokensSetting(),
    smartRouter: isSmartRouterEnabled(),
    keys: {
      groq: (localStorage.getItem(STORAGE.GROQ_KEY) || '').trim(),
      gemini: (localStorage.getItem(STORAGE.GEMINI_KEY) || '').trim(),
      openrouter: (localStorage.getItem(STORAGE.OPENROUTER_KEY) || '').trim(),
      cerebras: (localStorage.getItem(STORAGE.CEREBRAS_KEY) || '').trim(),
      mistral: (localStorage.getItem(STORAGE.MISTRAL_KEY) || '').trim(),
      deepseek: (localStorage.getItem(STORAGE.DEEPSEEK_KEY) || '').trim(),
      github: (localStorage.getItem(STORAGE.GITHUB_TOKEN) || '').trim()
    },
    workspace: {
      projectName: state.projectName,
      sourceType: state.sourceType,
      repoMeta: state.repoMeta,
      pinnedProject: state.pinnedProject,
      camera: { panX: state.panX, panY: state.panY, zoom: state.zoom },
      files: state.nodes.map(n => ({ path: n.path, code: n.code, x: n.x, y: n.y }))
    }
  };

  const safeName = (state.projectName || 'workspace').replace(/[^a-zA-Z0-9а-яА-Я._-]+/g, '_').slice(0, 40);
  const blob = new Blob([JSON.stringify(bundle)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nebula-workspace-${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Сохранено всё (${state.nodes.length} файлов + ключи + ссылки)`, 'success');
}

function importFullWorkspace(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(String(ev.target?.result || '{}'));
      const k = parsed.keys || parsed;

      if (parsed.provider) localStorage.setItem(STORAGE.PROVIDER, String(parsed.provider));
      if (parsed.tier) localStorage.setItem(STORAGE.TIER, String(parsed.tier));
      if (typeof parsed.customModel === 'string') localStorage.setItem(STORAGE.CUSTOM_MODEL, parsed.customModel.trim());
      if (parsed.maxTokens) localStorage.setItem(STORAGE.MAX_TOKENS, String(parsed.maxTokens));
      if (typeof parsed.smartRouter === 'boolean') localStorage.setItem(STORAGE.SMART_ROUTER, parsed.smartRouter ? '1' : '0');
      if (typeof k.groq === 'string') localStorage.setItem(STORAGE.GROQ_KEY, k.groq.trim());
      if (typeof k.gemini === 'string') localStorage.setItem(STORAGE.GEMINI_KEY, k.gemini.trim());
      if (typeof k.openrouter === 'string') localStorage.setItem(STORAGE.OPENROUTER_KEY, k.openrouter.trim());
      if (typeof k.cerebras === 'string') localStorage.setItem(STORAGE.CEREBRAS_KEY, k.cerebras.trim());
      if (typeof k.mistral === 'string') localStorage.setItem(STORAGE.MISTRAL_KEY, k.mistral.trim());
      if (typeof k.deepseek === 'string') localStorage.setItem(STORAGE.DEEPSEEK_KEY, k.deepseek.trim());
      if (typeof k.github === 'string') localStorage.setItem(STORAGE.GITHUB_TOKEN, k.github.trim());

      cachedGroqModel = '';
      fillSettingsFormFromStorage();
      updateProviderBadgeUI();

      const ws = parsed.workspace;
      if (ws && Array.isArray(ws.files) && ws.files.length > 0) {
        if (ws.pinnedProject) {
          state.pinnedProject = ws.pinnedProject;
          try { localStorage.setItem(STORAGE.MY_PROJECT, JSON.stringify(ws.pinnedProject)); } catch (_) {}
          renderPinnedProjectUI();
        }
        if (ws.repoMeta) state.repoMeta = ws.repoMeta;
        loadProjectFiles(ws.files, ws.projectName || 'Загруженный проект', ws.sourceType || 'repomix');

        // Восстанавливаем координаты узлов и камеру
        const posMap = new Map(ws.files.map(f => [normalizePath(f.path), f]));
        let restoredPos = false;
        for (const node of state.nodes) {
          const saved = posMap.get(node.path);
          if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
            node.x = saved.x;
            node.y = saved.y;
            restoredPos = true;
          }
        }
        if (restoredPos) renderGraph();
        if (ws.camera && typeof ws.camera.zoom === 'number') {
          state.panX = ws.camera.panX;
          state.panY = ws.camera.panY;
          state.zoom = ws.camera.zoom;
          applyCameraTransform();
        }
        showToast(`Восстановлено всё: ${ws.projectName} (${ws.files.length} ф.) + ключи`, 'success');
      } else {
        showToast('Ключи и настройки загружены из файла', 'success');
      }
    } catch (_) {
      showToast('Ошибка чтения JSON-файла', 'error');
    }
  };
  reader.readAsText(file);
}

/* --- Биндинги модалки настроек --- */
providerSelect.addEventListener('change', syncProviderFields);
tierSelect.addEventListener('change', syncProviderFields);

quickProviderSelect.addEventListener('change', () => {
  const val = quickProviderSelect.value;
  localStorage.setItem(STORAGE.PROVIDER, val);
  providerSelect.value = val;
  updateProviderBadgeUI();
  showToast(`Агент переключён: ${val.toUpperCase()}`, 'info');
});

document.getElementById('btn-api-settings').addEventListener('click', () => {
  fillSettingsFormFromStorage();
  settingsModal.classList.remove('hidden');
});

document.getElementById('btn-close-settings').addEventListener('click', () => settingsModal.classList.add('hidden'));

document.getElementById('btn-save-api-key').addEventListener('click', () => {
  persistSettingsFromForm(true);
  settingsModal.classList.add('hidden');
});

document.getElementById('btn-clear-api-key').addEventListener('click', () => {
  localStorage.removeItem(STORAGE.GEMINI_KEY);
  localStorage.removeItem(STORAGE.GROQ_KEY);
  localStorage.removeItem(STORAGE.OPENROUTER_KEY);
  localStorage.removeItem(STORAGE.CEREBRAS_KEY);
  localStorage.removeItem(STORAGE.MISTRAL_KEY);
  localStorage.removeItem(STORAGE.DEEPSEEK_KEY);
  localStorage.removeItem(STORAGE.GITHUB_TOKEN);
  apiKeyInput.value = '';
  groqKeyInput.value = '';
  openRouterKeyInput.value = '';
  cerebrasKeyInput.value = '';
  mistralKeyInput.value = '';
  deepSeekKeyInput.value = '';
  githubTokenInput.value = '';
  showToast('Все ключи очищены', 'info');
});

document.getElementById('btn-save-workspace').addEventListener('click', exportFullWorkspace);
document.getElementById('btn-load-workspace').addEventListener('click', () => importKeysFileInput.click());
document.getElementById('btn-export-keys-file').addEventListener('click', exportFullWorkspace);
document.getElementById('btn-import-keys-file').addEventListener('click', () => importKeysFileInput.click());
importKeysFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) importFullWorkspace(file);
  importKeysFileInput.value = '';
});
</file>

<file path="web/js/17-security-ui.js">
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
</file>

<file path="web/js/18-upload.js">
/* =========================================================================
   18-upload.js
   Загрузка Repomix + Drag & Drop файла на окно
   ========================================================================= */

function handleUploadedFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const parsed = parseRepomixContent(String(e.target.result || ''), file.name);
    if (parsed.length === 0) {
      showToast('Не удалось найти файлы внутри дампа Repomix (.md или .xml).', 'error');
      return;
    }
    loadProjectFiles(parsed, file.name, 'repomix');
    showToast(`Загружено ${parsed.length} файлов и ${state.edges.length} связей!`, 'success');
  };
  reader.readAsText(file);
}

/* --- Кнопка + input --- */
document.getElementById('btn-load-file').addEventListener('click', () => fileInputEl.click());
fileInputEl.addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (f) handleUploadedFile(f);
  fileInputEl.value = '';
});

/* --- Drag & Drop --- */
let dragCounter = 0;
window.addEventListener('dragenter', (e) => { e.preventDefault(); dragCounter++; dropOverlay.classList.remove('hidden-overlay'); });
window.addEventListener('dragleave', (e) => { e.preventDefault(); dragCounter--; if (dragCounter <= 0) { dragCounter = 0; dropOverlay.classList.add('hidden-overlay'); } });
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  e.preventDefault(); dragCounter = 0; dropOverlay.classList.add('hidden-overlay');
  const f = e.dataTransfer?.files?.[0];
  if (f) handleUploadedFile(f);
});
</file>

<file path="web/js/19-project-loader.js">
/* =========================================================================
   19-project-loader.js
   Центральная сборка карты: анализ файлов, раскладка, рендер, welcome
   ========================================================================= */

function loadProjectFiles(rawFiles, name, sourceType = 'demo') {
  const analyzed = analyzeProject(rawFiles);
  state.projectName = name;
  state.sourceType = sourceType;
  if (sourceType !== 'github') state.repoMeta = null;
  state.nodes = analyzed.nodes;
  state.edges = analyzed.edges;
  state.nodeMap = analyzed.nodeMap;
  state.securityFindings = analyzed.securityFindings || [];
  state.selectedNodeId = null;
  state.selectedEdgeId = null;
  state.activeCategories = new Set(Object.keys(CATEGORIES));

  computeAutoLayout(state.nodes);
  renderCategoryFilters();
  renderGraph();
  renderInspector();
  updateSecurityBadgeUI();
  updateAgentContextLabel();
  initAgentWelcome();
  fitToScreen(false);
}
</file>

<file path="web/js/20-event-bindings.js">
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

/* --- Сворачивание боковой панели (ПК + мобильные) --- */
document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
  if (window.innerWidth >= 1024) rightSidebarEl.classList.toggle('lg:hidden');
  else rightSidebarEl.classList.toggle('translate-x-full');
});
document.getElementById('btn-close-sidebar-mobile').addEventListener('click', () => rightSidebarEl.classList.add('translate-x-full'));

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
</file>

<file path="web/js/21-bootstrap.js">
/* =========================================================================
   21-bootstrap.js
   Точка входа: инициализация при DOMContentLoaded
   ========================================================================= */

window.addEventListener('DOMContentLoaded', () => {
  resizeGraphCanvas();
  loadPinnedProjectFromStorage();
  updateProviderBadgeUI();
  loadProjectFiles(getDemoFiles(), 'NEBULA Oracle Terminal (Демо)', 'demo');
});
</file>

<file path="web/index.html">
<!DOCTYPE html>
<html lang="ru" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NEBULA Code Map v2 — Архитектурная карта, GitHub-сканер & R&D ИИ-Агент</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

  <!-- Стили (подключаются в строгом порядке) -->
  <link rel="stylesheet" href="css/01-variables.css" />
  <link rel="stylesheet" href="css/02-layout.css" />
  <link rel="stylesheet" href="css/03-graph.css" />
  <link rel="stylesheet" href="css/04-inspector.css" />
  <link rel="stylesheet" href="css/05-components.css" />
</head>
<body class="flex flex-col h-screen w-screen overflow-hidden">

  <!-- ==================== ВЕРХНЯЯ ПАНЕЛЬ УПРАВЛЕНИЯ ==================== -->
  <header class="glass-panel z-40 h-14 px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
    <!-- Лого и статус проекта -->
    <div class="flex items-center gap-2.5 min-w-0">
      <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400/20 via-violet-500/25 to-emerald-400/20 border border-cyan-400/40 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(94,203,255,0.25)]">
        <svg class="w-4 h-4 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="5" cy="6" r="2.5"></circle>
          <circle cx="19" cy="6" r="2.5"></circle>
          <circle cx="12" cy="18" r="2.5"></circle>
          <path d="M7.2 7.2L10.5 15.8M16.8 7.2L13.5 15.8M7.5 6h9"></path>
        </svg>
      </div>
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="font-extrabold text-sm tracking-wide text-white truncate">NEBULA <span class="text-cyan-400">Code Map</span> <span class="text-[10px] font-mono-code text-violet-300">v2</span></span>
          <span id="project-badge" class="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/25">ДЕМО</span>
        </div>
        <div id="project-stats" class="text-[11px] text-slate-400 truncate">0 файлов • 0 связей</div>
      </div>
    </div>

    <!-- Живой поиск -->
    <div class="relative flex-1 max-w-sm mx-1">
      <div class="relative flex items-center">
        <svg class="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="M21 21l-4.35-4.35"></path>
        </svg>
        <input
          id="search-input"
          type="text"
          autocomplete="off"
          placeholder="Поиск файлов / функций (Ctrl+K)..."
          class="w-full pl-9 pr-8 py-1.5 text-xs sm:text-sm bg-slate-950/75 border border-white/10 focus:border-cyan-400/60 focus:outline-none rounded-xl text-slate-100 placeholder-slate-500 transition"
        />
        <button id="search-clear" class="hidden absolute right-2.5 text-slate-400 hover:text-white text-xs p-1" title="Очистить">✕</button>
      </div>
      <div id="search-results" class="hidden absolute left-0 right-0 top-full mt-1.5 glass-panel rounded-xl overflow-hidden max-h-72 overflow-y-auto z-50 border border-white/15"></div>
    </div>

    <!-- Кнопки: GitHub-сканер, Repomix, Закрепить, Настройки, Сайдбар -->
    <div class="flex items-center gap-1.5 shrink-0">
      <!-- Кнопка GitHub-сканера (Новинка v2) -->
      <button
        id="btn-open-github"
        class="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-violet-500/25 to-fuchsia-500/20 hover:from-violet-500/40 hover:to-fuchsia-500/35 text-violet-200 border border-violet-400/40 shadow-[0_0_16px_rgba(167,139,250,0.2)] transition active:scale-95"
        title="Загрузить открытый репозиторий с GitHub по ссылке для R&D анализа"
      >
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
        <span class="hidden sm:inline">GitHub</span>
      </button>

      <!-- Загрузка локального Repomix -->
      <input id="repomix-file-input" type="file" accept=".md,.xml,.txt" class="hidden" />
      <button
        id="btn-load-file"
        class="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 hover:from-cyan-500/35 hover:to-emerald-500/35 text-cyan-200 border border-cyan-400/40 transition active:scale-95"
        title="Загрузить локальный дамп Repomix (.md или .xml)"
      >
        <svg class="w-4 h-4 text-cyan-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="17 8 12 3 7 8"></polyline>
          <line x1="12" y1="3" x2="12" y2="15"></line>
        </svg>
        <span class="hidden xl:inline">Repomix</span>
      </button>

      <!-- Закрепить как Мой проект (Новинка v2) -->
      <button
        id="btn-pin-my-project"
        class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/35 transition active:scale-95"
        title="Сохранить паспорт текущей карты как «Мой проект» для сравнения с чужими репозиториями"
      >
        <span>📌</span>
        <span class="hidden lg:inline">Закрепить</span>
      </button>

      <!-- Счётчик находок Secret Scanner -->
      <button
        id="btn-security-audit"
        class="hidden items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 border border-rose-400/50 shadow-[0_0_16px_rgba(255,92,124,0.28)] transition active:scale-95"
        title="Показать все найденные ключи, токены и секреты в репозитории"
      >
        <span>🛡️</span>
        <span id="security-audit-count">0</span>
      </button>

      <!-- Единое сохранение и загрузка проекта + ключей + ссылки -->
      <button
        id="btn-save-workspace"
        class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/35 transition active:scale-95"
        title="Сохранить всё в один файл: карту, файлы, ссылку GitHub, Мой проект и ключи ИИ"
      >
        <span>💾</span>
        <span class="hidden xl:inline">Сохранить</span>
      </button>
      <button
        id="btn-load-workspace"
        class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/75 hover:bg-slate-800 text-slate-200 border border-white/15 transition active:scale-95"
        title="Загрузить сохранённый файл рабочего пространства (.json)"
      >
        <span>📂</span>
      </button>

      <!-- Настройки ИИ-Агента и GitHub Token -->
      <button
        id="btn-api-settings"
        class="p-2 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-cyan-300 transition"
        title="Настройки ИИ-Агента (Groq / Gemini / GitHub Token)"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </button>

      <!-- Сворачивание/разворачивание боковой панели (ПК + мобильные) -->
      <button
        id="btn-toggle-sidebar"
        class="p-2 rounded-xl bg-slate-900/75 hover:bg-slate-800 border border-white/10 text-cyan-300 transition active:scale-95"
        title="Свернуть / развернуть правую панель (карта на весь экран)"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"></rect>
          <line x1="15" y1="3" x2="15" y2="21"></line>
        </svg>
      </button>
    </div>
  </header>

  <!-- ==================== ОСНОВНАЯ РАБОЧАЯ ОБЛАСТЬ ==================== -->
  <div class="relative flex-1 flex overflow-hidden">

    <!-- Интерактивный канвас -->
    <main class="relative flex-1 overflow-hidden">
      <div id="canvas-viewport">
        <canvas id="graph-canvas"></canvas>
      </div>

      <!-- Верхняя полоска на канвасе: фильтры категорий + бейдж закреплённого «Моего проекта» -->
      <div class="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div id="category-filters" class="flex flex-wrap items-center gap-1.5 pointer-events-auto"></div>

        <!-- Бейдж закреплённого «Моего проекта» (двойной контекст) -->
        <div id="pinned-project-pill" class="hidden glass-panel px-2.5 py-1 rounded-xl border border-emerald-400/40 flex items-center gap-2 text-[11px] pointer-events-auto shadow-[0_0_18px_rgba(69,224,168,0.18)]">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
          <span class="text-slate-300">Мой проект:</span>
          <strong id="pinned-project-name" class="text-emerald-300 font-semibold max-w-[160px] truncate"></strong>
          <button id="btn-unpin-project" class="text-slate-400 hover:text-rose-300 transition px-1" title="Открепить Мой проект">✕</button>
        </div>
      </div>

      <!-- Нижние элементы управления канвасом -->
      <div class="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2">
        <div class="glass-panel rounded-2xl p-1 flex items-center gap-1">
          <button id="btn-zoom-out" class="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition" title="Отдалить">−</button>
          <span id="zoom-label" class="text-[11px] font-mono-code text-slate-300 w-11 text-center">100%</span>
          <button id="btn-zoom-in" class="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition" title="Приблизить">+</button>
          <div class="w-px h-5 bg-white/10 mx-0.5"></div>
          <button id="btn-fit" class="px-2.5 h-8 rounded-xl hover:bg-white/10 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition" title="Вместить всю карту">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path>
            </svg>
            <span class="hidden sm:inline">Вместить</span>
          </button>
          <button id="btn-layout-mode" class="px-2.5 h-8 rounded-xl hover:bg-white/10 text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-1.5 transition" title="Переключить геометрию карты: Орбиты / Созвездия / Слои">
            <span id="layout-mode-label">🌌 Орбиты</span>
          </button>
          <button id="btn-auto-layout" class="px-2.5 h-8 rounded-xl hover:bg-white/10 text-xs text-slate-300 hover:text-cyan-300 flex items-center gap-1.5 transition" title="Пересчитать текущую раскладку">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="6" height="6" rx="1"></rect>
              <rect x="15" y="3" width="6" height="6" rx="1"></rect>
              <rect x="15" y="15" width="6" height="6" rx="1"></rect>
              <path d="M9 6h6M18 9v6"></path>
            </svg>
            <span class="hidden sm:inline">Выровнять</span>
          </button>
        </div>

        <button
          id="btn-focus-mode"
          class="glass-panel px-3 h-10 rounded-2xl text-xs font-medium flex items-center gap-2 transition border border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(94,203,255,0.16)]"
          title="Затемнять несвязанные файлы при выборе узла"
        >
          <span id="focus-dot" class="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#5ecbff]"></span>
          <span>Фокус на связях</span>
        </button>
      </div>

      <!-- Подсказка внизу справа -->
      <div class="hidden xl:flex absolute bottom-4 right-4 z-10 glass-panel px-3 py-1.5 rounded-xl text-[11px] text-slate-400 items-center gap-2 pointer-events-none">
        <span>Перетащите <strong class="text-slate-200">nebula-context.md</strong> или нажмите <strong class="text-violet-300">GitHub</strong></span>
        <span class="text-white/20">•</span>
        <span>Клик по линии = разбор связки</span>
      </div>
    </main>

    <!-- ==================== ПРАВЫЙ САЙДБАР (ИНСПЕКТОР + R&D ИИ-АГЕНТ) ==================== -->
    <aside
      id="right-sidebar"
      class="glass-panel fixed lg:static inset-y-14 right-0 w-full sm:w-[410px] xl:w-[440px] z-30 flex flex-col border-l border-white/10 transform translate-x-full lg:translate-x-0 transition-transform duration-200 shrink-0"
    >
      <!-- Переключатель вкладок -->
      <div class="p-2.5 border-b border-white/10 flex items-center gap-1.5 shrink-0">
        <button
          id="tab-btn-inspector"
          class="flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition bg-white/10 text-white border border-white/15"
        >
          <svg class="w-3.5 h-3.5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="9"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          Инспектор
        </button>
        <button
          id="tab-btn-agent"
          class="flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
        >
          <svg class="w-3.5 h-3.5 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"></path>
            <path d="M4 20a8 8 0 0 1 16 0"></path>
            <circle cx="19" cy="5" r="2" fill="currentColor"></circle>
          </svg>
          R&D ИИ-Агент
          <span id="agent-provider-badge" class="px-1.5 py-0.2 rounded-md text-[9px] bg-violet-500/20 text-violet-300 border border-violet-400/30">GROQ</span>
        </button>
        <button id="btn-close-sidebar-mobile" class="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10">✕</button>
      </div>

      <!-- Вкладка 1: ИНСПЕКТОР -->
      <div id="panel-inspector" class="flex-1 overflow-y-auto p-4 space-y-4"></div>

      <!-- Вкладка 2: R&D ИИ-АГЕНТ -->
      <div id="panel-agent" class="hidden flex-1 flex flex-col overflow-hidden">
        <!-- Полоска текущего контекста + Быстрый переключатель агента + Интернет -->
        <div class="px-3.5 py-2.5 border-b border-white/10 bg-slate-950/45 space-y-2 shrink-0">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
              <span id="agent-context-label" class="text-[11px] text-slate-300 truncate">Контекст: вся карта проекта</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <select
                id="quick-provider-select"
                title="Быстрый выбор ИИ-агента"
                class="px-2 py-0.5 rounded-lg bg-slate-900 border border-white/15 text-[11px] text-cyan-200 focus:outline-none cursor-pointer"
              >
                <option value="auto">AUTO</option>
                <option value="groq">GROQ</option>
                <option value="gemini">GEMINI</option>
                <option value="openrouter">OPENROUTER</option>
                <option value="cerebras">CEREBRAS</option>
                <option value="mistral">MISTRAL</option>
                <option value="github">GITHUB AI</option>
                <option value="deepseek">DEEPSEEK</option>
              </select>
              <label class="flex items-center gap-1 cursor-pointer" title="Поиск в Google (работает при выбранном провайдере Gemini)">
                <input id="toggle-web-search" type="checkbox" class="accent-cyan-400 w-3.5 h-3.5 rounded cursor-pointer" />
                <span class="text-[11px] text-slate-400">Сеть</span>
              </label>
            </div>
          </div>

          <!-- R&D кнопки сравнения и анализа -->
          <div class="flex flex-wrap gap-1.5">
            <button data-quick="security" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] font-medium bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 transition">🛡️ Аудит секретов</button>
            <button data-quick="top-features" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] font-medium bg-violet-500/15 hover:bg-violet-500/30 text-violet-200 border border-violet-400/35 transition">🔥 Топ-фишки проекта</button>
            <button data-quick="adopt" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35 transition">💡 Что перенять к нам</button>
            <button data-quick="market" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] font-medium bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35 transition">📊 Анализ стека и рынка</button>
            <button data-quick="overview" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-200 border border-white/10 transition">Обзор архитектуры</button>
            <button data-quick="file" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-200 border border-white/10 transition">Объясни файл</button>
            <button data-quick="edge" class="quick-prompt-btn px-2.5 py-1 rounded-lg text-[11px] bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-200 border border-white/10 transition">Объясни связку</button>
          </div>
        </div>

        <!-- Лента сообщений -->
        <div id="agent-messages" class="flex-1 overflow-y-auto p-3.5 space-y-3"></div>

        <!-- Форма ввода (защищена от перезагрузки в Firefox) -->
        <form id="agent-form" onsubmit="return false;" class="p-3 border-t border-white/10 bg-slate-950/55 shrink-0">
          <div class="flex items-end gap-2">
            <textarea
              id="agent-input"
              rows="2"
              placeholder="Спросите про фишки репозитория, сравнение с вашим проектом или файл..."
              class="flex-1 resize-none bg-slate-900/85 border border-white/12 focus:border-cyan-400/60 focus:outline-none rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 max-h-28"
            ></textarea>
            <button
              id="agent-send-btn"
              type="button"
              class="h-10 px-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1 transition active:scale-95 shrink-0 shadow-[0_0_16px_rgba(94,203,255,0.3)] disabled:opacity-45"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
          <div class="flex items-center justify-between mt-1.5 px-1">
            <span class="text-[10px] text-slate-500">Enter — отправить • Shift+Enter — перенос</span>
            <button id="btn-clear-chat" type="button" class="text-[10px] text-slate-400 hover:text-rose-400 transition">Очистить чат</button>
          </div>
        </form>
      </div>
    </aside>
  </div>

  <!-- ==================== ОВЕРЛЕЙ DRAG & DROP ==================== -->
  <div id="drop-overlay" class="hidden-overlay fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
    <div class="border-2 border-dashed border-cyan-400/70 bg-cyan-500/10 rounded-3xl p-10 max-w-md w-full text-center shadow-[0_0_60px_rgba(94,203,255,0.25)]">
      <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
        <svg class="w-8 h-8 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="17 8 12 3 7 8"></polyline>
          <line x1="12" y1="3" x2="12" y2="15"></line>
        </svg>
      </div>
      <h2 class="text-lg font-bold text-white mb-1">Отпустите файл для построения карты</h2>
      <p class="text-xs text-slate-300">Поддерживаются дампы Repomix: <code class="text-cyan-300">nebula-context.md</code> и <code class="text-violet-300">repomix-output.xml</code></p>
    </div>
  </div>

  <!-- ==================== ОВЕРЛЕЙ ПРОГРЕССА ЗАГРУЗКИ GITHUB ==================== -->
  <div id="github-progress-overlay" class="hidden fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-panel rounded-3xl max-w-md w-full p-6 border border-violet-400/35 space-y-4 text-center shadow-[0_0_50px_rgba(167,139,250,0.22)]">
      <div class="w-12 h-12 mx-auto rounded-2xl bg-violet-500/20 border border-violet-400/40 flex items-center justify-center text-violet-300 animate-pulse">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
        </svg>
      </div>
      <div>
        <h3 id="gh-progress-title" class="text-sm font-extrabold text-white">Сканирование репозитория...</h3>
        <p id="gh-progress-sub" class="text-xs text-slate-400 mt-1 font-mono-code truncate">Подключение к GitHub API...</p>
      </div>
      <div class="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-white/10">
        <div id="gh-progress-bar" class="h-full bg-gradient-to-r from-cyan-400 via-violet-400 to-emerald-400 transition-all duration-200" style="width: 8%"></div>
      </div>
      <div id="gh-progress-count" class="text-[11px] font-mono-code text-cyan-300">0 / 0 файлов</div>
    </div>
  </div>

  <!-- ==================== МОДАЛКА: СКАНЕР GITHUB ==================== -->
  <div id="github-modal" class="hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="glass-panel rounded-2xl max-w-lg w-full p-5 border border-violet-400/30 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-extrabold text-sm text-white flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]"></span>
          GitHub-сканер открытых репозиториев
        </h3>
        <button id="btn-close-github-modal" class="text-slate-400 hover:text-white p-1">✕</button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed">
        Вставьте ссылку на любой публичный репозиторий GitHub. Сканер автоматически отфильтрует мусор (<code class="text-cyan-300">node_modules</code>, картинки, lock-файлы), скачает до <strong>90 ключевых исходников</strong> и построит интерактивную карту для R&D анализа.
      </p>

      <div class="space-y-1.5">
        <label class="block text-[11px] font-medium text-slate-400">Ссылка на репозиторий или формат owner/repo</label>
        <input
          id="github-url-input"
          type="text"
          placeholder="https://github.com/owner/repository или owner/repo"
          class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 focus:border-violet-400 focus:outline-none text-xs sm:text-sm text-white font-mono-code"
        />
      </div>

      <!-- Быстрые примеры для мгновенного теста -->
      <div class="space-y-1.5">
        <div class="text-[10.5px] text-slate-400">Быстрый тест на популярных открытых репо:</div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-gh-example="pmndrs/zustand" class="gh-example-btn px-2.5 py-1 rounded-lg text-[11px] font-mono-code bg-white/5 hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 border border-white/10 transition">pmndrs/zustand</button>
          <button type="button" data-gh-example="tradingview/lightweight-charts" class="gh-example-btn px-2.5 py-1 rounded-lg text-[11px] font-mono-code bg-white/5 hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 border border-white/10 transition">tradingview/lightweight-charts</button>
          <button type="button" data-gh-example="honojs/hono" class="gh-example-btn px-2.5 py-1 rounded-lg text-[11px] font-mono-code bg-white/5 hover:bg-violet-500/20 text-slate-300 hover:text-violet-200 border border-white/10 transition">honojs/hono</button>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
        <button id="btn-cancel-github" class="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white transition">Отмена</button>
        <button id="btn-start-github-scan" class="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-500 to-cyan-500 hover:from-violet-400 hover:to-cyan-400 text-slate-950 transition shadow-[0_0_18px_rgba(167,139,250,0.3)]">Сканировать и построить карту</button>
      </div>
    </div>
  </div>

  <!-- ==================== МОДАЛКА: НАСТРОЙКИ ИИ-АГЕНТА И GITHUB TOKEN ==================== -->
  <div id="settings-modal" class="hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="glass-panel rounded-2xl max-w-md w-full p-5 border border-white/15 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-sm text-white flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-cyan-400"></span>
          Настройки ИИ-Агента & GitHub
        </h3>
        <button id="btn-close-settings" class="text-slate-400 hover:text-white p-1">✕</button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed">
        Все ключи хранятся исключительно локально в вашем браузере (<code class="text-cyan-300">localStorage</code>) и никогда не зашиваются в код.
      </p>

      <div class="grid grid-cols-3 gap-2">
        <div class="col-span-2 space-y-1">
          <label class="block text-[11px] font-medium text-slate-400">Провайдер ИИ</label>
          <select
            id="ai-provider-select"
            class="w-full px-3 py-2 rounded-xl bg-slate-950/90 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white"
          >
            <option value="auto">AUTO (умный роутер по всем ключам)</option>
            <option value="gemini">Google Gemini (1M контекст, бесплатно)</option>
            <option value="mistral">Mistral (сильный код, бесплатно)</option>
            <option value="cerebras">Cerebras (высокий лимит, бесплатно)</option>
            <option value="groq">Groq (ультрабыстрый, бесплатно)</option>
            <option value="github">GitHub Models (GPT-4o/R1 по GH Token)</option>
            <option value="openrouter">OpenRouter (:free или платные Pro)</option>
            <option value="deepseek">DeepSeek Direct (платный, дёшево)</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="block text-[11px] font-medium text-slate-400">Тариф</label>
          <select
            id="ai-tier-select"
            class="w-full px-2.5 py-2 rounded-xl bg-slate-950/90 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white"
          >
            <option value="free">Free (0 ₽)</option>
            <option value="paid">Paid / Pro</option>
          </select>
        </div>
      </div>

      <div class="max-h-60 overflow-y-auto pr-1 space-y-2.5">
        <div id="groq-key-wrap" class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-[11px] font-medium text-slate-300">Groq API Key</label>
            <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" class="text-[10.5px] text-cyan-300 hover:underline">↗ Создать ключ Groq</a>
          </div>
          <input
            id="groq-api-key-input"
            type="password"
            placeholder="gsk_..."
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>

        <div id="gemini-key-wrap" class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-[11px] font-medium text-slate-300">Google Gemini API Key</label>
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" class="text-[10.5px] text-cyan-300 hover:underline">↗ Создать ключ Gemini</a>
          </div>
          <input
            id="custom-api-key-input"
            type="password"
            placeholder="AIza..."
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>

        <div id="openrouter-key-wrap" class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-[11px] font-medium text-slate-300">OpenRouter API Key (модели :free)</label>
            <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener noreferrer" class="text-[10.5px] text-cyan-300 hover:underline">↗ Создать ключ OpenRouter</a>
          </div>
          <input
            id="openrouter-api-key-input"
            type="password"
            placeholder="sk-or-v1-..."
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>

        <div id="cerebras-key-wrap" class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-[11px] font-medium text-slate-300">Cerebras API Key</label>
            <a href="https://cloud.cerebras.ai/" target="_blank" rel="noopener noreferrer" class="text-[10.5px] text-cyan-300 hover:underline">↗ Создать ключ Cerebras</a>
          </div>
          <input
            id="cerebras-api-key-input"
            type="password"
            placeholder="csk-..."
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>

        <div id="mistral-key-wrap" class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-[11px] font-medium text-slate-300">Mistral API Key</label>
            <a href="https://console.mistral.ai/api-keys/" target="_blank" rel="noopener noreferrer" class="text-[10.5px] text-cyan-300 hover:underline">↗ Создать ключ Mistral</a>
          </div>
          <input
            id="mistral-api-key-input"
            type="password"
            placeholder="Ключ Mistral..."
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>

        <div id="deepseek-key-wrap" class="space-y-1">
          <div class="flex items-center justify-between gap-2">
            <label class="text-[11px] font-medium text-slate-300">DeepSeek API Key (Paid, опционально)</label>
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer" class="text-[10.5px] text-cyan-300 hover:underline">↗ Ключ DeepSeek</a>
          </div>
          <input
            id="deepseek-api-key-input"
            type="password"
            placeholder="sk-..."
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>

        <div id="custom-model-wrap" class="space-y-1">
          <label class="text-[11px] font-medium text-slate-400">Своя модель для Paid / OpenRouter (опционально)</label>
          <input
            id="ai-custom-model-input"
            type="text"
            placeholder="напр. anthropic/claude-sonnet-4 или google/gemini-2.5-pro"
            class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-amber-400 focus:outline-none text-xs text-white font-mono-code"
          />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 pt-1">
        <div class="space-y-1">
          <label class="block text-[11px] font-medium text-slate-400">Лимит отдачи (max_tokens)</label>
          <select
            id="ai-max-tokens-select"
            class="w-full px-2.5 py-2 rounded-xl bg-slate-950/90 border border-white/15 focus:border-cyan-400 focus:outline-none text-xs text-white font-mono-code"
          >
            <option value="4096">4 096 токенов</option>
            <option value="8192" selected>8 192 токенов (рекомендуется)</option>
            <option value="16384">16 384 токенов (максимум)</option>
          </select>
        </div>
        <div class="space-y-1">
          <label class="block text-[11px] font-medium text-slate-400">Режим агента</label>
          <label class="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-slate-200 cursor-pointer">
            <input id="ai-smart-router-toggle" type="checkbox" checked class="accent-cyan-400 w-3.5 h-3.5 rounded cursor-pointer" />
            <span>Умный авто-фоллбэк</span>
          </label>
        </div>
      </div>

      <div class="pt-2 border-t border-white/10 space-y-1.5">
        <label class="block text-[11px] font-medium text-slate-400">GitHub Personal Access Token (опционально)</label>
        <input
          id="github-token-input"
          type="password"
          placeholder="ghp_... (снимает лимит 60 запросов/час)"
          class="w-full px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 focus:border-violet-400 focus:outline-none text-xs text-white font-mono-code"
        />
      </div>

      <div class="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5">
          <button type="button" id="btn-export-keys-file" class="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/35 transition">
            ⬇ Выгрузить ключи в файл
          </button>
          <input id="import-keys-file-input" type="file" accept=".json,application/json" class="hidden" />
          <button type="button" id="btn-import-keys-file" class="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-400/35 transition">
            ⬆ Загрузить из файла
          </button>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" id="btn-clear-api-key" class="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-rose-300 transition">Сбросить</button>
          <button type="button" id="btn-save-api-key" class="px-4 py-1.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition">Сохранить</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Всплывающие уведомления -->
  <div id="toast-container" class="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none"></div>

  <!-- ==================== СКРИПТЫ (строгий порядок!) ==================== -->
  <script src="js/00-config.js"></script>
  <script src="js/01-state.js"></script>
  <script src="js/02-utils.js"></script>
  <script src="js/03-demo-data.js"></script>
  <script src="js/04-security.js"></script>
  <script src="js/05-parser.js"></script>
  <script src="js/06-analyzer.js"></script>
  <script src="js/07-layout.js"></script>
  <script src="js/08-canvas-render.js"></script>
  <script src="js/09-camera.js"></script>
  <script src="js/10-inspector.js"></script>
  <script src="js/11-filters-search.js"></script>
  <script src="js/12-my-project.js"></script>
  <script src="js/13-github-scanner.js"></script>
  <script src="js/14-ai-providers.js"></script>
  <script src="js/15-ai-chat.js"></script>
  <script src="js/16-settings.js"></script>
  <script src="js/17-security-ui.js"></script>
  <script src="js/18-upload.js"></script>
  <script src="js/19-project-loader.js"></script>
  <script src="js/20-event-bindings.js"></script>
  <script src="js/21-bootstrap.js"></script>
</body>
</html>
</file>

<file path="app.py">
import os
import re
import stat
import shutil
import tempfile
import subprocess
from concurrent.futures import ThreadPoolExecutor
import eel

# Папки, которые всегда пропускаем
IGNORED_DIRS = {
    'node_modules', 'dist', 'build', '.git', '.vscode', '.next', '.nuxt',
    'coverage', 'vendor', 'target', '__pycache__', '.venv', 'venv',
    'assets', 'images', 'img', 'fonts', 'icons', '__tests__', 'e2e',
    'cypress', 'fixtures', '.idea', '.cache'
}

IGNORED_FILES = {
    'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb',
    'cargo.lock', 'poetry.lock', 'composer.lock', '.ds_store', 'license'
}

ALLOWED_EXTS = {
    '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.rs', '.go',
    '.php', '.rb', '.java', '.kt', '.cs', '.dart', '.html', '.css', '.scss',
    '.vue', '.svelte', '.json', '.toml', '.yml', '.yaml', '.ini', '.conf',
    '.cfg', '.properties', '.sh', '.bash', '.ps1', '.bat', '.md', '.sql',
    '.txt', '.xml', '.env'
}

MAX_FILE_SIZE = 200 * 1024  # 200 КБ на файл


def _force_remove_readonly(func, path, exc_info):
    """Помогает удалить read-only файлы из .git на Windows."""
    try:
        os.chmod(path, stat.S_IWRITE)
        func(path)
    except Exception:
        pass


def parse_github_url(raw: str):
    cleaned = raw.strip().rstrip('/').removesuffix('.git')
    m = re.search(r'github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)', cleaned, re.I)
    if m:
        return m.group(1), m.group(2)
    m2 = re.match(r'^([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)$', cleaned)
    if m2:
        return m2.group(1), m2.group(2)
    return None


def is_valid_file(rel_path: str, full_path: str) -> bool:
    name = os.path.basename(rel_path).lower()

    # Всегда включаем конфиги и .env
    if (
        name == '.env' or name.startswith('.env.') or
        name in {'.npmrc', '.pypirc', '.netrc'} or
        name.endswith(('.pem', '.key'))
    ):
        return True

    if name in IGNORED_FILES:
        return False
    if re.search(r'\.(test|spec|d)\.(ts|tsx|js|jsx)$', name):
        return False
    if re.search(r'\.min\.(js|css)$', name):
        return False

    _, ext = os.path.splitext(name)
    if ext not in ALLOWED_EXTS:
        return False

    try:
        if os.path.getsize(full_path) > MAX_FILE_SIZE:
            return False
    except OSError:
        return False

    return True


def _read_single_file(args):
    rel_path, full_path = args
    try:
        with open(full_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        # Отсекаем бинарные файлы с нулевыми байтами
        if '\x00' in content[:1024]:
            return None
        return {'path': rel_path, 'code': content}
    except Exception:
        return None


def collect_files_multithreaded(root_dir: str):
    tasks = []
    for current_root, dirs, files in os.walk(root_dir):
        # Фильтруем игнорируемые папки на месте
        dirs[:] = [d for d in dirs if d.lower() not in IGNORED_DIRS]
        for fname in files:
            full_path = os.path.join(current_root, fname)
            rel_path = os.path.relpath(full_path, root_dir).replace('\\', '/')
            if is_valid_file(rel_path, full_path):
                tasks.append((rel_path, full_path))

    workers = min(32, (os.cpu_count() or 4) * 4)
    results = []
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for item in pool.map(_read_single_file, tasks):
            if item is not None:
                results.append(item)
    return results


@eel.expose
def scan_github_repo_pc(raw_url: str):
    parsed = parse_github_url(raw_url)
    if not parsed:
        return {'ok': False, 'error': 'Неверный формат ссылки. Используйте https://github.com/user/repo или user/repo'}

    owner, repo = parsed
    clone_url = f'https://github.com/{owner}/{repo}.git'
    temp_dir = tempfile.mkdtemp(prefix='nebula_repo_')

    try:
        proc = subprocess.run(
            ['git', 'clone', '--depth', '1', clone_url, temp_dir],
            capture_output=True,
            text=True,
            timeout=180
        )
        if proc.returncode != 0:
            err_msg = (proc.stderr or proc.stdout or 'Ошибка git clone').strip().splitlines()[-1]
            return {'ok': False, 'error': f'Git error: {err_msg}'}

        files = collect_files_multithreaded(temp_dir)
        if not files:
            return {'ok': False, 'error': 'В репозитории не найдено подходящих текстовых файлов'}

        return {
            'ok': True,
            'name': f'{owner}/{repo}',
            'files': files,
            'meta': {
                'owner': owner,
                'repo': repo,
                'branch': 'HEAD',
                'stars': 0,
                'description': 'Загружено напрямую через локальный Git (без лимитов)',
                'url': f'https://github.com/{owner}/{repo}'
            }
        }
    except FileNotFoundError:
        return {'ok': False, 'error': 'Git не найден на ПК. Установите Git for Windows.'}
    except subprocess.TimeoutExpired:
        return {'ok': False, 'error': 'Превышено время клонирования (180 сек).'}
    except Exception as e:
        return {'ok': False, 'error': str(e)}
    finally:
        shutil.rmtree(temp_dir, onerror=_force_remove_readonly)


if __name__ == '__main__':
    eel.init('web')
    eel.start('index.html', size=(1480, 920), port=0)
</file>

</files>
