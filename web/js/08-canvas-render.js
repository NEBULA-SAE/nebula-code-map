/* =========================================================================
   08-canvas-render.js
   NEBULA Engine — GPU Sprite Caching, Smart 60 FPS Loop & Cyberpunk HUD
   ========================================================================= */

// Кэш предрендеренных текстур (Offscreen Sprites) — ноль shadowBlur в циклах
const glowSpriteCache = new Map();
const particleSpriteCache = new Map();
const textWidthCache = new Map();

function getGlowSprite(color) {
  if (glowSpriteCache.has(color)) return glowSpriteCache.get(color);
  const size = 128;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  const half = size / 2;
  const grad = octx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0, color + 'b3');   // 70%
  grad.addColorStop(0.32, color + '48'); // 28%
  grad.addColorStop(0.7, color + '12');  // 7%
  grad.addColorStop(1, color + '00');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  glowSpriteCache.set(color, off);
  return off;
}

function getParticleSprite(color) {
  if (particleSpriteCache.has(color)) return particleSpriteCache.get(color);
  const size = 32;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  const half = size / 2;
  const grad = octx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, color + '00');
  octx.fillStyle = grad;
  octx.fillRect(0, 0, size, size);
  particleSpriteCache.set(color, off);
  return off;
}

function getCachedTextWidth(text, font) {
  const key = font + '|' + text;
  let w = textWidthCache.get(key);
  if (w === undefined) {
    ctx.font = font;
    w = ctx.measureText(text).width;
    if (textWidthCache.size > 4000) textWidthCache.clear();
    textWidthCache.set(key, w);
  }
  return w;
}

// Детерминированный хэш для плавного сдвига фаз частиц (без Math.random)
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function resizeGraphCanvas() {
  const rect = viewportEl.getBoundingClientRect();
  canvasCssW = Math.max(1, rect.width);
  canvasCssH = Math.max(1, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasEl.width = Math.round(canvasCssW * dpr);
  canvasEl.height = Math.round(canvasCssH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  requestRedraw();
}

if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(resizeGraphCanvas).observe(viewportEl);
} else {
  window.addEventListener('resize', resizeGraphCanvas);
}

function renderGraph() {
  const visibleSet = new Set();
  visibleNodes = [];
  for (const node of state.nodes) {
    const vis = state.activeCategories.has(node.category);
    node.visible = vis;
    if (vis) {
      if (!node.r) node.r = computeNodeRadius(node);
      visibleSet.add(node.id);
      visibleNodes.push(node);
    }
  }

  visibleEdges = [];
  for (const edge of state.edges) {
    const vis = visibleSet.has(edge.source) && visibleSet.has(edge.target);
    edge.visible = vis;
    if (vis) {
      if (edge._phase === undefined) edge._phase = hashString(edge.id);
      visibleEdges.push(edge);
    }
  }

  updateHeaderStats();
  if (typeof markSpatialDirty === 'function') markSpatialDirty();
  requestRedraw();
}

function updateHighlightStates() {
  requestRedraw();
}

// Умный цикл: крутит 60 FPS пока есть фокус/анимация, и сам засыпает в простое
let rafId = null;
let renderTime = 0;

function needsContinuousAnimation() {
  return Boolean(state.selectedNodeId || state.hoveredNodeId || state.selectedEdgeId);
}
function frameTick(now) {
  rafId = null;
  renderTime = now || performance.now();
  drawCanvas();
  if (needsContinuousAnimation()) {
    rafId = requestAnimationFrame(frameTick);
  }
}

function requestRedraw() {
  if (rafId !== null) return;
  rafId = requestAnimationFrame(frameTick);
}

function drawRoundedRect(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  if (c.roundRect) {
    c.roundRect(x, y, w, h, rad);
  } else {
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }
}

// Хелпер для рисования sci-fi полигонов
function traceNodeShape(c, x, y, r, category) {
  c.beginPath();
  if (category === 'entry') {
    // Шестиугольник-реактор
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = x + Math.cos(a) * (r * 1.08);
      const py = y + Math.sin(a) * (r * 1.08);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  } else if (category === 'api') {
    // Восьмиугольник-щит
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      const px = x + Math.cos(a) * (r * 1.06);
      const py = y + Math.sin(a) * (r * 1.06);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  } else if (category === 'ui') {
    // Техно-ромб (кристалл UI)
    const d = r * 1.18;
    c.moveTo(x, y - d);
    c.lineTo(x + d, y);
    c.lineTo(x, y + d);
    c.lineTo(x - d, y);
    c.closePath();
  } else if (category === 'style' || category === 'config') {
    // Скруглённый техно-квадрат
    const s = r * 1.65;
    drawRoundedRect(c, x - s * 0.5, y - s * 0.5, s, s, r * 0.38);
  } else {
    // Классическая сфера ядра
    c.arc(x, y, r, 0, Math.PI * 2);
  }
}

function drawCanvas() {
  if (!ctx || canvasCssW <= 0 || canvasCssH <= 0) return;

  const zoom = state.zoom;
  const invZoom = 1 / Math.max(0.2, zoom);

  // Синхронизация фоновой сетки
  const gridSize = Math.max(10, 26 * zoom);
  viewportEl.style.backgroundSize = `${gridSize}px ${gridSize}px, 100% 100%`;
  viewportEl.style.backgroundPosition = `${state.panX}px ${state.panY}px, 0 0`;
  zoomLabelEl.textContent = `${Math.round(zoom * 100)}%`;

  ctx.clearRect(0, 0, canvasCssW, canvasCssH);
  ctx.save();
  ctx.translate(state.panX, state.panY);
  ctx.scale(zoom, zoom);

  // Границы экрана (Frustum Culling)
  const pad = 160 * invZoom;
  const viewMinX = -state.panX / zoom - pad;
  const viewMaxX = (canvasCssW - state.panX) / zoom + pad;
  const viewMinY = -state.panY / zoom - pad;
  const viewMaxY = (canvasCssH - state.panY) / zoom + pad;

  // Логика фокуса
  const focusNodeId = state.selectedNodeId || state.hoveredNodeId;
  const selectedEdge = state.selectedEdgeId ? state.edges.find(e => e.id === state.selectedEdgeId) : null;
  const relatedNodes = new Set();
  const relatedEdges = new Set();

  const impactNodes = new Set();
  if (selectedEdge) {
    relatedEdges.add(selectedEdge.id);
    relatedNodes.add(selectedEdge.source);
    relatedNodes.add(selectedEdge.target);
  } else if (focusNodeId) {
    relatedNodes.add(focusNodeId);
    const fNode = state.nodeMap.get(focusNodeId);
    if (fNode) {
      fNode.inEdges.forEach(e => { relatedEdges.add(e.id); relatedNodes.add(e.source); });
      fNode.outEdges.forEach(e => {
        relatedEdges.add(e.id);
        relatedNodes.add(e.target);
        impactNodes.add(e.target);
        // Второй шаг влияния (blast radius) для больших проектов
        const nextNode = state.nodeMap.get(e.target);
        if (nextNode) {
          nextNode.outEdges.slice(0, 6).forEach(e2 => {
            relatedEdges.add(e2.id);
            relatedNodes.add(e2.target);
            impactNodes.add(e2.target);
          });
        }
      });
    }
  }

  const hasFocus = Boolean(focusNodeId || selectedEdge);
  const shouldDim = state.focusMode && Boolean(state.selectedNodeId || state.selectedEdgeId);
  const pulse = Math.sin(renderTime * 0.004) * 0.5 + 0.5;

  // ==========================================
  // 1. ФОН РАСКЛАДКИ (Орбиты / Кластеры)
  // ==========================================
  if (state.layoutMode === 'orbits' && state.orbitRings && state.orbitRings.length > 0) {
    ctx.save();
    ctx.setLineDash([5 * invZoom, 9 * invZoom]);
    ctx.lineWidth = 1 * invZoom;
    for (const ring of state.orbitRings) {
      ctx.beginPath();
      ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color + '26';
      ctx.stroke();
    }
    ctx.restore();
  } else if (state.layoutMode === 'clusters' && state.clusterMeta && state.clusterMeta.length > 0) {
    for (const cl of state.clusterMeta) {
      if (cl.cx + cl.r < viewMinX || cl.cx - cl.r > viewMaxX || cl.cy + cl.r < viewMinY || cl.cy - cl.r > viewMaxY) continue;

      ctx.beginPath();
      ctx.arc(cl.cx, cl.cy, cl.r, 0, Math.PI * 2);
      ctx.fillStyle = cl.color + '0d';
      ctx.fill();
      ctx.lineWidth = 1.2 * invZoom;
      ctx.strokeStyle = cl.color + '38';
      ctx.stroke();

      // На сильном отдалении подписываем только крупные кластеры, при приближении — все
      const showClusterLabel = zoom < 0.95 && (zoom >= 0.25 || cl.count >= 5);
      if (showClusterLabel) {
        const shortDir = cl.dir.split('/').slice(-2).join('/');
        const fs = Math.max(10, Math.min(15, 11 / Math.max(0.22, zoom)));
        ctx.font = `600 ${fs}px Inter, sans-serif`;
        ctx.fillStyle = cl.color + 'dd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${shortDir} (${cl.count})`, cl.cx, cl.cy - cl.r - 6 / Math.max(0.22, zoom));
      }
    }
  }

  // ==========================================
  // 2. ФОНОВЫЕ СВЯЗИ (Один батч-проход)
  // ==========================================
  const heavyGraph = visibleEdges.length > 1400;
  const baseEdgeAlpha = shouldDim ? 0.03 : (heavyGraph ? 0.06 : 0.16);
  const activeEdgesToDraw = [];

  ctx.beginPath();
  ctx.lineWidth = Math.max(0.6, 1.05 * invZoom);
  ctx.strokeStyle = `rgba(148, 163, 184, ${baseEdgeAlpha})`;

  for (const edge of visibleEdges) {
    const src = state.nodeMap.get(edge.source);
    const tgt = state.nodeMap.get(edge.target);
    if (!src || !tgt) continue;

    if (Math.max(src.x, tgt.x) < viewMinX || Math.min(src.x, tgt.x) > viewMaxX ||
        Math.max(src.y, tgt.y) < viewMinY || Math.min(src.y, tgt.y) > viewMaxY) continue;

    if (relatedEdges.has(edge.id) || edge.id === state.selectedEdgeId) {
      activeEdgesToDraw.push({ edge, src, tgt });
      continue;
    }

    if (edge.kind === 'context') {
      continue;
    }
    if (heavyGraph) {
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
    } else {
      const dx = tgt.x - src.x;
      const dy = tgt.y - src.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = Math.min(26, dist * 0.09);
      const cpx = (src.x + tgt.x) * 0.5 - (dy / dist) * curve;
      const cpy = (src.y + tgt.y) * 0.5 + (dx / dist) * curve;
      ctx.moveTo(src.x, src.y);
      ctx.quadraticCurveTo(cpx, cpy, tgt.x, tgt.y);
    }
  }
  ctx.stroke();

  // Мягкие пунктирные контекстные связи (чтобы граф оставался связным без визуального шума)
  if (!shouldDim) {
    ctx.save();
    ctx.setLineDash([4 * invZoom, 6 * invZoom]);
    ctx.lineWidth = Math.max(0.6, 0.85 * invZoom);
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.16)';
    ctx.beginPath();
    for (const edge of visibleEdges) {
      if (edge.kind !== 'context' || relatedEdges.has(edge.id)) continue;
      const src = state.nodeMap.get(edge.source);
      const tgt = state.nodeMap.get(edge.target);
      if (!src || !tgt) continue;
      if (Math.max(src.x, tgt.x) < viewMinX || Math.min(src.x, tgt.x) > viewMaxX ||
          Math.max(src.y, tgt.y) < viewMinY || Math.min(src.y, tgt.y) > viewMaxY) continue;
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // ==========================================
  // 3. АКТИВНЫЕ СВЯЗИ (Неон + Кометы Data Flow)
  // ==========================================
  if (activeEdgesToDraw.length > 0) {
    for (const { edge, src, tgt } of activeEdgesToDraw) {
      const isSelEdge = edge.id === state.selectedEdgeId;
      const srcColor = (CATEGORIES[src.category] || CATEGORIES.core).color;
      const tgtColor = (CATEGORIES[tgt.category] || CATEGORIES.core).color;

      const dx = tgt.x - src.x;
      const dy = tgt.y - src.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = Math.min(48, dist * 0.15);
      const cpx = (src.x + tgt.x) * 0.5 - (dy / dist) * curve;
      const cpy = (src.y + tgt.y) * 0.5 + (dx / dist) * curve;

      const grad = ctx.createLinearGradient(src.x, src.y, tgt.x, tgt.y);
      grad.addColorStop(0, srcColor);
      grad.addColorStop(1, tgtColor);

      // Внешнее мягкое свечение линии (без shadowBlur)
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.quadraticCurveTo(cpx, cpy, tgt.x, tgt.y);
      ctx.strokeStyle = srcColor;
      ctx.globalAlpha = isSelEdge ? 0.3 : 0.16;
      ctx.lineWidth = (isSelEdge ? 9 : 6) / Math.max(0.5, zoom);
      ctx.stroke();

      // Основная чёткая линия
      ctx.globalAlpha = isSelEdge ? 1 : 0.92;
      ctx.strokeStyle = grad;
      ctx.lineWidth = (isSelEdge ? 3 : 2) / Math.max(0.5, zoom);
      ctx.stroke();

      // Стрелка направления у цели
      const ang = Math.atan2(tgt.y - cpy, tgt.x - cpx);
      const arrowLen = Math.max(6, 9 / Math.max(0.55, zoom));
      const ax = tgt.x - Math.cos(ang) * (tgt.r + 3);
      const ay = tgt.y - Math.sin(ang) * (tgt.r + 3);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - arrowLen * Math.cos(ang - 0.42), ay - arrowLen * Math.sin(ang - 0.42));
      ctx.lineTo(ax - arrowLen * Math.cos(ang + 0.42), ay - arrowLen * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fillStyle = tgtColor;
      ctx.fill();

      // Плавная комета передачи данных (голова + 3 сегмента хвоста)
      if (zoom > 0.28) {
        const speed = isSelEdge ? 1100 : 1900;
        const baseT = ((renderTime / speed) + (edge._phase || 0)) % 1;
        const sprite = getParticleSprite(srcColor);
        const headSize = Math.max(10, 16 / Math.max(0.5, zoom));

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let s = 3; s >= 0; s--) {
          const t = baseT - s * 0.025;
          if (t < 0 || t > 1) continue;
          const u = 1 - t;
          const px = u * u * src.x + 2 * u * t * cpx + t * t * tgt.x;
          const py = u * u * src.y + 2 * u * t * cpy + t * t * tgt.y;
          const sz = headSize * (1 - s * 0.2);
          ctx.globalAlpha = 1 - s * 0.26;
          ctx.drawImage(sprite, px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ==========================================
  // 4. УЗЛЫ: ПРОХОД 1 — АППАРАТНЫЙ НЕОН (Additive)
  // ==========================================
  const visibleInFrame = [];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const node of visibleNodes) {
    const r = node.r || 10;
    if (node.x + r * 3 < viewMinX || node.x - r * 3 > viewMaxX ||
        node.y + r * 3 < viewMinY || node.y - r * 3 > viewMaxY) continue;

    const cat = CATEGORIES[node.category] || CATEGORIES.core;
    const isSel = node.id === state.selectedNodeId;
    const isHov = node.id === state.hoveredNodeId;
    const isRel = relatedNodes.has(node.id);
    const isDim = shouldDim && !isRel;
    const hasSecrets = Boolean(node.secrets && node.secrets.length > 0);

    visibleInFrame.push({ node, cat, r, isSel, isHov, isRel, isDim, hasSecrets });

    if (!isDim && zoom > 0.18 && (isSel || isHov || isRel || hasSecrets || r >= 12)) {
      const glowColor = hasSecrets && !isSel ? '#ff5c7c' : cat.color;
      const mult = isSel ? 4.4 + pulse * 0.5 : (isHov || hasSecrets ? 3.4 : 2.5);
      const sz = r * mult * 2;
      ctx.globalAlpha = isSel ? 0.95 : (isHov ? 0.8 : 0.55);
      ctx.drawImage(getGlowSprite(glowColor), node.x - sz * 0.5, node.y - sz * 0.5, sz, sz);
    }
  }
  ctx.restore();

  // ==========================================
  // 5. УЗЛЫ: ПРОХОД 2 — ГЕОМЕТРИЯ, ТЕЛЕМЕТРИЯ, РАДАР И HUD
  // ==========================================
  const labelsToDraw = [];
  const shockPhase = (renderTime % 1800) / 1800; // 0..1 для радар-волны секретов

  for (const item of visibleInFrame) {
    const { node, cat, r, isSel, isHov, isRel, isDim, hasSecrets } = item;
    ctx.globalAlpha = isDim ? 0.14 : 1;

    // 1. Импульсная радар-волна (Shockwave) для файлов с утечками
    if (hasSecrets && !isDim && zoom > 0.25) {
      const waveR = r + shockPhase * (r * 2.4);
      ctx.beginPath();
      ctx.arc(node.x, node.y, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff5c7c';
      ctx.globalAlpha = (1 - shockPhase) * 0.65;
      ctx.lineWidth = 1.6 / Math.max(0.5, zoom);
      ctx.stroke();
      ctx.globalAlpha = isDim ? 0.14 : 1; // Возвращаем прозрачность
    }

    // 2. Дуги живой телеметрии (входящие vs исходящие связи вокруг узла)
    const totalDeg = node.inEdges.length + node.outEdges.length;
    if (!isDim && totalDeg > 0 && zoom >= 0.42) {
      const telR = r + 3.8 / Math.max(0.6, zoom);
      const inRatio = node.inEdges.length / totalDeg;
      const startA = -Math.PI / 2;
      const splitA = startA + inRatio * Math.PI * 2;

      ctx.lineWidth = 1.8 / Math.max(0.6, zoom);
      if (node.inEdges.length > 0) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, telR, startA, splitA - 0.12);
        ctx.strokeStyle = '#5ecbffaa'; // Входящие (Cyan)
        ctx.stroke();
      }
      if (node.outEdges.length > 0) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, telR, splitA + 0.12, startA + Math.PI * 2 - 0.12);
        ctx.strokeStyle = cat.color + 'cc'; // Исходящие (Цвет категории)
        ctx.stroke();
      }
    }

    // 3. Вращающийся HUD-прицел (Target Lock) вокруг выбранного или наведённого узла
    if (isSel || isHov) {
      const rot = renderTime * (isSel ? 0.0016 : -0.0009);
      const hudR = r + (isSel ? 9 : 7) / Math.max(0.55, zoom);
      ctx.save();
      ctx.translate(node.x, node.y);
      ctx.rotate(rot);
      ctx.strokeStyle = isSel ? '#ffffff' : cat.color;
      ctx.lineWidth = (isSel ? 1.8 : 1.3) / Math.max(0.55, zoom);
      for (let k = 0; k < 4; k++) {
        const a0 = k * (Math.PI / 2) + 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, hudR, a0, a0 + 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Корпус узла с уникальной геометрией категории
    traceNodeShape(ctx, node.x, node.y, r, node.category);
    ctx.fillStyle = isSel ? cat.color : '#090e1c';
    ctx.fill();

    // Внешний неоновый контур
    ctx.lineWidth = (isSel ? 2.6 : isHov ? 2.2 : hasSecrets ? 2 : 1.4) / Math.max(0.5, zoom);
    ctx.strokeStyle = hasSecrets && !isSel ? '#ff5c7c' : (isSel ? '#ffffff' : cat.color);
    ctx.stroke();

    // 5. Внутренний энергетический реактор / ядро
    if (node.category === 'entry' && !isSel) {
      // Вращающийся внутренний треугольник-реактор для точек входа
      ctx.save();
      ctx.translate(node.x, node.y);
      ctx.rotate(renderTime * 0.0012);
      ctx.beginPath();
      const ir = r * 0.52;
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 / 3) * i;
        if (i === 0) ctx.moveTo(Math.cos(a) * ir, Math.sin(a) * ir);
        else ctx.lineTo(Math.cos(a) * ir, Math.sin(a) * ir);
      }
      ctx.closePath();
      ctx.fillStyle = cat.color;
      ctx.fill();
      ctx.restore();
    } else if (!isSel) {
      const coreR = Math.max(2.2, r * (isHov ? 0.46 : 0.34));
      ctx.beginPath();
      ctx.arc(node.x, node.y, coreR, 0, Math.PI * 2);
      ctx.fillStyle = cat.color;
      ctx.fill();
    } else {
      // Белая точка-фокус в центре выбранного узла
      ctx.beginPath();
      ctx.arc(node.x, node.y, Math.max(2.6, r * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    // 6. Бейдж секретов
    if (hasSecrets && !isDim) {
      const bx = node.x + r * 0.78;
      const by = node.y - r * 0.78;
      const br = Math.max(5.5, 7 / Math.max(0.65, zoom));
      ctx.beginPath();
      ctx.arc(bx, by, br + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 92, 124, 0.32)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = '#ff5c7c';
      ctx.fill();

      if (zoom >= 0.45) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${Math.round(br * 1.2)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(node.secrets.length), bx, by + 0.5);
      }
    }

    // Умный LOD для подписей
    const showLabel =
      isSel || isHov || (hasFocus && isRel) ||
      (zoom >= 0.72 && !isDim) ||
      (zoom >= 0.38 && !isDim && (r >= 13 || hasSecrets));

    if (showLabel) {
      labelsToDraw.push({ node, color: cat.color, priority: isSel || isHov });
    }
  }

  ctx.globalAlpha = 1;

  // ==========================================
  // 6. ПОДПИСИ (HUD-плашки + микро-телеметрия)
  // ==========================================
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const fontSize = Math.max(10, Math.min(13.5, 11.5 / Math.max(0.55, zoom)));
  const subFontSize = Math.max(8.5, fontSize * 0.78);
  const padX = 8 / Math.max(0.6, zoom);
  const padY = 4 / Math.max(0.6, zoom);

  for (const item of labelsToDraw) {
    const { node, color, priority } = item;
    const font = `${priority ? '700' : '500'} ${fontSize}px Inter, sans-serif`;
    const text = node.name.length > 26 && !priority ? node.name.slice(0, 24) + '…' : node.name;
    const ty = node.y + (node.r || 10) + (priority ? 12 : 7) / Math.max(0.6, zoom);

    const showMeta = priority || zoom >= 1.25;
    const metaText = showMeta ? `${node.lines}L • ƒ${node.exports.length} • ⇄${node.inEdges.length + node.outEdges.length}` : '';
    const subFont = `500 ${subFontSize}px "JetBrains Mono", monospace`;

    const tw = Math.max(
      getCachedTextWidth(text, font),
      showMeta ? getCachedTextWidth(metaText, subFont) : 0
    );
    const boxW = tw + padX * 2;
    const boxH = fontSize + (showMeta ? subFontSize + 4 : 0) + padY * 2;
    const px = node.x - boxW * 0.5;
    const py = ty - padY;

    if (priority || zoom > 0.52) {
      drawRoundedRect(ctx, px, py, boxW, boxH, 7 / Math.max(0.55, zoom));
      ctx.fillStyle = priority ? 'rgba(9, 14, 28, 0.95)' : 'rgba(6, 9, 18, 0.82)';
      ctx.fill();
      ctx.lineWidth = (priority ? 1.4 : 0.9) / Math.max(0.55, zoom);
      ctx.strokeStyle = priority ? color : 'rgba(255, 255, 255, 0.14)';
      ctx.stroke();

      // Акцентная полоска слева на HUD-плашке
      if (priority) {
        drawRoundedRect(ctx, px + 2, py + 3, 2.5 / Math.max(0.6, zoom), boxH - 6, 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    }

    ctx.font = font;
    ctx.fillStyle = priority ? '#ffffff' : 'rgba(226, 232, 240, 0.92)';
    ctx.fillText(text, node.x, ty);

    if (showMeta) {
      ctx.font = subFont;
      ctx.fillStyle = color + 'dd';
      ctx.fillText(metaText, node.x, ty + fontSize + 3);
    }
  }

  ctx.restore();
  drawMinimap();
  drawProjectLens();
}

function drawFrameAccent() {
  if (canvasCssW < 300 || canvasCssH < 200) return;
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, canvasCssW, canvasCssH);
  grad.addColorStop(0, 'rgba(94, 203, 255, 0.34)');
  grad.addColorStop(0.5, 'rgba(167, 139, 250, 0.22)');
  grad.addColorStop(1, 'rgba(255, 23, 62, 0.34)');

  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 3, 3, canvasCssW - 6, canvasCssH - 6, 14);
  ctx.stroke();

  // Угловые техно-скобки в стиле NEBULA HUD
  const len = 18;
  ctx.strokeStyle = 'rgba(94, 203, 255, 0.72)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(8, 8 + len); ctx.lineTo(8, 8); ctx.lineTo(8 + len, 8);
  ctx.moveTo(canvasCssW - 8 - len, 8); ctx.lineTo(canvasCssW - 8, 8); ctx.lineTo(canvasCssW - 8, 8 + len);
  ctx.moveTo(8, canvasCssH - 8 - len); ctx.lineTo(8, canvasCssH - 8); ctx.lineTo(8 + len, canvasCssH - 8);
  ctx.moveTo(canvasCssW - 8 - len, canvasCssH - 8); ctx.lineTo(canvasCssW - 8, canvasCssH - 8); ctx.lineTo(canvasCssW - 8, canvasCssH - 8 - len);
  ctx.stroke();
  ctx.restore();
}

function drawMinimap() {
  if (visibleNodes.length < 15 || canvasCssW < 640 || canvasCssH < 420) return;
  const mmW = 156;
  const mmH = 104;
  const mmX = canvasCssW - mmW - 16;
  const mmY = canvasCssH - mmH - 54;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of visibleNodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x > maxX) maxX = n.x;
    if (n.y > maxY) maxY = n.y;
  }
  const spanX = Math.max(100, maxX - minX);
  const spanY = Math.max(100, maxY - minY);
  const scale = Math.min((mmW - 16) / spanX, (mmH - 16) / spanY);
  const ox = mmX + mmW * 0.5 - (minX + spanX * 0.5) * scale;
  const oy = mmY + mmH * 0.5 - (minY + spanY * 0.5) * scale;

  ctx.save();
  drawRoundedRect(ctx, mmX, mmY, mmW, mmH, 12);
  ctx.fillStyle = 'rgba(8, 12, 24, 0.82)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();

  // Точки узлов на мини-карте
  for (const n of visibleNodes) {
    const cat = CATEGORIES[n.category] || CATEGORIES.core;
    const isSel = n.id === state.selectedNodeId;
    ctx.fillStyle = isSel ? '#ffffff' : (n.secrets?.length ? '#ff5c7c' : cat.color);
    const sz = isSel ? 3.5 : 1.8;
    ctx.fillRect(ox + n.x * scale - sz * 0.5, oy + n.y * scale - sz * 0.5, sz, sz);
  }

  // Прямоугольник текущей камеры
  const vx = (-state.panX / state.zoom) * scale + ox;
  const vy = (-state.panY / state.zoom) * scale + oy;
  const vw = (canvasCssW / state.zoom) * scale;
  const vh = (canvasCssH / state.zoom) * scale;

  ctx.beginPath();
  ctx.rect(mmX + 2, mmY + 2, mmW - 4, mmH - 4);
  ctx.clip();
  ctx.strokeStyle = 'rgba(94, 203, 255, 0.75)';
  ctx.fillStyle = 'rgba(94, 203, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.fillRect(vx, vy, vw, vh);
  ctx.strokeRect(vx, vy, vw, vh);
  ctx.restore();
}

function drawProjectLens() {
  if (visibleNodes.length === 0 || canvasCssW < 560 || canvasCssH < 380) return;

  const boxW = 240;
  const boxH = 172;
  const padRight = 16;
  const padBottom = 16;
  const bx = canvasCssW - boxW - padRight;
  const by = canvasCssH - boxH - padBottom;

  // Выбираем центр фокуса: наведённый узел -> выбранный узел -> позиция курсора -> первый видимый узел
  const activeNode =
    (state.hoveredNodeId && state.nodeMap.get(state.hoveredNodeId)) ||
    (state.selectedNodeId && state.nodeMap.get(state.selectedNodeId)) ||
    null;

  const focusX = activeNode ? activeNode.x : (state.pointerInside ? state.pointerWorldX : visibleNodes[0].x);
  const focusY = activeNode ? activeNode.y : (state.pointerInside ? state.pointerWorldY : visibleNodes[0].y);
  const lensZoom = 1.65;
  const viewH = boxH - 52;
  const cx = bx + boxW * 0.5;
  const cy = by + 22 + viewH * 0.5;

  ctx.save();
  drawRoundedRect(ctx, bx, by, boxW, boxH, 12);
  ctx.fillStyle = 'rgba(7, 10, 19, 0.94)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.stroke();

  // Верхняя строка: назначение для больших графов
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LENS · NODE & LINKS', bx + 12, by + 13);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#5ecbff';
  ctx.fillText(`${visibleNodes.length}N · ${visibleEdges.length}E`, bx + boxW - 12, by + 13);

  // Чёткая векторная отрисовка узлов и связей вокруг точки фокуса (без размытия пикселей)
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx + 1, by + 24, boxW - 2, viewH);
  ctx.clip();

  const spanRadius = Math.max(120, Math.max(boxW, viewH) / lensZoom * 0.65);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (const edge of visibleEdges) {
    const s = state.nodeMap.get(edge.source);
    const t = state.nodeMap.get(edge.target);
    if (!s || !t) continue;
    if (Math.abs(s.x - focusX) > spanRadius && Math.abs(t.x - focusX) > spanRadius) continue;
    if (Math.abs(s.y - focusY) > spanRadius && Math.abs(t.y - focusY) > spanRadius) continue;
    const sx = cx + (s.x - focusX) * lensZoom;
    const sy = cy + (s.y - focusY) * lensZoom;
    const tx = cx + (t.x - focusX) * lensZoom;
    const ty = cy + (t.y - focusY) * lensZoom;
    ctx.moveTo(sx, sy);
    ctx.lineTo(tx, ty);
  }
  ctx.stroke();

  for (const n of visibleNodes) {
    const dx = n.x - focusX;
    const dy = n.y - focusY;
    if (Math.abs(dx) > spanRadius || Math.abs(dy) > spanRadius) continue;
    const px = cx + dx * lensZoom;
    const py = cy + dy * lensZoom;
    const pr = Math.max(4, (n.r || 10) * lensZoom * 0.65);
    const cat = CATEGORIES[n.category] || CATEGORIES.core;
    const isFocus = activeNode && n.id === activeNode.id;

    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = isFocus ? cat.color : '#0b1222';
    ctx.fill();
    ctx.lineWidth = isFocus ? 2 : 1.3;
    ctx.strokeStyle = isFocus ? '#ffffff' : cat.color;
    ctx.stroke();

    ctx.font = `${isFocus ? '700' : '500'} 10px Inter, sans-serif`;
    ctx.fillStyle = isFocus ? '#ffffff' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const label = n.name.length > 18 ? n.name.slice(0, 16) + '…' : n.name;
    ctx.fillText(label, px, py + pr + 3);
  }

  ctx.restore();

  // Нижняя строка: метрики узла для быстрого аудита в больших проектах
  const infoText = activeNode
    ? `${activeNode.name} · in:${activeNode.inEdges.length} out:${activeNode.outEdges.length} · ${activeNode.lines}L`
    : 'Наведите на узел или выберите файл для просмотра связей';

  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillStyle = activeNode ? '#e2e8f0' : '#64748b';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const clippedInfo = infoText.length > 36 ? infoText.slice(0, 34) + '…' : infoText;
  ctx.fillText(clippedInfo, bx + 12, by + boxH - 12);

  ctx.restore();
}

function updateHeaderStats() {
  const visibleCount = visibleNodes.length;
  const visibleEdgesCount = visibleEdges.length;
  const totalScanned = state.totalScannedFiles || state.nodes.length;
  const suffix = totalScanned > state.nodes.length ? ` (из ${totalScanned})` : '';
  const cyclesTag = state.circularDeps?.length ? ` • ⚠ ${state.circularDeps.length} цикл.` : '';
  projectStatsEl.textContent = `${visibleCount}${suffix} файлов • ${visibleEdgesCount} связей${cyclesTag}`;

  if (state.sourceType === 'github') {
    projectBadgeEl.textContent = 'GITHUB';
    projectBadgeEl.className = 'hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-500/20 text-violet-300 border border-violet-400/35';
  } else if (state.sourceType === 'repomix') {
    projectBadgeEl.textContent = 'REPOMIX';
    projectBadgeEl.className = 'hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25';
  } else {
    projectBadgeEl.textContent = 'ДЕМО';
    projectBadgeEl.className = 'hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/25';
  }
}

function exportGraphToPng() {
  if (!canvasEl || canvasEl.width === 0) return;
  const out = document.createElement('canvas');
  out.width = canvasEl.width;
  out.height = canvasEl.height;
  const octx = out.getContext('2d');

  // Заливаем глубоким фоном NEBULA
  octx.fillStyle = '#06080f';
  octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(canvasEl, 0, 0);

  // Компактная подпись проекта в левом верхнем углу
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  octx.save();
  octx.scale(dpr, dpr);
  octx.font = '700 13px Inter, sans-serif';
  octx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  octx.fillText(`NEBULA Code Map • ${state.projectName} (${visibleNodes.length} ф. / ${visibleEdges.length} св.)`, 18, 26);
  octx.restore();

  const safeName = (state.projectName || 'map').replace(/[^a-zA-Z0-9а-яА-Я._-]+/g, '_').slice(0, 40);
  const a = document.createElement('a');
  a.href = out.toDataURL('image/png');
  a.download = `nebula-map-${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast(`Карта сохранена: nebula-map-${safeName}.png`, 'success');
}