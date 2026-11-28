/* =========================================================================
   22-ai-exporter.js
   Генерация AI-Ready Markdown файла с описанием и кодом проекта
   (Версия со строгой фильтрацией мусора и авто-сплитом)
   ========================================================================= */

window.exportForAI = async function() {
  if (!state.nodes || state.nodes.length === 0) {
    showToast('Сначала загрузите проект', 'warn');
    return;
  }

  const btn = document.getElementById('btn-export-ai');
  const oldText = btn.innerHTML;
  btn.innerHTML = '⏳ Генерирую...';
  btn.disabled = true;

  try {
    showToast('ИИ анализирует архитектуру проекта...', 'info');

    // 1. Просим ИИ написать описание (используем пайплайн, который уже есть)
    let aiDescription = '';
    try {
      const prompt = `Ты — системный архитектор. Изучи структуру и код этого проекта. 
Напиши краткое, но емкое описание (Overview) для другого ИИ-ассистента, который будет помогать с этим кодом.
Опиши:
1. Назначение проекта.
2. Стек технологий и ключевые библиотеки.
3. Архитектурные паттерны (как связаны файлы, где логика, где UI).
4. На что обратить внимание при доработке (сложные места).
Пиши в формате Markdown, без лишних приветствий.`;

      const res = await runSmartAgentPipeline(prompt);
      aiDescription = res.text;
    } catch (err) {
      aiDescription = `> ⚠️ ИИ не смог сгенерировать описание (${err.message}). Ниже представлена авто-структура проекта.`;
    }

    // 2. ФИЛЬТРАЦИЯ МУСОРА (исключаем то, что ИИ не нужно)
    const IGNORE_PATHS = [
      'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb',
      '.gradle', 'dist/', 'build/', '.git/', 'node_modules/',
      'gen/schemas', 'b4-exports.txt', 'PROJECT_MAP.md', 'deps.json',
      '.test.', '.spec.', '.min.js', '.min.css'
    ];

    let files = state.nodes.filter(n => {
      const p = n.path.toLowerCase();
      return !IGNORE_PATHS.some(ignored => p.includes(ignored));
    });

    // 3. СОРТИРОВКА ПО ВАЖНОСТИ (сначала самое главное)
    const score = (n) => {
      let s = 0;
      if (n.path === 'package.json' || n.path === 'README.md' || n.path === 'AI_CONTEXT.md') s += 1000;
      if (n.path === 'index.html') s += 400;
      if (n.path.includes('config')) s += 350;
      if (n.path.startsWith('src/main')) s += 300;
      if (n.path.startsWith('src/')) s += 200;
      if (n.path.startsWith('src/ui/') || n.path.startsWith('src/sources/')) s += 150;
      if (n.path.startsWith('public/styles/')) s += 50;
      s += (n.inEdges.length + n.outEdges.length) * 5;
      return s;
    };
    files.sort((a, b) => score(b) - score(a));

    // 4. ФОРМИРУЕМ ДЕРЕВО
    let treeText = '';
    files.forEach(n => {
      const icons = { entry: '⚡', ui: '❖', core: '⚙', api: '🔐', style: '✦', config: '📦' };
      const icon = icons[n.category] || '·';
      treeText += `- ${icon} \`${n.path}\` (${n.lines} стр., ${n.inEdges.length + n.outEdges.length} связей)\n`;
    });

    // 5. ФОРМИРУЕМ КОД С ОГРАНИЧЕНИЕМ ДЛИНЫ (Truncation)
    let codeText = '';
    const MAX_LINES_PER_FILE = 250; // Обрезаем длинные файлы (ИИ поймет суть)
    let totalLinesInContext = 0;
    const MAX_TOTAL_LINES = 6000; // Если больше — начинаем новый файл

    let partNumber = 1;
    let md = '';
    const fileParts = [];

    const startNewPart = () => {
      if (md) {
        fileParts.push(md);
      }
      md = `# AI Context: ${state.projectName} (Часть ${partNumber})\n\n`;
      if (partNumber === 1) {
        md += `## 📋 Описание от ИИ-Агента\n\n${aiDescription}\n\n`;
        md += `## 🗂 Структура проекта\n\n${treeText}\n\n`;
      }
      md += `## 📦 Исходный код (по файлам)\n\n`;
      totalLinesInContext = 0;
    };

    startNewPart(); // Инициализируем первый файл

    for (const n of files) {
      if (!n.code) continue;
      
      const lines = n.code.split('\n');
      const isTruncated = lines.length > MAX_LINES_PER_FILE;
      const codeToAppend = isTruncated 
        ? lines.slice(0, MAX_LINES_PER_FILE).join('\n') + `\n\n// ... [ВНИМАНИЕ: Файл обрезан для экономии токенов. Всего строк: ${lines.length}] ...`
        : n.code;

      const ext = n.path.split('.').pop() || 'text';
      const block = `### Файл: \`${n.path}\` ${isTruncated ? '(обрезан)' : ''}\n\n\`\`\`${ext}\n${codeToAppend}\n\`\`\`\n\n`;
      
      // Проверяем, не превысили ли лимит строк в текущей части
      const blockLines = codeToAppend.split('\n').length;
      if (totalLinesInContext + blockLines > MAX_TOTAL_LINES && totalLinesInContext > 0) {
        partNumber++;
        startNewPart();
      }

      md += block;
      totalLinesInContext += blockLines;
    }
    
    if (md) fileParts.push(md);

    // 6. СКАЧИВАЕМ ВСЕ ЧАСТИ
    const safeName = (state.projectName || 'project').replace(/[^a-zA-Z0-9а-яА-Я._-]+/g, '_').slice(0, 40);
    
    fileParts.forEach((content, idx) => {
      setTimeout(() => {
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AI-Context-${safeName}-part${idx + 1}.md`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }, idx * 300); // Небольшая задержка, чтобы браузер не блокировал множественные скачивания
    });

    showToast(`Сгенерировано файлов: ${fileParts.length} (всего строк кода: ${files.reduce((s,n)=>s+n.code.split('\n').length,0)})`, 'success');
  } catch (err) {
    showToast(`Ошибка экспорта: ${err.message}`, 'error');
  } finally {
    btn.innerHTML = oldText;
    btn.disabled = false;
  }
};