/* =========================================================================
   21-bootstrap.js
   Точка входа: инициализация при DOMContentLoaded
   ========================================================================= */

window.addEventListener('DOMContentLoaded', () => {
  resizeGraphCanvas();
  loadPinnedProjectFromStorage();
  updateProviderBadgeUI();
  loadProjectFiles(getDemoFiles(), 'NEBULA Oracle Terminal (Демо)', 'demo');
});