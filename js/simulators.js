/* ═══════════════════════════════════════════════
   simulators.js — 3 interactive simulators for
   the Self-Supervised Learning section
═══════════════════════════════════════════════ */

'use strict';

/* ═══════════════════════════════════════════════
   SIMULADOR 1 — Predicción de Token Enmascarado
═══════════════════════════════════════════════ */
(function initMaskingSimulator() {
  const sentences = [
    {
      text: 'El {MASK} es el animal terrestre más rápido del mundo.',
      predictions: [
        { word: 'guepardo',   prob: 0.82 },
        { word: 'leopardo',   prob: 0.07 },
        { word: 'tigre',      prob: 0.05 },
        { word: 'caballo',    prob: 0.04 },
        { word: 'lobo',       prob: 0.02 }
      ]
    },
    {
      text: 'La Torre {MASK} es el monumento más famoso de Francia.',
      predictions: [
        { word: 'Eiffel',   prob: 0.91 },
        { word: 'de París', prob: 0.05 },
        { word: 'Penchée',  prob: 0.02 },
        { word: 'Agbar',    prob: 0.01 },
        { word: 'Iberica',  prob: 0.01 }
      ]
    },
    {
      text: 'Los científicos utilizaron el {MASK} para secuenciar el ADN humano.',
      predictions: [
        { word: 'microscopio',   prob: 0.41 },
        { word: 'secuenciador',  prob: 0.28 },
        { word: 'ordenador',     prob: 0.14 },
        { word: 'láser',         prob: 0.10 },
        { word: 'telescopio',    prob: 0.07 }
      ]
    },
    {
      text: 'El modelo de lenguaje predice la siguiente {MASK} a partir del contexto anterior.',
      predictions: [
        { word: 'palabra',    prob: 0.75 },
        { word: 'frase',      prob: 0.12 },
        { word: 'oración',    prob: 0.08 },
        { word: 'respuesta',  prob: 0.03 },
        { word: 'secuencia',  prob: 0.02 }
      ]
    },
    {
      text: 'El agua hierve a 100 grados {MASK} a nivel del mar.',
      predictions: [
        { word: 'Celsius',     prob: 0.88 },
        { word: 'centígrados', prob: 0.07 },
        { word: 'Fahrenheit',  prob: 0.03 },
        { word: 'Kelvin',      prob: 0.02 }
      ]
    }
  ];

  let currentIdx = 0;

  const displayEl = document.getElementById('sentenceDisplay');
  const guessInput = document.getElementById('maskGuess');
  const revealBtn  = document.getElementById('btnReveal');
  const nextBtn    = document.getElementById('btnNextSentence');
  const chartEl    = document.getElementById('probabilitiesChart');
  const explEl     = document.getElementById('maskingExplanation');

  if (!displayEl) return;

  function renderSentence() {
    const s = sentences[currentIdx];
    displayEl.innerHTML = s.text.replace('{MASK}', '<span class="mask-token">[MASK]</span>');
    chartEl.style.display = 'none';
    chartEl.innerHTML = '';
    explEl.style.display = 'none';
    guessInput.value = '';
    guessInput.disabled = false;
    revealBtn.disabled = false;
  }

  function renderChart(userGuess) {
    const s = sentences[currentIdx];
    chartEl.style.display = 'block';
    chartEl.innerHTML = '<p style="font-size:0.8rem;color:var(--text3);margin-bottom:12px;">Probabilidades del modelo (simuladas):</p>';

    const preds = [...s.predictions];
    const userInList = preds.find(p => p.word.toLowerCase() === userGuess.toLowerCase());

    // Always show user guess row first if not in list
    if (userGuess && !userInList) {
      const userRow = createProbRow(userGuess, 0, true);
      chartEl.appendChild(userRow);
    }

    preds.forEach((p, i) => {
      const isUser = p.word.toLowerCase() === userGuess.toLowerCase();
      const isTop  = i === 0;
      const row = createProbRow(p.word, p.prob, isUser, isTop);
      chartEl.appendChild(row);
    });

    // Animate bars
    requestAnimationFrame(() => {
      chartEl.querySelectorAll('.prob-bar').forEach(bar => {
        bar.style.width = bar.dataset.target;
      });
    });

    explEl.style.display = 'block';
  }

  function createProbRow(word, prob, isUser = false, isTop = false) {
    const row = document.createElement('div');
    row.className = 'prob-row';

    const label = document.createElement('div');
    label.className = 'prob-word';
    label.textContent = word + (isUser ? ' (tú)' : '');
    if (isUser) label.style.color = 'var(--gold)';

    const wrap = document.createElement('div');
    wrap.className = 'prob-bar-wrap';

    const bar = document.createElement('div');
    bar.className = 'prob-bar' + (isUser ? ' user-bar' : '') + (isTop ? ' top-bar' : '');
    const pctStr = Math.round(prob * 100) + '%';
    bar.style.width = '0%';
    bar.dataset.target = pctStr;

    const val = document.createElement('span');
    val.className = 'prob-val';
    val.textContent = prob > 0 ? pctStr : 'no previsto';

    bar.appendChild(val);
    wrap.appendChild(bar);
    row.appendChild(label);
    row.appendChild(wrap);
    return row;
  }

  revealBtn.addEventListener('click', () => {
    const guess = guessInput.value.trim();
    renderChart(guess || '(sin respuesta)');
    guessInput.disabled = true;
    revealBtn.disabled = true;
  });

  nextBtn.addEventListener('click', () => {
    currentIdx = (currentIdx + 1) % sentences.length;
    renderSentence();
  });

  guessInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') revealBtn.click();
  });

  renderSentence();
})();


/* ═══════════════════════════════════════════════
   SIMULADOR 2 — Aprendizaje Contrastivo 2D
═══════════════════════════════════════════════ */
(function initContrastiveSimulator() {
  const canvas = document.getElementById('contrastiveCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const W = canvas.width;
  const H = canvas.height;

  // 3 classes × 3 points each
  const CLASSES = [
    { name: 'Perros', color: '#6366f1', light: '#a5b4fc', target: { x: W * 0.25, y: H * 0.3 } },
    { name: 'Gatos',  color: '#f59e0b', light: '#fcd34d', target: { x: W * 0.72, y: H * 0.28 } },
    { name: 'Pájaros',color: '#10b981', light: '#6ee7b7', target: { x: W * 0.5,  y: H * 0.75 } }
  ];

  const POINTS_PER_CLASS = 4;

  let points = [];
  let animating = false;
  let trained = false;

  function randomScattered() {
    points = [];
    CLASSES.forEach((cls, ci) => {
      for (let i = 0; i < POINTS_PER_CLASS; i++) {
        points.push({
          x: 50 + Math.random() * (W - 100),
          y: 50 + Math.random() * (H - 100),
          classIdx: ci,
          radius: 10 + Math.random() * 4,
          label: ci === 0 ? '🐕' : ci === 1 ? '🐈' : '🐦',
          vx: 0, vy: 0
        });
      }
    });
  }

  function clusteredAroundTargets() {
    points.forEach(p => {
      const cls = CLASSES[p.classIdx];
      p.x = cls.target.x + (Math.random() - 0.5) * 55;
      p.y = cls.target.y + (Math.random() - 0.5) * 55;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Grid lines (subtle)
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    if (trained) {
      // Draw cluster rings
      CLASSES.forEach(cls => {
        ctx.beginPath();
        ctx.arc(cls.target.x, cls.target.y, 70, 0, Math.PI * 2);
        ctx.strokeStyle = cls.color + '33';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Label
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillStyle = cls.color;
        ctx.textAlign = 'center';
        ctx.fillText(cls.name, cls.target.x, cls.target.y + 90);
      });

      // Draw repulsion lines between different-class centroids
      for (let a = 0; a < CLASSES.length; a++) {
        for (let b = a + 1; b < CLASSES.length; b++) {
          const ca = CLASSES[a], cb = CLASSES[b];
          ctx.beginPath();
          ctx.moveTo(ca.target.x, ca.target.y);
          ctx.lineTo(cb.target.x, cb.target.y);
          ctx.strokeStyle = 'rgba(239,68,68,0.2)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 6]);
          ctx.stroke();
          ctx.setLineDash([]);

          // Midpoint label
          const mx = (ca.target.x + cb.target.x) / 2;
          const my = (ca.target.y + cb.target.y) / 2;
          ctx.font = '10px Inter, sans-serif';
          ctx.fillStyle = 'rgba(239,68,68,0.7)';
          ctx.textAlign = 'center';
          ctx.fillText('↔ alejar', mx, my - 4);
        }
      }
    }

    // Draw same-class connections
    for (let ci = 0; ci < CLASSES.length; ci++) {
      const cls = CLASSES[ci];
      const classPts = points.filter(p => p.classIdx === ci);
      for (let a = 0; a < classPts.length; a++) {
        for (let b = a + 1; b < classPts.length; b++) {
          ctx.beginPath();
          ctx.moveTo(classPts[a].x, classPts[a].y);
          ctx.lineTo(classPts[b].x, classPts[b].y);
          ctx.strokeStyle = cls.color + '55';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }

    // Draw points
    points.forEach(p => {
      const cls = CLASSES[p.classIdx];
      // Shadow
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 4, 0, Math.PI * 2);
      ctx.fillStyle = cls.color + '22';
      ctx.fill();

      // Main circle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = cls.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Emoji label
      ctx.font = `${p.radius + 3}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, p.x, p.y);
    });

    ctx.textBaseline = 'alphabetic';
  }

  function animateToTargets(onDone) {
    const duration = 1800;
    const start = performance.now();

    const startPositions = points.map(p => ({ x: p.x, y: p.y }));
    const endPositions = points.map(p => {
      const cls = CLASSES[p.classIdx];
      return {
        x: cls.target.x + (Math.random() - 0.5) * 50,
        y: cls.target.y + (Math.random() - 0.5) * 50
      };
    });

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const ease = easeInOutCubic(t);

      points.forEach((p, i) => {
        p.x = startPositions[i].x + (endPositions[i].x - startPositions[i].x) * ease;
        p.y = startPositions[i].y + (endPositions[i].y - startPositions[i].y) * ease;
      });

      draw();
      if (t < 1) requestAnimationFrame(step);
      else { animating = false; onDone && onDone(); }
    }

    requestAnimationFrame(step);
  }

  const statusEl  = document.getElementById('contrastiveStatus');
  const trainBtn  = document.getElementById('btnTrain');
  const shuffleBtn = document.getElementById('btnShuffle');
  const resetBtn  = document.getElementById('btnReset');
  const explEl    = document.getElementById('contrastiveExplanation');

  function reset() {
    trained = false;
    randomScattered();
    draw();
    statusEl.textContent = 'Estado: Embeddings iniciales desordenados. Presiona "Simular entrenamiento".';
    trainBtn.disabled = false;
    trainBtn.textContent = '▶ Simular entrenamiento contrastivo';
    if (explEl) explEl.style.display = 'none';
  }

  shuffleBtn?.addEventListener('click', () => {
    if (animating) return;
    reset();
  });

  trainBtn?.addEventListener('click', () => {
    if (animating) return;
    animating = true;
    trained = false;
    trainBtn.disabled = true;
    trainBtn.textContent = '⏳ Entrenando...';
    statusEl.textContent = 'Estado: Aplicando pérdida contrastiva — acercando vistas positivas, alejando negativas...';

    animateToTargets(() => {
      trained = true;
      draw();
      statusEl.textContent = '✅ Entrenamiento completo. Los embeddings de la misma clase se agruparon y los de clases distintas se separaron.';
      trainBtn.textContent = '✅ Entrenamiento completado';
      if (explEl) explEl.style.display = 'block';
    });
  });

  resetBtn?.addEventListener('click', () => {
    if (animating) return;
    reset();
  });

  reset();
})();


/* ═══════════════════════════════════════════════
   SIMULADOR 3 — Jigsaw Puzzle Pretext Task
═══════════════════════════════════════════════ */
(function initJigsawSimulator() {
  const grid = document.getElementById('jigsawGrid');
  const target = document.getElementById('jigsawTarget');
  const movesEl = document.getElementById('jigsawMoves');
  const statusEl = document.getElementById('jigsawStatus');
  const successEl = document.getElementById('jigsawSuccess');
  const explEl = document.getElementById('jigsawExplanation');
  const shuffleBtn = document.getElementById('btnShuffleJigsaw');
  const solveBtn = document.getElementById('btnSolveJigsaw');

  if (!grid) return;

  // 3x3 tiles representing a simple "image" (city skyline with colors)
  const TILES = [
    { id: 0, bg: '#1e40af', emoji: '☁️', label: 'Cielo izq.' },
    { id: 1, bg: '#1d4ed8', emoji: '🌤️', label: 'Cielo centro' },
    { id: 2, bg: '#1e40af', emoji: '☁️', label: 'Cielo der.' },
    { id: 3, bg: '#374151', emoji: '🏢', label: 'Edificio izq.' },
    { id: 4, bg: '#6b7280', emoji: '🌆', label: 'Centro ciudad' },
    { id: 5, bg: '#374151', emoji: '🏛️', label: 'Edificio der.' },
    { id: 6, bg: '#065f46', emoji: '🌳', label: 'Árbol izq.' },
    { id: 7, bg: '#059669', emoji: '🌿', label: 'Parque' },
    { id: 8, bg: '#065f46', emoji: '🌳', label: 'Árbol der.' }
  ];

  const SOLUTION = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let current = [...SOLUTION];
  let selectedIdx = null;
  let moves = 0;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderGrid() {
    grid.innerHTML = '';
    current.forEach((tileId, pos) => {
      const tile = TILES[tileId];
      const cell = document.createElement('div');
      cell.className = 'jigsaw-cell';
      cell.style.background = tile.bg;
      cell.textContent = tile.emoji;
      cell.title = tile.label;
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-label', `Posición ${pos + 1}: ${tile.label}`);
      cell.dataset.pos = pos;

      if (pos === selectedIdx) cell.classList.add('selected');

      cell.addEventListener('click', () => handleCellClick(pos));
      grid.appendChild(cell);
    });
  }

  function renderTarget() {
    target.innerHTML = '';
    SOLUTION.forEach(tileId => {
      const tile = TILES[tileId];
      const cell = document.createElement('div');
      cell.className = 'target-cell';
      cell.style.background = tile.bg;
      cell.textContent = tile.emoji;
      cell.title = tile.label;
      target.appendChild(cell);
    });
  }

  function handleCellClick(pos) {
    if (successEl.style.display === 'flex') return;

    if (selectedIdx === null) {
      selectedIdx = pos;
    } else if (selectedIdx === pos) {
      selectedIdx = null;
    } else {
      // Swap
      [current[selectedIdx], current[pos]] = [current[pos], current[selectedIdx]];
      moves++;
      if (movesEl) movesEl.textContent = `Movimientos: ${moves}`;
      selectedIdx = null;
      checkSolution();
    }
    renderGrid();
  }

  function checkSolution() {
    const solved = current.every((id, i) => id === SOLUTION[i]);
    if (solved) {
      if (statusEl) statusEl.textContent = '¡Puzzle completado!';
      successEl.style.display = 'block';
      if (explEl) explEl.style.display = 'block';
    }
  }

  function doShuffle() {
    current = shuffle(SOLUTION);
    // Make sure it's actually shuffled
    while (current.every((id, i) => id === SOLUTION[i])) {
      current = shuffle(SOLUTION);
    }
    selectedIdx = null;
    moves = 0;
    if (movesEl) movesEl.textContent = 'Movimientos: 0';
    if (statusEl) statusEl.textContent = 'Reordena los parches para completar la imagen';
    if (successEl) successEl.style.display = 'none';
    if (explEl) explEl.style.display = 'none';
    renderGrid();
  }

  shuffleBtn?.addEventListener('click', doShuffle);
  solveBtn?.addEventListener('click', () => {
    current = [...SOLUTION];
    selectedIdx = null;
    if (statusEl) statusEl.textContent = '¡Así se ve la solución!';
    successEl.style.display = 'block';
    if (explEl) explEl.style.display = 'block';
    renderGrid();
  });

  renderTarget();
  doShuffle();
})();
