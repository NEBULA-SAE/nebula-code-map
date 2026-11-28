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

async function fetchOpenAIStream(url, headers, payload, engineName, onChunk) {
  const wantStream = typeof onChunk === 'function';
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...payload, stream: wantStream })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(`[${engineName}] ${errData?.error?.message || `HTTP ${response.status}`}`);
  }

  if (!wantStream || !response.body) {
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error(`Пустой ответ от ${engineName}`);
    return { text, sources: [], usedEngine: engineName };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') continue;
      try {
        const json = JSON.parse(dataStr);
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) {
          fullText += delta;
          onChunk(fullText);
        }
      } catch (_) {}
    }
  }

  if (!fullText) throw new Error(`Пустой поток от ${engineName}`);
  return { text: fullText, sources: [], usedEngine: engineName };
}

async function callGroqAPI(userText, contextStr, onChunk) {
  const apiKey = (localStorage.getItem(STORAGE.GROQ_KEY) || '').trim();
  if (!apiKey) throw new Error('Не указан ключ Groq API');
  const model = await pickAvailableGroqModel(apiKey);
  const maxTokens = Math.min(16384, getMaxTokensSetting());
  try {
    return await fetchOpenAIStream(
      'https://api.groq.com/openai/v1/chat/completions',
      { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      {
        model,
        temperature: 0.3,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: RD_SYSTEM_PROMPT },
          { role: 'user', content: `${contextStr.slice(0, 42000)}\n\n=== ЗАПРОС ПОЛЬЗОВАТЕЛЯ ===\n${userText}` }
        ]
      },
      `Groq (${model})`,
      onChunk
    );
  } catch (err) {
    cachedGroqModel = '';
    throw err;
  }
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

async function runSmartAgentPipeline(userText, onChunk = null) {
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
    mistral: () => callMistralAPI(userText, contextStr, onChunk),
    cerebras: () => callCerebrasAPI(userText, contextStr, onChunk),
    groq: () => callGroqAPI(userText, contextStr, onChunk),
    github: () => callGitHubModelsAPI(userText, contextStr, onChunk),
    openrouter: () => callOpenRouterFreeAPI(userText, contextStr, onChunk),
    deepseek: () => callDeepSeekAPI(userText, contextStr, onChunk)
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