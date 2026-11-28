/* =========================================================================
   02-utils.js
   Утилиты: тосты, экранирование, копирование, нормализация путей
   ========================================================================= */

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    info: 'border-cyan-400/40 text-cyan-100 bg-slate-900/95',
    success: 'border-emerald-400/40 text-emerald-100 bg-slate-900/95',
    warn: 'border-amber-400/40 text-amber-100 bg-slate-900/95',
    error: 'border-rose-400/40 text-rose-100 bg-slate-900/95'
  };
  const toast = document.createElement('div');
  toast.className = `px-4 py-2 rounded-xl border text-xs font-medium shadow-2xl backdrop-blur-md transition-all duration-300 opacity-0 -translate-y-2 ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.remove('opacity-0', '-translate-y-2'));
  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3400);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyTextToClipboard(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('Скопировано в буфер обмена', 'success');
  } catch (e) {
    showToast('Не удалось скопировать текст', 'error');
  }
}

function normalizePath(p) {
  return String(p || '').trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}