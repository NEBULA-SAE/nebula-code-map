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

    // 1. ES Modules + Re-exports (export ... from '...') + Dynamic import('...')
    const importRx = /(?:import|export)\s+(?:type\s+)?(?:([\s\S]*?)\s+from\s+)?['"]([^'"]+)['"]/g;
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
        const isReExport = m[0].trimStart().startsWith('export');
        addEdge(path, target, syms.length ? syms : [isReExport ? 're-export' : 'модуль'], isReExport ? 'ES Re-Export' : 'ES Import', m[0]);
      }
    }

    const dynImportRx = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
    while ((m = dynImportRx.exec(code)) !== null) {
      const target = resolveImportPath(path, m[1], allPathsSet);
      if (target) addEdge(path, target, ['lazy'], 'Dynamic Import', m[0]);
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

    // 4. Python (from X import Y + import X.Y)
    if (path.endsWith('.py')) {
      const pyRx = /^\s*from\s+([.\w]+)\s+import\s+([^\n#]+)/gm;
      while ((m = pyRx.exec(code)) !== null) {
        const modPath = m[1].replace(/^\.+/, './').replace(/\./g, '/');
        const target = resolveImportPath(path, modPath, allPathsSet);
        if (target) addEdge(path, target, m[2].split(',').map(s => s.trim()).slice(0, 5), 'Python Import', m[0]);
      }
      const pyDirectRx = /^\s*import\s+([\w.]+)/gm;
      while ((m = pyDirectRx.exec(code)) !== null) {
        const target = resolveImportPath(path, m[1].replace(/\./g, '/'), allPathsSet);
        if (target) addEdge(path, target, [m[1]], 'Python Import', m[0]);
      }
    }

    // 4.5. CSS @import
    if (path.endsWith('.css') || path.endsWith('.scss')) {
      const cssImpRx = /@import\s+(?:url\()?['"]([^'"]+)['"]\)?/g;
      while ((m = cssImpRx.exec(code)) !== null) {
        const target = resolveImportPath(path, m[1], allPathsSet);
        if (target) addEdge(path, target, ['@import'], 'CSS Import', m[0]);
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

  // Детектор циклических зависимостей (A -> B -> ... -> A)
  const circularDeps = [];
  const visited = new Set();
  const inStack = new Set();
  const pathStack = [];

  function dfsCycle(id) {
    if (circularDeps.length >= 25) return;
    visited.add(id);
    inStack.add(id);
    pathStack.push(id);
    const n = nodeMap.get(id);
    if (n) {
      for (const e of n.outEdges) {
        if (!visited.has(e.target)) {
          dfsCycle(e.target);
        } else if (inStack.has(e.target)) {
          const startIdx = pathStack.indexOf(e.target);
          if (startIdx !== -1) {
            circularDeps.push([...pathStack.slice(startIdx), e.target]);
          }
        }
      }
    }
    pathStack.pop();
    inStack.delete(id);
  }
  for (const n of nodes) {
    if (!visited.has(n.id)) dfsCycle(n.id);
  }

  // Контекстные связи для узлов без прямых рёбер (чтобы граф оставался связным)
  const byDir = new Map();
  for (const n of nodes) {
    const dirKey = n.dir || 'корень';
    if (!byDir.has(dirKey)) byDir.set(dirKey, []);
    byDir.get(dirKey).push(n);
  }

  for (const n of nodes) {
    if (n.inEdges.length > 0 || n.outEdges.length > 0) continue;

    const peers = (byDir.get(n.dir || 'корень') || []).filter(p => p.id !== n.id);
    const anchor =
      peers[0] ||
      nodes.find(other => other.id !== n.id && other.category === 'entry') ||
      nodes.find(other => other.id !== n.id);

    if (anchor) {
      const ctxEdge = {
        id: `ctx_${n.id}->${anchor.id}`,
        source: n.id,
        target: anchor.id,
        kind: 'context',
        symbols: ['context'],
        reason: 'Context Link',
        linePreview: `${n.name} ↔ ${anchor.name}`,
        groupEl: null
      };
      edges.push(ctxEdge);
      n.outEdges.push(ctxEdge);
      anchor.inEdges.push(ctxEdge);
    }
  }

  const securityFindings = nodes.flatMap(n => n.secrets || []);
  return { nodes, edges, nodeMap, securityFindings, circularDeps };
}