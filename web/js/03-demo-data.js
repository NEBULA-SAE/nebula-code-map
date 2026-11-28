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