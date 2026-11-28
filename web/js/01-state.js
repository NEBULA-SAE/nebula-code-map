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
  circularDeps: [],
  totalScannedFiles: 0,
  chatHistory: [],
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