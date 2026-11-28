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

/* --- Открытие локальной папки (через app.py на ПК или webkitdirectory в браузере) --- */
const folderInputEl = document.getElementById('folder-file-input');
document.getElementById('btn-open-folder')?.addEventListener('click', async () => {
  if (window.eel && typeof window.eel.open_local_folder_pc === 'function') {
    setGithubProgress(true, 'Локальная папка', 'Выберите папку и ожидайте многопоточное чтение...', 45, 100);
    try {
      const res = await window.eel.open_local_folder_pc()();
      setGithubProgress(false);
      if (res?.cancelled) return;
      if (!res || !res.ok) throw new Error(res?.error || 'Не удалось прочитать папку');
      loadProjectFiles(res.files, res.name, 'repomix');
      showToast(`Папка «${res.name}»: загружено ${res.files.length} файлов!`, 'success');
    } catch (err) {
      setGithubProgress(false);
      showToast(`Ошибка чтения папки: ${err.message}`, 'error');
    }
    return;
  }
  folderInputEl?.click();
});

folderInputEl?.addEventListener('change', async (e) => {
  const fileList = Array.from(e.target.files || []);
  folderInputEl.value = '';
  if (fileList.length === 0) return;

  const filtered = fileList.filter(f => {
    const rel = f.webkitRelativePath || f.name;
    return f.size < 250000 && !isIgnoredRepoPath(rel);
  });
  if (filtered.length === 0) {
    showToast('В папке не найдено подходящих исходных файлов', 'warn');
    return;
  }

  const rootName = (filtered[0].webkitRelativePath || '').split('/')[0] || 'Локальный проект';
  const rawFiles = [];
  for (const f of filtered.slice(0, 1200)) {
    try {
      const code = await f.text();
      const rel = (f.webkitRelativePath || f.name).replace(/^[^/]+\//, '');
      rawFiles.push({ path: rel, code });
    } catch (_) {}
  }
  loadProjectFiles(rawFiles, rootName, 'repomix');
  showToast(`Папка «${rootName}»: загружено ${rawFiles.length} файлов!`, 'success');
});

/* --- Единый обработчик кнопки «Папка»: в приложении открывает только нативный диалог --- */
const _openFolderBtn = document.getElementById('btn-open-folder');
if (_openFolderBtn) {
  _openFolderBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (typeof window.eel?.open_local_folder_pc === 'function') {
      try {
        const res = await window.eel.open_local_folder_pc()();
        if (res?.ok && typeof handlePcFolderResult === 'function') {
          handlePcFolderResult(res);
        }
        return;
      } catch (err) {
        console.warn('[upload] PC folder picker fallback:', err);
      }
    }
    document.getElementById('folder-file-input')?.click();
  }, true);
}

document.getElementById('folder-file-input').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;

  showToast(`Читаю папку: ${files.length} файлов...`, 'info');
  
  const parsedFiles = [];
  const allowedExts = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py', '.rs', '.go', '.php', '.rb', '.java', '.kt', '.cs', '.dart', '.html', '.css', '.scss', '.vue', '.svelte', '.json', '.toml', '.yml', '.yaml', '.ini', '.conf', '.cfg', '.properties', '.sh', '.bash', '.ps1', '.bat', '.md', '.sql', '.txt', '.xml', '.env'];

  for (const file of files) {
    const name = file.name.toLowerCase();
    // Отсеиваем мусор и бинарники
    if (file.size > 300 * 1024) continue; // Больше 300кб пропускаем
    if (!allowedExts.some(ext => name.endsWith(ext))) continue;
    if (name === '.ds_store' || name === 'package-lock.json' || name === 'yarn.lock') continue;

    // Получаем относительный путь (убираем корневую папку)
    const path = file.webkitRelativePath.split('/').slice(1).join('/');

    try {
      const text = await file.text();
      // Простейшая проверка на бинарность (наличие нулевых байтов)
      if (text.includes('\x00')) continue;
      
      parsedFiles.push({ path, code: text });
    } catch (err) {
      console.warn('Не удалось прочитать файл', file.name, err);
    }
  }

  if (parsedFiles.length === 0) {
    showToast('В папке не найдено подходящих текстовых файлов', 'error');
    return;
  }

  const folderName = files[0].webkitRelativePath.split('/')[0];
  loadProjectFiles(parsedFiles, folderName, 'repomix');
  showToast(`Загружено ${parsedFiles.length} файлов из папки!`, 'success');
  e.target.value = ''; // сбрасываем инпут
});