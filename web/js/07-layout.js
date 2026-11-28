/* =========================================================================
   07-layout.js
   Авто-раскладка: радиусы узлов + 3 режима (orbits / clusters / layers)
   Оптимизировано под крупные репозитории (500+ файлов) без слипания
   ========================================================================= */

function computeNodeRadius(node) {
  const deg = node.inEdges.length + node.outEdges.length;
  return Math.min(24, Math.max(7.5, 8 + Math.sqrt(deg) * 2.4));
}

function getClusterGroupKey(dir, maxDepth) {
  if (!dir || dir === 'корень') return 'корень';
  const parts = dir.split('/').filter(Boolean);
  if (parts.length <= maxDepth) return parts.join('/');
  return parts.slice(0, maxDepth).join('/');
}

function computeAutoLayout(nodes) {
  const activeNodes = nodes.filter(n => state.activeCategories.has(n.category));
  activeNodes.forEach(n => { n.r = computeNodeRadius(n); });
  state.orbitRings = [];
  state.clusterMeta = [];
  if (activeNodes.length === 0) return;

  // =========================================================================
  // 1. КОНЦЕНТРИЧЕСКИЕ ОРБИТЫ ПО КАТЕГОРИЯМ
  // =========================================================================
  if (state.layoutMode === 'orbits') {
    const orderedCats = Object.keys(CATEGORIES).sort((a, b) => CATEGORIES[a].order - CATEGORIES[b].order);
    const buckets = {};
    orderedCats.forEach(c => { buckets[c] = []; });
    activeNodes.forEach(n => (buckets[n.category] || buckets.core).push(n));

    let currentRadius = 0;
    const ringGap = 84;
    const arcStep = 58;

    for (const cat of orderedCats) {
      const list = buckets[cat];
      if (!list || list.length === 0) continue;

      list.sort((a, b) =>
        (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length) ||
        a.path.localeCompare(b.path)
      );

      let idx = 0;
      if (currentRadius === 0 && list.length <= 6) {
        if (list.length === 1) {
          list[0].x = 0;
          list[0].y = 0;
          idx = 1;
          currentRadius = 110;
        } else {
          const r0 = 76;
          state.orbitRings.push({ r: r0, color: CATEGORIES[cat].color, label: CATEGORIES[cat].label.split(' ')[0] });
          list.forEach((n, i) => {
            const a = (i / list.length) * Math.PI * 2 - Math.PI / 2;
            n.x = Math.cos(a) * r0;
            n.y = Math.sin(a) * r0;
          });
          idx = list.length;
          currentRadius = r0 + ringGap + 36;
        }
      } else if (currentRadius === 0) {
        currentRadius = 115;
      }

      let firstSubRing = true;
      let subRingIndex = 0;
      while (idx < list.length) {
        const capacity = Math.max(8, Math.floor((2 * Math.PI * currentRadius) / arcStep));
        const slice = list.slice(idx, idx + capacity);
        if (firstSubRing) {
          state.orbitRings.push({ r: currentRadius, color: CATEGORIES[cat].color, label: CATEGORIES[cat].label.split(' ')[0] });
          firstSubRing = false;
        }
        const angleOffset = (subRingIndex % 2) * (Math.PI / Math.max(1, slice.length));
        slice.forEach((n, i) => {
          const a = (i / slice.length) * Math.PI * 2 - Math.PI / 2 + angleOffset;
          n.x = Math.cos(a) * currentRadius;
          n.y = Math.sin(a) * currentRadius;
        });
        idx += slice.length;
        subRingIndex++;
        currentRadius += ringGap;
      }
      currentRadius += 42;
    }
    return;
  }

  // =========================================================================
  // 2. СОЗВЕЗДИЯ ПО МОДУЛЯМ/ПАПКАМ (с авто-укрупнением для 500+ файлов)
  // =========================================================================
  if (state.layoutMode === 'clusters') {
    // Подбираем глубину группировки, чтобы не плодить 200 пустых пузырей по 1 файлу
    const rawDirs = new Set(activeNodes.map(n => n.dir || 'корень'));
    const maxDepth = rawDirs.size > 45 ? 2 : rawDirs.size > 24 ? 3 : 6;

    const dirMap = new Map();
    for (const n of activeNodes) {
      const groupKey = getClusterGroupKey(n.dir, maxDepth);
      if (!dirMap.has(groupKey)) dirMap.set(groupKey, []);
      dirMap.get(groupKey).push(n);
    }

    const clusters = Array.from(dirMap.entries())
      .map(([dir, list]) => {
        list.sort((a, b) =>
          (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length) ||
          a.name.localeCompare(b.name)
        );

        const spacing = 48;
        const localPos = list.map((n, i) => {
          if (i === 0) return { x: 0, y: 0 };
          const angle = i * 2.3999632; // золотой угол (филлотаксис)
          const dist = spacing * Math.sqrt(i);
          return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
        });

        const maxR = localPos.reduce((m, p) => Math.max(m, Math.hypot(p.x, p.y)), 0) + 58;

        // Выбираем доминирующую категорию внутри кластера для цвета ореола
        const catFreq = {};
        let dominantCat = list[0]?.category || 'core';
        let maxFreq = 0;
        for (const item of list) {
          catFreq[item.category] = (catFreq[item.category] || 0) + 1;
          if (catFreq[item.category] > maxFreq) {
            maxFreq = catFreq[item.category];
            dominantCat = item.category;
          }
        }

        return {
          dir,
          list,
          localPos,
          radius: maxR,
          color: (CATEGORIES[dominantCat] || CATEGORIES.core).color,
          cx: 0,
          cy: 0
        };
      })
      .sort((a, b) => b.list.length - a.list.length);

    // Плотное, но просторное размещение кластеров по спирали без пересечений
    const placed = [];
    const clusterGap = 72;

    for (const cl of clusters) {
      if (placed.length === 0) {
        cl.cx = 0;
        cl.cy = 0;
      } else {
        let angle = placed.length * 1.1;
        let dist = placed[0].radius + cl.radius + clusterGap;
        for (let step = 0; step < 3600; step++) {
          const cx = Math.cos(angle) * dist;
          const cy = Math.sin(angle) * dist;
          let overlaps = false;
          for (const p of placed) {
            const minDist = p.radius + cl.radius + clusterGap;
            if ((cx - p.cx) ** 2 + (cy - p.cy) ** 2 < minDist * minDist) {
              overlaps = true;
              break;
            }
          }
          if (!overlaps) {
            cl.cx = cx;
            cl.cy = cy;
            break;
          }
          angle += 0.28;
          dist += 8;
        }
      }

      placed.push(cl);
      cl.list.forEach((n, i) => {
        n.x = cl.cx + cl.localPos[i].x;
        n.y = cl.cy + cl.localPos[i].y;
      });

      state.clusterMeta.push({
        dir: cl.dir,
        cx: cl.cx,
        cy: cl.cy,
        r: cl.radius,
        color: cl.color,
        count: cl.list.length
      });
    }
    return;
  }

  // =========================================================================
  // 3. КОМПАКТНЫЕ СЛОИ (сетка по категориям с запасом под HUD-подписи)
  // =========================================================================
  const buckets = {};
  Object.keys(CATEGORIES).forEach(cat => { buckets[cat] = []; });
  activeNodes.forEach(n => (buckets[n.category] || buckets.core).push(n));

  const colGap = 135;
  const rowGap = 86;
  let colIndex = 0;
  const orderedCats = Object.keys(CATEGORIES).sort((a, b) => CATEGORIES[a].order - CATEGORIES[b].order);

  for (const cat of orderedCats) {
    const list = buckets[cat];
    if (!list || list.length === 0) continue;

    list.sort((a, b) =>
      (b.inEdges.length + b.outEdges.length) - (a.inEdges.length + a.outEdges.length) ||
      a.path.localeCompare(b.path)
    );

    const maxPerCol = Math.max(10, Math.min(22, Math.ceil(Math.sqrt(list.length) * 1.35)));
    const subCols = Math.ceil(list.length / maxPerCol);

    for (let sc = 0; sc < subCols; sc++) {
      const slice = list.slice(sc * maxPerCol, (sc + 1) * maxPerCol);
      const totalH = (slice.length - 1) * rowGap;
      slice.forEach((n, idx) => {
        n.x = colIndex * colGap;
        n.y = -totalH / 2 + idx * rowGap;
      });
      colIndex++;
    }
    colIndex += 0.9;
  }
}