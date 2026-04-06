/* ============================================================
   C-LOGIC VISUALIZER — script.js
   Vanilla JS: Sorting Lab + Pointer Sandbox
   ============================================================ */

"use strict";

/* ─────────────────────────────────────────────
   UTILITY
───────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ─────────────────────────────────────────────
   TAB NAVIGATION
───────────────────────────────────────────── */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $('tab-' + btn.dataset.tab).classList.add('active');

    if (btn.dataset.tab === 'pointer') initPointerTab();
  });
});

/* ══════════════════════════════════════════════
   ▌ SORTING LAB
══════════════════════════════════════════════ */

// ── State ──
const Sort = {
  array:       [],
  steps:       [],    // pre-computed animation steps
  stepIdx:     0,
  running:     false,
  sorted:      new Set(),
  comparisons: 0,
  swaps:       0,
  algo:        'bubble',
};

// ── C Code Definitions ──
const CODE = {
  bubble: [
    { text: `<span class="kw">void</span> <span class="fn">bubble_sort</span>(<span class="type">int</span> <span class="var">arr</span>[], <span class="type">int</span> <span class="var">n</span>) {`, line: 1 },
    { text: `    <span class="type">int</span> <span class="var">i</span>, <span class="var">j</span>, <span class="var">temp</span>;`,             line: 2 },
    { text: `    <span class="kw">for</span> (<span class="var">i</span> <span class="op">=</span> <span class="num">0</span>; <span class="var">i</span> <span class="op">&lt;</span> <span class="var">n</span><span class="op">-</span><span class="num">1</span>; <span class="var">i</span><span class="op">++</span>) {`, line: 3 },
    { text: `        <span class="kw">for</span> (<span class="var">j</span> <span class="op">=</span> <span class="num">0</span>; <span class="var">j</span> <span class="op">&lt;</span> <span class="var">n</span><span class="op">-</span><span class="var">i</span><span class="op">-</span><span class="num">1</span>; <span class="var">j</span><span class="op">++</span>) {`, line: 4 },
    { text: `            <span class="cmt">// Compare adjacent elements</span>`, line: 5 },
    { text: `            <span class="kw">if</span> (<span class="var">arr</span>[<span class="var">j</span>] <span class="op">&gt;</span> <span class="var">arr</span>[<span class="var">j</span><span class="op">+</span><span class="num">1</span>]) {`, line: 6 },
    { text: `                <span class="var">temp</span>       <span class="op">=</span> <span class="var">arr</span>[<span class="var">j</span>];`, line: 7 },
    { text: `                <span class="var">arr</span>[<span class="var">j</span>]   <span class="op">=</span> <span class="var">arr</span>[<span class="var">j</span><span class="op">+</span><span class="num">1</span>];`, line: 8 },
    { text: `                <span class="var">arr</span>[<span class="var">j</span><span class="op">+</span><span class="num">1</span>] <span class="op">=</span> <span class="var">temp</span>;`, line: 9 },
    { text: `            }`,          line: 10 },
    { text: `        }`,              line: 11 },
    { text: `    }`,                  line: 12 },
    { text: `}`,                      line: 13 },
  ],
  selection: [
    { text: `<span class="kw">void</span> <span class="fn">selection_sort</span>(<span class="type">int</span> <span class="var">arr</span>[], <span class="type">int</span> <span class="var">n</span>) {`, line: 1 },
    { text: `    <span class="type">int</span> <span class="var">i</span>, <span class="var">j</span>, <span class="var">min_idx</span>;`,             line: 2 },
    { text: `    <span class="kw">for</span> (<span class="var">i</span> <span class="op">=</span> <span class="num">0</span>; <span class="var">i</span> <span class="op">&lt;</span> <span class="var">n</span><span class="op">-</span><span class="num">1</span>; <span class="var">i</span><span class="op">++</span>) {`, line: 3 },
    { text: `        <span class="var">min_idx</span> <span class="op">=</span> <span class="var">i</span>;  <span class="cmt">// Assume first is min</span>`, line: 4 },
    { text: `        <span class="kw">for</span> (<span class="var">j</span> <span class="op">=</span> <span class="var">i</span><span class="op">+</span><span class="num">1</span>; <span class="var">j</span> <span class="op">&lt;</span> <span class="var">n</span>; <span class="var">j</span><span class="op">++</span>) {`, line: 5 },
    { text: `            <span class="kw">if</span> (<span class="var">arr</span>[<span class="var">j</span>] <span class="op">&lt;</span> <span class="var">arr</span>[<span class="var">min_idx</span>]) {`, line: 6 },
    { text: `                <span class="var">min_idx</span> <span class="op">=</span> <span class="var">j</span>;  <span class="cmt">// New minimum found</span>`, line: 7 },
    { text: `            }`,          line: 8 },
    { text: `        }`,              line: 9 },
    { text: `        <span class="cmt">// Swap arr[i] and arr[min_idx]</span>`, line: 10 },
    { text: `        <span class="type">int</span> <span class="var">temp</span>       <span class="op">=</span> <span class="var">arr</span>[<span class="var">i</span>];`, line: 11 },
    { text: `        <span class="var">arr</span>[<span class="var">i</span>]       <span class="op">=</span> <span class="var">arr</span>[<span class="var">min_idx</span>];`, line: 12 },
    { text: `        <span class="var">arr</span>[<span class="var">min_idx</span>] <span class="op">=</span> <span class="var">temp</span>;`, line: 13 },
    { text: `    }`,                  line: 14 },
    { text: `}`,                      line: 15 },
  ],
};

// ── Render Code Block ──
function renderCode(algo) {
  const lines = CODE[algo];
  $('code-title').textContent = algo === 'bubble' ? 'bubble_sort.c' : 'selection_sort.c';
  const container = $('code-lines');
  container.innerHTML = '';
  lines.forEach((l, i) => {
    const span = document.createElement('span');
    span.className = 'code-line';
    span.id = `cl-${i}`;
    span.innerHTML = `<span class="ln">${l.line}</span>${l.text}`;
    container.appendChild(span);
  });
}

function highlightLine(lineIdx, mode = 'active') {
  document.querySelectorAll('.code-line').forEach(el => {
    el.classList.remove('active', 'compare-hl');
  });
  if (lineIdx !== null && lineIdx >= 0) {
    const el = $(`cl-${lineIdx}`);
    if (el) {
      el.classList.add(mode === 'compare' ? 'compare-hl' : 'active');
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

// ── Array Generation ──
function generateArray() {
  const n = parseInt($('array-size').value);
  Sort.array = Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);
  Sort.sorted = new Set();
  Sort.comparisons = 0;
  Sort.swaps = 0;
  Sort.steps = [];
  Sort.stepIdx = 0;
  Sort.running = false;
  renderBars();
  updateStats();
  setStatus('Array generated. Press <strong>▶ Auto Run</strong> or <strong>Step →</strong> to start.');
  highlightLine(null);
  preComputeSteps();
}

function renderBars(states = {}) {
  const container = $('bars-container');
  const idxRow = $('indices-row');
  const maxVal = Math.max(...Sort.array);
  container.innerHTML = '';
  idxRow.innerHTML = '';

  Sort.array.forEach((val, i) => {
    // Bar
    const bar = document.createElement('div');
    bar.className = 'bar';
    const pct = (val / maxVal) * 85 + 10;
    bar.style.height = pct + '%';

    if (Sort.sorted.has(i)) bar.classList.add('sorted');
    else if (states[i]) bar.classList.add(states[i]);
    else bar.classList.add('default');

    const label = document.createElement('span');
    label.className = 'bar-val';
    label.textContent = val;
    bar.appendChild(label);
    container.appendChild(bar);

    // Index label
    const idx = document.createElement('div');
    idx.className = 'index-label';
    idx.textContent = i;
    idxRow.appendChild(idx);
  });
}

function updateStats() {
  $('stat-comp').textContent = Sort.comparisons;
  $('stat-swap').textContent = Sort.swaps;
}

function setStatus(msg) {
  $('status-msg').innerHTML = msg;
}

// ── Pre-compute Animation Steps ──
function preComputeSteps() {
  const arr = [...Sort.array];
  const steps = [];
  const n = arr.length;

  if (Sort.algo === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        steps.push({ type: 'compare', i: j, j: j + 1, codeLine: 5, msg: `Comparing arr[${j}]=${arr[j]} and arr[${j+1}]=${arr[j+1]}` });
        if (arr[j] > arr[j + 1]) {
          steps.push({ type: 'swap', i: j, j: j + 1, codeLine: 8, msg: `Swapping arr[${j}]=${arr[j]} ↔ arr[${j+1}]=${arr[j+1]}` });
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        }
      }
      steps.push({ type: 'sorted', idx: n - 1 - i, codeLine: 11, msg: `Element at index ${n-1-i} is now sorted.` });
    }
    steps.push({ type: 'sorted', idx: 0, codeLine: 12, msg: 'Array is fully sorted!' });
    steps.push({ type: 'done', msg: '✅ Bubble Sort complete!' });
  }

  else if (Sort.algo === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      steps.push({ type: 'pivot', idx: i, codeLine: 3, msg: `Pass ${i+1}: Assuming arr[${i}]=${arr[i]} is minimum.` });
      for (let j = i + 1; j < n; j++) {
        steps.push({ type: 'compare', i: j, j: minIdx, codeLine: 5, msg: `Comparing arr[${j}]=${arr[j]} with current min arr[${minIdx}]=${arr[minIdx]}` });
        if (arr[j] < arr[minIdx]) {
          steps.push({ type: 'newmin', idx: j, old: minIdx, codeLine: 6, msg: `New minimum found: arr[${j}]=${arr[j]}` });
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        steps.push({ type: 'swap', i: i, j: minIdx, codeLine: 11, msg: `Swapping arr[${i}]=${arr[i]} ↔ arr[${minIdx}]=${arr[minIdx]}` });
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      }
      steps.push({ type: 'sorted', idx: i, codeLine: 13, msg: `arr[${i}]=${arr[i]} is now in its sorted position.` });
    }
    steps.push({ type: 'sorted', idx: n - 1, codeLine: 14, msg: 'Last element is in place.' });
    steps.push({ type: 'done', msg: '✅ Selection Sort complete!' });
  }

  Sort.steps = steps;
}

// ── Apply one step to the visual ──
function applyStep(step) {
  const barStates = {};

  Sort.comparisons = (Sort.comparisons || 0);
  Sort.swaps = (Sort.swaps || 0);

  if (step.type === 'compare') {
    barStates[step.i] = 'comparing';
    barStates[step.j] = 'comparing';
    Sort.comparisons++;
    highlightLine(step.codeLine - 1, 'compare');
  }
  else if (step.type === 'pivot') {
    barStates[step.idx] = 'pivot';
    highlightLine(step.codeLine - 1);
  }
  else if (step.type === 'newmin') {
    barStates[step.idx] = 'pivot';
    barStates[step.old] = 'comparing';
    highlightLine(step.codeLine - 1);
  }
  else if (step.type === 'swap') {
    [Sort.array[step.i], Sort.array[step.j]] = [Sort.array[step.j], Sort.array[step.i]];
    barStates[step.i] = 'swapping';
    barStates[step.j] = 'swapping';
    Sort.swaps++;
    highlightLine(step.codeLine - 1);
  }
  else if (step.type === 'sorted') {
    Sort.sorted.add(step.idx);
    highlightLine(step.codeLine - 1);
  }
  else if (step.type === 'done') {
    // Mark all sorted
    Sort.array.forEach((_, i) => Sort.sorted.add(i));
    highlightLine(null);
    disableBtn('btn-step', true);
    disableBtn('btn-auto', true);
  }

  renderBars(barStates);
  updateStats();
  if (step.msg) setStatus(step.msg);
}

function disableBtn(id, val) {
  $(id).disabled = val;
}

// ── Step Button ──
$('btn-step').addEventListener('click', () => {
  if (!Sort.steps.length) { setStatus('Generate an array first!'); return; }
  if (Sort.stepIdx >= Sort.steps.length) {
    setStatus('Sorting complete! Generate a new array to try again.'); return;
  }
  applyStep(Sort.steps[Sort.stepIdx]);
  Sort.stepIdx++;
});

// ── Auto Run ──
let autoInterval = null;

$('btn-auto').addEventListener('click', async () => {
  if (!Sort.steps.length) { setStatus('Generate an array first!'); return; }
  if (Sort.running) { Sort.running = false; $('btn-auto').textContent = '▶ Auto Run'; return; }

  Sort.running = true;
  $('btn-auto').textContent = '⏸ Pause';
  disableBtn('btn-step', true);

  while (Sort.stepIdx < Sort.steps.length && Sort.running) {
    applyStep(Sort.steps[Sort.stepIdx]);
    Sort.stepIdx++;
    const speed = parseInt($('speed-slider').value);
    await sleep(Math.round(1100 - speed * 100));
  }

  Sort.running = false;
  $('btn-auto').textContent = '▶ Auto Run';
  disableBtn('btn-step', false);
});

// ── Reset ──
$('btn-reset').addEventListener('click', () => {
  Sort.running = false;
  $('btn-auto').textContent = '▶ Auto Run';
  disableBtn('btn-step', false);
  disableBtn('btn-auto', false);
  generateArray();
});

// ── Generate button ──
$('btn-generate').addEventListener('click', () => {
  Sort.running = false;
  $('btn-auto').textContent = '▶ Auto Run';
  disableBtn('btn-step', false);
  disableBtn('btn-auto', false);
  generateArray();
});

// ── Array size slider ──
$('array-size').addEventListener('input', function () {
  $('size-display').textContent = this.value;
});

// ── Speed slider ──
$('speed-slider').addEventListener('input', function () {
  $('speed-display').textContent = this.value;
});

// ── Algorithm buttons ──
document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    Sort.algo = btn.dataset.algo;
    Sort.running = false;
    $('btn-auto').textContent = '▶ Auto Run';
    disableBtn('btn-step', false);
    disableBtn('btn-auto', false);
    renderCode(Sort.algo);
    generateArray();
  });
});

/* ══════════════════════════════════════════════
   ▌ POINTER SANDBOX
══════════════════════════════════════════════ */

const PTR_CODE = [
  { text: `<span class="kw">#include</span> <span class="str">&lt;stdio.h&gt;</span>`,                      line: 1 },
  { text: ``,                                                                                              line: 2 },
  { text: `<span class="type">int</span> <span class="fn">main</span>() {`,                              line: 3 },
  { text: `    <span class="type">int</span>  <span class="var">a</span> <span class="op">=</span> <span class="num">10</span>;    <span class="cmt">// Variable a at 0x1000</span>`, line: 4 },
  { text: `    <span class="type">int</span>  <span class="var">b</span> <span class="op">=</span> <span class="num">20</span>;    <span class="cmt">// Variable b at 0x1004</span>`, line: 5 },
  { text: `    <span class="type">int</span>  <span class="var">c</span> <span class="op">=</span> <span class="num">30</span>;    <span class="cmt">// Variable c at 0x1008</span>`, line: 6 },
  { text: ``,                                                                                              line: 7 },
  { text: `    <span class="type">int</span> <span class="op">*</span><span class="var">ptr</span> <span class="op">=</span> <span class="op">&amp;</span><span class="var">a</span>; <span class="cmt">// ptr points to a</span>`, line: 8 },
  { text: `    <span class="fn">printf</span>(<span class="str">"*ptr = %d\\n"</span>, <span class="op">*</span><span class="var">ptr</span>); <span class="cmt">// 10</span>`, line: 9 },
  { text: ``,                                                                                              line: 10 },
  { text: `    <span class="var">ptr</span> <span class="op">=</span> <span class="op">&amp;</span><span class="var">b</span>;      <span class="cmt">// ptr now points to b</span>`, line: 11 },
  { text: `    <span class="fn">printf</span>(<span class="str">"*ptr = %d\\n"</span>, <span class="op">*</span><span class="var">ptr</span>); <span class="cmt">// 20</span>`, line: 12 },
  { text: ``,                                                                                              line: 13 },
  { text: `    <span class="var">ptr</span> <span class="op">=</span> <span class="op">&amp;</span><span class="var">c</span>;      <span class="cmt">// ptr now points to c</span>`, line: 14 },
  { text: `    <span class="fn">printf</span>(<span class="str">"*ptr = %d\\n"</span>, <span class="op">*</span><span class="var">ptr</span>); <span class="cmt">// 30</span>`, line: 15 },
  { text: ``,                                                                                              line: 16 },
  { text: `    <span class="kw">return</span> <span class="num">0</span>;`,                                                     line: 17 },
  { text: `}`,                                                                                             line: 18 },
];

const PTR_STEPS = [
  {
    target: 'a', codeLine: 3,
    desc: `<span class="cyan">int a = 10</span> is declared. The compiler reserves memory at address <span class="yell">0x1000</span> and stores the value <span class="yell">10</span>.`
  },
  {
    target: 'a', codeLine: 4,
    desc: `<span class="cyan">int b = 20</span> goes to <span class="yell">0x1004</span>. <span class="cyan">int c = 30</span> goes to <span class="yell">0x1008</span>. Each int is 4 bytes apart.`
  },
  {
    target: 'a', codeLine: 7,
    desc: `<span class="purp">int *ptr = &a</span> — We declare a <em>pointer</em> named <span class="purp">ptr</span>. The <span class="cyan">&</span> operator gives the address of <span class="cyan">a</span>. So <span class="purp">ptr</span> = <span class="yell">0x1000</span>.`
  },
  {
    target: 'a', codeLine: 8,
    desc: `Dereferencing: <span class="cyan">*ptr</span> means "go to address <span class="yell">0x1000</span> and read the value there." Result: <span class="yell">10</span>. The arrow shows where ptr <em>points</em>.`
  },
  {
    target: 'b', codeLine: 10,
    desc: `<span class="purp">ptr = &b</span> — We reassign ptr to hold the address of <span class="cyan">b</span> (<span class="yell">0x1004</span>). The arrow moves! ptr itself lives at <span class="yell">0x2000</span> but now stores <span class="yell">0x1004</span>.`
  },
  {
    target: 'b', codeLine: 11,
    desc: `Now <span class="cyan">*ptr</span> = <span class="yell">20</span> because ptr points to <span class="cyan">b</span>. Dereferencing follows the arrow to its destination.`
  },
  {
    target: 'c', codeLine: 13,
    desc: `<span class="purp">ptr = &c</span> — ptr now holds <span class="yell">0x1008</span>. The arrow moves again to point at <span class="cyan">c</span>.`
  },
  {
    target: 'c', codeLine: 14,
    desc: `<span class="cyan">*ptr</span> = <span class="yell">30</span>. Pointers are powerful because they let us work with <em>any</em> variable through a single pointer — just change where it points!`
  },
  {
    target: 'a', codeLine: 16,
    desc: `✅ <strong>Summary:</strong> A pointer stores a memory <em>address</em>. Use <span class="cyan">&var</span> to get the address. Use <span class="cyan">*ptr</span> to read the value at that address. Click the buttons above to point ptr at different variables.`
  },
];

let ptrStepIdx = 0;

function renderPtrCode() {
  const container = $('ptr-code-lines');
  container.innerHTML = '';
  PTR_CODE.forEach((l, i) => {
    const span = document.createElement('span');
    span.className = 'code-line';
    span.id = `ptr-cl-${i}`;
    span.innerHTML = `<span class="ln">${l.line}</span>${l.text}`;
    container.appendChild(span);
  });
}

function highlightPtrLine(lineIdx) {
  document.querySelectorAll('#ptr-code-lines .code-line').forEach(el => {
    el.classList.remove('active', 'compare-hl');
  });
  if (lineIdx !== null && lineIdx >= 0) {
    const el = $(`ptr-cl-${lineIdx}`);
    if (el) {
      el.classList.add('active');
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

const VAR_DATA = {
  a: { addr: '0x1000', val: 10 },
  b: { addr: '0x1004', val: 20 },
  c: { addr: '0x1008', val: 30 },
};

let currentTarget = 'a';

function pointTo(target, animate = true) {
  currentTarget = target;
  const data = VAR_DATA[target];

  // Update pointer cell
  $('val-ptr').textContent = data.addr;
  $('deref-val').textContent = data.val;

  // Update explainer
  $('ex-addr').textContent = data.addr;
  $('ex-val').textContent = data.val;

  // Highlight active var cell
  ['a', 'b', 'c'].forEach(k => {
    $(`cell-${k}`).classList.toggle('targeted', k === target);
  });

  // Update target buttons
  document.querySelectorAll('.ptr-target-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === target);
  });

  // Draw arrow after small delay so DOM settles
  if (animate) setTimeout(drawArrow, 30);
}

function drawArrow() {
  const svg   = $('arrow-svg');
  const path  = $('ptr-arrow');
  const arena = $('memory-arena');

  const ptrCell  = $('cell-ptr');
  const tgtCell  = $(`cell-${currentTarget}`);
  const svgRect  = svg.getBoundingClientRect();

  const pRect = ptrCell.getBoundingClientRect();
  const tRect = tgtCell.getBoundingClientRect();

  // Start from left edge of pointer cell, vertically centered
  const sx = pRect.left - svgRect.left;
  const sy = pRect.top + pRect.height / 2 - svgRect.top;

  // End at right edge of target cell, vertically centered
  const ex = tRect.right - svgRect.left;
  const ey = tRect.top + tRect.height / 2 - svgRect.top;

  // Bezier curve
  const mx = (sx + ex) / 2;
  const d  = `M ${sx} ${sy} C ${sx - 60} ${sy}, ${ex + 60} ${ey}, ${ex} ${ey}`;
  path.setAttribute('d', d);
}

function initPointerTab() {
  renderPtrCode();
  pointTo('a', false);
  setTimeout(drawArrow, 80);

  // Pointer target buttons
  document.querySelectorAll('.ptr-target-btn').forEach(btn => {
    btn.onclick = () => {
      pointTo(btn.dataset.target);
      // Find closest step for this target and highlight
      const codeMap = { a: 7, b: 10, c: 13 };
      highlightPtrLine(codeMap[btn.dataset.target]);
    };
  });

  // Step button
  $('ptr-step-btn').onclick = () => {
    if (ptrStepIdx >= PTR_STEPS.length) {
      ptrStepIdx = 0;
    }
    const step = PTR_STEPS[ptrStepIdx];
    pointTo(step.target);
    highlightPtrLine(step.codeLine - 1);
    $('ptr-step-desc').innerHTML = step.desc;
    ptrStepIdx++;
    if (ptrStepIdx >= PTR_STEPS.length) {
      $('ptr-step-btn').textContent = '↺ Restart';
    } else {
      $('ptr-step-btn').textContent = 'Next Step →';
    }
  };

  // Reset button
  $('ptr-reset-btn').onclick = () => {
    ptrStepIdx = 0;
    pointTo('a');
    highlightPtrLine(null);
    $('ptr-step-desc').textContent = 'Press "Next Step" to walk through pointer concepts.';
    $('ptr-step-btn').textContent = 'Next Step →';
  };
}

// Redraw arrow on resize
window.addEventListener('resize', () => {
  if (document.querySelector('#tab-pointer.active')) {
    drawArrow();
  }
});

/* ══════════════════════════════════════════════
   ▌ INIT
══════════════════════════════════════════════ */
(function init() {
  // Sorting tab
  renderCode('bubble');
  generateArray();

  // Array size label sync
  $('array-size').addEventListener('input', function () {
    $('size-display').textContent = this.value;
  });
})();
