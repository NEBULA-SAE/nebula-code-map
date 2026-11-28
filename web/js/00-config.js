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