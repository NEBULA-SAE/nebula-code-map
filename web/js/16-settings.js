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
  reader.onload = async (ev) => {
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
        await loadProjectFiles(ws.files, ws.projectName || 'Загруженный проект', ws.sourceType || 'repomix');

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