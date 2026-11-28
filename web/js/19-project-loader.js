/* =========================================================================
   19-project-loader.js
   Центральная сборка карты: Web Worker анализ, отбор топ-600 узлов, рендер
   ========================================================================= */

const MAX_GRAPH_NODES = 600;
let analyzerWorker = null;

function analyzeProjectAsync(rawFiles) {
  // На file:// воркеры блокируются браузером — в этом случае идём синхронно
  if (typeof Worker === 'undefined' || window.location.protocol === 'file:' || rawFiles.length < 40) {
    return Promise.resolve(analyzeProject(rawFiles));
  }

  return new Promise((resolve) => {
    try {
      if (!analyzerWorker) analyzerWorker = new Worker('js/analyzer.worker.js');

      analyzerWorker.onmessage = (e) => {
        const res = e.data;
        if (!res || !res.ok) {
          resolve(analyzeProject(rawFiles));
          return;
        }
        // Мгновенно восстанавливаем Map и ссылки рёбер в основном потоке
        const nodeMap = new Map(res.nodes.map(n => [n.id, n]));
        for (const edge of res.edges) {
          const src = nodeMap.get(edge.source);
          const tgt = nodeMap.get(edge.target);
          if (src) src.outEdges.push(edge);
          if (tgt) tgt.inEdges.push(edge);
        }
        resolve({
          nodes: res.nodes,
          edges: res.edges,
          nodeMap,
          securityFindings: res.securityFindings || [],
          circularDeps: res.circularDeps || []
        });
      };

      analyzerWorker.onerror = () => {
        analyzerWorker = null;
        resolve(analyzeProject(rawFiles));
      };

      analyzerWorker.postMessage({ rawFiles });
    } catch (_) {
      resolve(analyzeProject(rawFiles));
    }
  });
}

async function loadProjectFiles(rawFiles, name, sourceType = 'demo') {
  if (rawFiles.length >= 150) {
    showToast(`Анализирую ${rawFiles.length} файлов в фоновом потоке...`, 'info');
  }

  const analyzed = await analyzeProjectAsync(rawFiles);
  state.projectName = name;
  state.sourceType = sourceType;
  if (sourceType !== 'github') state.repoMeta = null;

  state.totalScannedFiles = analyzed.nodes.length;
  state.securityFindings = analyzed.securityFindings || [];
  state.circularDeps = analyzed.circularDeps || [];
  state.chatHistory = [];

  let graphNodes = analyzed.nodes;
  let graphEdges = analyzed.edges;

  if (graphNodes.length > MAX_GRAPH_NODES) {
    const ranked = [...graphNodes].sort((a, b) => {
      const sA = (a.inEdges.length + a.outEdges.length) * 12 + (a.secrets?.length || 0) * 30 + (a.category === 'entry' ? 20 : 0);
      const sB = (b.inEdges.length + b.outEdges.length) * 12 + (b.secrets?.length || 0) * 30 + (b.category === 'entry' ? 20 : 0);
      return sB - sA;
    });
    const keptIds = new Set(ranked.slice(0, MAX_GRAPH_NODES).map(n => n.id));
    graphNodes = graphNodes.filter(n => keptIds.has(n.id));
    graphEdges = graphEdges.filter(e => keptIds.has(e.source) && keptIds.has(e.target));
    for (const n of graphNodes) {
      n.inEdges = n.inEdges.filter(e => keptIds.has(e.source));
      n.outEdges = n.outEdges.filter(e => keptIds.has(e.target));
    }
    state.nodeMap = new Map(graphNodes.map(n => [n.id, n]));
    showToast(`Просканировано ${analyzed.nodes.length} файлов — на карту выведено топ-${MAX_GRAPH_NODES} узлов`, 'info');
  } else {
    state.nodeMap = analyzed.nodeMap;
  }

  state.nodes = graphNodes;
  state.edges = graphEdges;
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