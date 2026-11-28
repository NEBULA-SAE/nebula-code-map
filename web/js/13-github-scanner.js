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
  setGithubProgress(true, `Сканирование ${owner}/${repo}`, 'Подключение...', 0, 0);

  // Режим ПК (app.py / Eel): клонируем локально через Git без лимитов API
  if (window.eel && typeof window.eel.scan_github_repo_pc === 'function') {
    try {
      setGithubProgress(true, `ПК Git: ${owner}/${repo}`, 'Клонирование и многопоточное чтение с диска...', 50, 100);
      const res = await window.eel.scan_github_repo_pc(rawInput)();
      setGithubProgress(false);
      if (!res || !res.ok) throw new Error(res?.error || 'Ошибка локального Python-сканера');
      state.repoMeta = { ...res.meta, allBlobs: [], scannedPaths: new Set() };
      loadProjectFiles(res.files, res.name, 'github');
      showToast(`ПК-скан ${res.name}: ${res.files.length} файлов просканировано!`, 'success');
    } catch (err) {
      setGithubProgress(false);
      showToast(`Ошибка ПК-сканера: ${err.message}`, 'error');
    }
    return;
  }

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