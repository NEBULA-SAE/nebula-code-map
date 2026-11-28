/* =========================================================================
   11-filters-search.js
   Фильтры категорий + живой поиск по путям и экспортам + горячие клавиши
   ========================================================================= */

function renderCategoryFilters() {
  const counts = {};
  Object.keys(CATEGORIES).forEach(k => counts[k] = 0);
  state.nodes.forEach(n => { counts[n.category] = (counts[n.category] || 0) + 1; });

  categoryFiltersEl.innerHTML = Object.entries(CATEGORIES)
    .filter(([key]) => counts[key] > 0)
    .map(([key, cat]) => {
      const active = state.activeCategories.has(key);
      return `
        <button
          data-cat="${key}"
          class="cat-chip glass-panel px-2.5 py-1 rounded-xl text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${active ? 'text-white' : 'text-slate-500 opacity-55'}"
          style="border-color: ${active ? cat.color + '66' : 'rgba(255,255,255,0.08)'}"
        >
          <span class="w-2 h-2 rounded-full" style="background:${cat.color}"></span>
          <span>${cat.label.split(' ')[0]}</span>
          <span class="text-[10px] font-mono-code opacity-75">${counts[key]}</span>
        </button>
      `;
    }).join('');

  categoryFiltersEl.querySelectorAll('.cat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      if (state.activeCategories.has(cat)) {
        if (state.activeCategories.size > 1) state.activeCategories.delete(cat);
      } else {
        state.activeCategories.add(cat);
      }
      renderCategoryFilters();
      renderGraph();
    });
  });
}

function handleSearch() {
  const q = searchInputEl.value.trim().toLowerCase();
  searchClearEl.classList.toggle('hidden', !q);
  if (!q) { searchResultsEl.classList.add('hidden'); return; }

  const matches = [];
  for (const node of state.nodes) {
    const pathMatch = node.path.toLowerCase().includes(q);
    const fnMatches = node.exports.filter(fn => fn.toLowerCase().includes(q));
    let codeHit = null;
    if (!pathMatch && fnMatches.length === 0 && q.length >= 3 && node.code) {
      const idx = node.code.toLowerCase().indexOf(q);
      if (idx !== -1) {
        const lineNum = node.code.slice(0, idx).split('\n').length;
        const snippet = (node.code.split('\n')[lineNum - 1] || '').trim().slice(0, 68);
        codeHit = { lineNum, snippet };
      }
    }
    if (pathMatch || fnMatches.length > 0 || codeHit) {
      matches.push({ node, fnMatches, codeHit, priority: pathMatch ? 3 : fnMatches.length ? 2 : 1 });
    }
  }
  matches.sort((a, b) => b.priority - a.priority);

  if (matches.length === 0) {
    searchResultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400 text-center">Ничего не найдено по «${escapeHtml(q)}»</div>`;
  } else {
    searchResultsEl.innerHTML = matches.slice(0, 16).map(({ node, fnMatches, codeHit }) => {
      const cat = CATEGORIES[node.category] || CATEGORIES.core;
      const lineAttr = codeHit ? ` data-line="${codeHit.lineNum}"` : '';
      return `
        <button data-jump="${escapeHtml(node.id)}"${lineAttr} class="w-full px-3 py-2 text-left hover:bg-white/10 transition flex items-center justify-between gap-2 border-b border-white/5 last:border-0">
          <div class="min-w-0">
            <div class="text-xs font-semibold text-white truncate">${escapeHtml(node.name)}</div>
            <div class="text-[10px] font-mono-code text-slate-400 truncate">${escapeHtml(node.path)}</div>
            ${fnMatches.length > 0 ? `<div class="text-[10px] font-mono-code text-emerald-300 truncate mt-0.5">ƒ ${escapeHtml(fnMatches.join(', '))}</div>` : ''}
            ${codeHit ? `<div class="text-[10px] font-mono-code text-amber-300 truncate mt-0.5">стр. ${codeHit.lineNum}: ${escapeHtml(codeHit.snippet)}</div>` : ''}
          </div>
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${cat.color}"></span>
        </button>
      `;
    }).join('');
    searchResultsEl.querySelectorAll('button[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ln = btn.dataset.line ? Number(btn.dataset.line) : null;
        window.jumpToNode(btn.dataset.jump, ln);
        searchResultsEl.classList.add('hidden');
      });
    });
  }
  searchResultsEl.classList.remove('hidden');
}

searchInputEl.addEventListener('input', handleSearch);
searchInputEl.addEventListener('focus', () => { if (searchInputEl.value.trim()) handleSearch(); });
searchClearEl.addEventListener('click', () => { searchInputEl.value = ''; handleSearch(); searchInputEl.focus(); });
document.addEventListener('click', (e) => {
  if (!searchInputEl.contains(e.target) && !searchResultsEl.contains(e.target)) searchResultsEl.classList.add('hidden');
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInputEl.focus();
    searchInputEl.select();
    return;
  }
  if (e.key === 'Escape') {
    document.getElementById('github-modal')?.classList.add('hidden');
    document.getElementById('nebula-info-modal')?.classList.add('hidden');
    stopOracleBillboardSlider();
    settingsModal?.classList.add('hidden');
    searchResultsEl?.classList.add('hidden');
    clearSelection();
  }
});

/* --- Информационная страница NEBULA Oracle Terminal & кнопки окна --- */
const nebulaInfoModal = document.getElementById('nebula-info-modal');

let _oracleSlideTimer = null;
let _oracleSlideIndex = 0;

function setOracleBillboardSlide(nextIdx) {
  _oracleSlideIndex = nextIdx;
  document.querySelectorAll('.nebula-billboard-slider').forEach((slider) => {
    const slides = slider.querySelectorAll('.nebula-slide-img');
    const dots = slider.querySelectorAll('.nebula-slider-dot');
    slides.forEach((img, idx) => img.classList.toggle('is-active', idx === nextIdx));
    dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === nextIdx));
  });
}

function startOracleBillboardSlider() {
  stopOracleBillboardSlider();
  setOracleBillboardSlide(0);
  _oracleSlideTimer = setInterval(() => {
    setOracleBillboardSlide((_oracleSlideIndex + 1) % 2);
  }, 4500);
}

function stopOracleBillboardSlider() {
  if (_oracleSlideTimer) {
    clearInterval(_oracleSlideTimer);
    _oracleSlideTimer = null;
  }
}

document.addEventListener('click', (e) => {
  const dot = e.target.closest('.nebula-slider-dot');
  if (!dot) return;
  const idx = Number(dot.dataset.slideTo || 0);
  setOracleBillboardSlide(idx);
  startOracleBillboardSlider();
});

function openNebulaInfoModal() {
  if (typeof renderNebulaProjectInfoInInspector === 'function') {
    renderNebulaProjectInfoInInspector();
  }
  nebulaInfoModal?.classList.remove('hidden');
  startOracleBillboardSlider();
}

function closeNebulaInfoModal() {
  nebulaInfoModal?.classList.add('hidden');
  stopOracleBillboardSlider();
}

document.getElementById('btn-open-nebula-info')?.addEventListener('click', openNebulaInfoModal);
document.getElementById('btn-close-nebula-info')?.addEventListener('click', closeNebulaInfoModal);
document.getElementById('btn-done-nebula-info')?.addEventListener('click', closeNebulaInfoModal);

nebulaInfoModal?.addEventListener('click', (e) => {
  if (e.target === nebulaInfoModal) closeNebulaInfoModal();
});

document.getElementById('btn-win-minimize')?.addEventListener('click', () => {
  if (window.innerWidth >= 1024) {
    rightSidebarEl?.classList.toggle('lg:hidden');
  } else {
    rightSidebarEl?.classList.add('translate-x-full');
  }
});

document.getElementById('btn-win-fullscreen')?.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

document.getElementById('btn-win-close')?.addEventListener('click', async () => {
  if (window.eel && typeof window.eel.close_app_pc === 'function') {
    try { await window.eel.close_app_pc()(); return; } catch (_) {}
  }
  window.close();
});