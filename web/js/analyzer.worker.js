/* =========================================================================
   analyzer.worker.js
   Фоновый поток: парсинг импортов, поиск секретов и детектор циклов
   ========================================================================= */

importScripts('02-utils.js', '04-security.js', '06-analyzer.js');

self.onmessage = function (e) {
  try {
    const rawFiles = e.data?.rawFiles || [];
    const analyzed = analyzeProject(rawFiles);

    // Сбрасываем перекрёстные ссылки перед postMessage для быстрой передачи
    for (const n of analyzed.nodes) {
      n.inEdges = [];
      n.outEdges = [];
    }

    self.postMessage({
      ok: true,
      nodes: analyzed.nodes,
      edges: analyzed.edges,
      securityFindings: analyzed.securityFindings || [],
      circularDeps: analyzed.circularDeps || []
    });
  } catch (err) {
    self.postMessage({ ok: false, error: err?.message || String(err) });
  }
};