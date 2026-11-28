/* =========================================================================
   09-camera.js
   Камера: pan / zoom / fly-to, hit-testing на canvas, pointer events
   ========================================================================= */

function applyCameraTransform() {
  requestRedraw();
}

function fitToScreen(animate = false) {
  if (visibleNodes.length === 0) return;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of visibleNodes) {
    const r = n.r || 20;
    if (n.x - r < minX) minX = n.x - r;
    if (n.y - r < minY) minY = n.y - r;
    if (n.x + r > maxX) maxX = n.x + r;
    if (n.y + r > maxY) maxY = n.y + r;
  }

  const rect = viewportEl.getBoundingClientRect();
  const pad = 75;
  const graphW = Math.max(200, maxX - minX);
  const graphH = Math.max(200, maxY - minY);

  const targetZoom = Math.max(0.06, Math.min(1.25, Math.min((rect.width - pad * 2) / graphW, (rect.height - pad * 2) / graphH)));
  const targetPanX = rect.width / 2 - ((minX + maxX) / 2) * targetZoom;
  const targetPanY = rect.height / 2 - ((minY + maxY) / 2) * targetZoom;

  if (animate) animateCameraTo(targetPanX, targetPanY, targetZoom);
  else {
    state.zoom = targetZoom;
    state.panX = targetPanX;
    state.panY = targetPanY;
    requestRedraw();
  }
}

function flyToNode(nodeId) {
  const node = state.nodeMap.get(nodeId);
  if (!node || !node.visible) return;
  const rect = viewportEl.getBoundingClientRect();
  const targetZoom = Math.max(0.95, Math.min(1.5, state.zoom < 0.85 ? 1.1 : state.zoom));
  animateCameraTo(
    rect.width / 2 - node.x * targetZoom,
    rect.height / 2 - node.y * targetZoom,
    targetZoom
  );
}

let cameraAnimRaf = null;
function animateCameraTo(tx, ty, tz) {
  if (cameraAnimRaf) cancelAnimationFrame(cameraAnimRaf);
  const sx = state.panX, sy = state.panY, sz = state.zoom;
  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / 340);
    const ease = 1 - Math.pow(1 - t, 3);
    state.panX = sx + (tx - sx) * ease;
    state.panY = sy + (ty - sy) * ease;
    state.zoom = sz + (tz - sz) * ease;
    requestRedraw();
    if (t < 1) cameraAnimRaf = requestAnimationFrame(step);
  }
  cameraAnimRaf = requestAnimationFrame(step);
}

function screenToWorld(clientX, clientY) {
  const rect = viewportEl.getBoundingClientRect();
  return {
    wx: (clientX - rect.left - state.panX) / state.zoom,
    wy: (clientY - rect.top - state.panY) / state.zoom
  };
}

// Пространственная сетка (Spatial Hash Grid) для мгновенного поиска узла под курсором O(1)
const SPATIAL_CELL = 90;
let spatialGrid = new Map();
let spatialDirty = true;

function markSpatialDirty() {
  spatialDirty = true;
}

function rebuildSpatialGrid() {
  spatialGrid.clear();
  for (let i = 0; i < visibleNodes.length; i++) {
    const n = visibleNodes[i];
    const cx = Math.floor(n.x / SPATIAL_CELL);
    const cy = Math.floor(n.y / SPATIAL_CELL);
    const key = cx + ',' + cy;
    let bucket = spatialGrid.get(key);
    if (!bucket) {
      bucket = [];
      spatialGrid.set(key, bucket);
    }
    bucket.push(n);
  }
  spatialDirty = false;
}

function findNodeAt(wx, wy) {
  if (spatialDirty) rebuildSpatialGrid();
  const extra = 6 / state.zoom;
  const cx = Math.floor(wx / SPATIAL_CELL);
  const cy = Math.floor(wy / SPATIAL_CELL);
  let best = null;
  let bestDistSq = Infinity;

  for (let gx = cx - 1; gx <= cx + 1; gx++) {
    for (let gy = cy - 1; gy <= cy + 1; gy++) {
      const bucket = spatialGrid.get(gx + ',' + gy);
      if (!bucket) continue;
      for (let i = bucket.length - 1; i >= 0; i--) {
        const n = bucket[i];
        const hitR = (n.r || 10) + extra;
        const dx = wx - n.x;
        const dy = wy - n.y;
        const dSq = dx * dx + dy * dy;
        if (dSq <= hitR * hitR && dSq < bestDistSq) {
          bestDistSq = dSq;
          best = n;
        }
      }
    }
  }
  return best;
}

function distToSegmentSq(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - x1) ** 2 + (py - y1) ** 2;
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx, projY = y1 + t * dy;
  return (px - projX) ** 2 + (py - projY) ** 2;
}

function findEdgeAt(wx, wy) {
  const maxDistSq = (11 / Math.max(0.45, state.zoom)) ** 2;
  let bestEdge = null;
  let bestDist = maxDistSq;
  for (const edge of visibleEdges) {
    const src = state.nodeMap.get(edge.source);
    const tgt = state.nodeMap.get(edge.target);
    if (!src || !tgt) continue;
    const dSq = distToSegmentSq(wx, wy, src.x, src.y, tgt.x, tgt.y);
    if (dSq < bestDist) {
      bestDist = dSq;
      bestEdge = edge;
    }
  }
  return bestEdge;
}

let isPanning = false, draggingNode = null;
let pointerStartX = 0, pointerStartY = 0, origPanX = 0, origPanY = 0, origNodeX = 0, origNodeY = 0, pointerMoved = false;

viewportEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;
  pointerMoved = false;

  const hitNode = findNodeAt(wx, wy);
  if (hitNode) {
    draggingNode = hitNode;
    origNodeX = hitNode.x;
    origNodeY = hitNode.y;
    viewportEl.classList.add('panning');
  } else {
    isPanning = true;
    origPanX = state.panX;
    origPanY = state.panY;
    viewportEl.classList.add('panning');
  }
  viewportEl.setPointerCapture(e.pointerId);
});

function updatePointerCoords(clientX, clientY) {
  const rect = viewportEl.getBoundingClientRect();
  const { wx, wy } = screenToWorld(clientX, clientY);
  state.pointerClientX = clientX - rect.left;
  state.pointerClientY = clientY - rect.top;
  state.pointerWorldX = wx;
  state.pointerWorldY = wy;
  state.pointerInside = true;
}

viewportEl.addEventListener('pointermove', (e) => {
  updatePointerCoords(e.clientX, e.clientY);

  if (draggingNode) {
    const dx = (e.clientX - pointerStartX) / state.zoom;
    const dy = (e.clientY - pointerStartY) / state.zoom;
    if (Math.abs(e.clientX - pointerStartX) > 3 || Math.abs(e.clientY - pointerStartY) > 3) pointerMoved = true;
    if (pointerMoved) {
      draggingNode.x = origNodeX + dx;
      draggingNode.y = origNodeY + dy;
      markSpatialDirty();
      requestRedraw();
    }
    return;
  }

  if (isPanning) {
    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pointerMoved = true;
    state.panX = origPanX + dx;
    state.panY = origPanY + dy;
    requestRedraw();
    return;
  }

  const hovered = findNodeAt(state.pointerWorldX, state.pointerWorldY);
  const nextId = hovered ? hovered.id : null;
  viewportEl.style.cursor = hovered ? 'pointer' : 'grab';

  if (state.hoveredNodeId !== nextId) {
    state.hoveredNodeId = nextId;
    requestRedraw();
  } else if (!state.hoveredNodeId && !state.selectedNodeId && !state.selectedEdgeId) {
    requestRedraw();
  }
});

viewportEl.addEventListener('pointerleave', () => {
  state.pointerInside = false;
  state.hoveredNodeId = null;
  requestRedraw();
});

const endPointer = (e) => {
  if (!isPanning && !draggingNode) return;
  const wasDraggingNode = draggingNode;
  draggingNode = null;
  isPanning = false;
  viewportEl.classList.remove('panning');
  if (viewportEl.hasPointerCapture(e.pointerId)) viewportEl.releasePointerCapture(e.pointerId);

  if (!pointerMoved) {
    if (wasDraggingNode) {
      selectNode(wasDraggingNode.id);
    } else {
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      const hitEdge = findEdgeAt(wx, wy);
      if (hitEdge) selectEdge(hitEdge.id);
      else clearSelection();
    }
  }
};
viewportEl.addEventListener('pointerup', endPointer);
viewportEl.addEventListener('pointercancel', endPointer);

viewportEl.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = viewportEl.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const newZoom = Math.max(0.06, Math.min(3.5, state.zoom * (e.deltaY < 0 ? 1.12 : 0.89)));
  const ratio = newZoom / state.zoom;
  state.panX = mx - (mx - state.panX) * ratio;
  state.panY = my - (my - state.panY) * ratio;
  state.zoom = newZoom;
  requestRedraw();
}, { passive: false });

viewportEl.addEventListener('dblclick', (e) => {
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  const hitNode = findNodeAt(wx, wy);
  if (hitNode) {
    selectNode(hitNode.id);
    flyToNode(hitNode.id);
  } else {
    fitToScreen(true);
  }
});