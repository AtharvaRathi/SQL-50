// ═══════════════════════════════════════════════════════════════
//  SQL 50 VISUALIZATIONS — Diagrams for every concept & problem
// ═══════════════════════════════════════════════════════════════

const VIZ = {
  // ─────────── SVG HELPERS ───────────
  venn(type) {
    const w = 260, h = 140, r = 52, cx1 = 95, cx2 = 165, cy = 70;
    const colors = {
      left: { normal: 'rgba(99,102,241,0.15)', active: 'rgba(99,102,241,0.45)' },
      right: { normal: 'rgba(20,184,166,0.15)', active: 'rgba(20,184,166,0.45)' },
      both: 'rgba(139,92,246,0.5)',
    };
    let leftFill, rightFill, label, desc;
    const clipId = `clip-${type}-${Math.random().toString(36).substr(2,5)}`;

    switch(type) {
      case 'inner':
        leftFill = colors.left.normal; rightFill = colors.right.normal;
        label = 'INNER JOIN'; desc = 'Only matching rows';
        break;
      case 'left':
        leftFill = colors.left.active; rightFill = colors.right.normal;
        label = 'LEFT JOIN'; desc = 'All left + matching right';
        break;
      case 'right':
        leftFill = colors.left.normal; rightFill = colors.right.active;
        label = 'RIGHT JOIN'; desc = 'All right + matching left';
        break;
      case 'full':
        leftFill = colors.left.active; rightFill = colors.right.active;
        label = 'FULL OUTER JOIN'; desc = 'All rows from both';
        break;
      case 'cross':
        return `<div class="viz-container viz-cross-join">
          <div class="viz-label">CROSS JOIN</div>
          <div class="viz-cross-grid">
            <div class="cross-header"></div>
            <div class="cross-header cb">B1</div><div class="cross-header cb">B2</div><div class="cross-header cb">B3</div>
            <div class="cross-header ca">A1</div>
            <div class="cross-cell">A1,B1</div><div class="cross-cell">A1,B2</div><div class="cross-cell">A1,B3</div>
            <div class="cross-header ca">A2</div>
            <div class="cross-cell">A2,B1</div><div class="cross-cell">A2,B2</div><div class="cross-cell">A2,B3</div>
          </div>
          <div class="viz-desc">Every row × every row = M×N rows</div>
        </div>`;
      default: leftFill = colors.left.normal; rightFill = colors.right.normal; label=''; desc='';
    }

    return `<div class="viz-container">
      <div class="viz-label">${label}</div>
      <svg viewBox="0 0 ${w} ${h}" class="viz-venn">
        <defs>
          <clipPath id="${clipId}"><circle cx="${cx1}" cy="${cy}" r="${r}"/></clipPath>
        </defs>
        <circle cx="${cx1}" cy="${cy}" r="${r}" fill="${leftFill}" stroke="var(--accent-1)" stroke-width="2"/>
        <circle cx="${cx2}" cy="${cy}" r="${r}" fill="${rightFill}" stroke="var(--accent-5)" stroke-width="2"/>
        ${type === 'inner' || type === 'left' || type === 'right' || type === 'full' ?
          `<circle cx="${cx2}" cy="${cy}" r="${r}" fill="${colors.both}" clip-path="url(#${clipId})"/>` : ''}
        <text x="${cx1-20}" y="${cy+4}" class="venn-text">A</text>
        <text x="${cx2+10}" y="${cy+4}" class="venn-text">B</text>
      </svg>
      <div class="viz-desc">${desc}</div>
    </div>`;
  },

  // ─────────── TABLE HELPERS ───────────
  table(headers, rows, opts = {}) {
    const { highlights = [], dimmed = [], caption = '', strikethrough = [], addClass = '' } = opts;
    let html = `<div class="viz-table-wrap ${addClass}">`;
    if (caption) html += `<div class="viz-table-caption">${caption}</div>`;
    html += `<table class="viz-table"><thead><tr>`;
    headers.forEach(h => { html += `<th>${h}</th>`; });
    html += `</tr></thead><tbody>`;
    rows.forEach((row, i) => {
      const cls = highlights.includes(i) ? 'row-hl' : dimmed.includes(i) ? 'row-dim' : strikethrough.includes(i) ? 'row-strike' : '';
      html += `<tr class="${cls}">`;
      row.forEach(cell => { html += `<td>${cell === null ? '<span class="null-val">NULL</span>' : cell}</td>`; });
      html += `</tr>`;
    });
    html += `</tbody></table></div>`;
    return html;
  },

  transform(inputHeaders, inputRows, outputHeaders, outputRows, operation, inputOpts = {}, outputOpts = {}) {
    return `<div class="viz-transform">
      ${this.table(inputHeaders, inputRows, { caption: 'Input', ...inputOpts })}
      <div class="viz-arrow"><span class="arrow-op">${operation}</span><span class="arrow-sym">→</span></div>
      ${this.table(outputHeaders, outputRows, { caption: 'Output', ...outputOpts })}
    </div>`;
  },

  twoTableJoin(t1, t2, result, joinLabel) {
    return `<div class="viz-join-example">
      <div class="viz-join-inputs">
        ${this.table(t1.headers, t1.rows, { caption: t1.name, addClass: 'table-a' })}
        ${this.table(t2.headers, t2.rows, { caption: t2.name, addClass: 'table-b' })}
      </div>
      <div class="viz-arrow"><span class="arrow-op">${joinLabel}</span><span class="arrow-sym">↓</span></div>
      ${this.table(result.headers, result.rows, { caption: 'Result', highlights: result.highlights || [], addClass: 'table-result' })}
    </div>`;
  },

  // ─────────── PARTITION / WINDOW VISUAL ───────────
  partition(data) {
    // data: { headers, rows: [{values, partition, rankVals}] }
    let html = `<div class="viz-partition"><table class="viz-table"><thead><tr>`;
    data.headers.forEach(h => { html += `<th>${h}</th>`; });
    html += `</tr></thead><tbody>`;
    let prevPartition = null;
    data.rows.forEach(row => {
      const border = row.partition !== prevPartition && prevPartition !== null ? ' partition-border' : '';
      const pClass = `partition-${row.partition % 3}`;
      html += `<tr class="${pClass}${border}">`;
      row.values.forEach(v => { html += `<td>${v}</td>`; });
      html += `</tr>`;
      prevPartition = row.partition;
    });
    html += `</tbody></table></div>`;
    return html;
  },

  // ─────────── TRUTH TABLE ───────────
  truthTable(title, headers, rows) {
    let html = `<div class="viz-truth"><div class="viz-table-caption">${title}</div><table class="viz-table viz-truth-table"><thead><tr>`;
    headers.forEach(h => { html += `<th>${h}</th>`; });
    html += `</tr></thead><tbody>`;
    rows.forEach(row => {
      html += `<tr>`;
      row.forEach(cell => {
        const cls = cell === 'TRUE' ? 'val-true' : cell === 'FALSE' ? 'val-false' : cell === 'NULL' ? 'val-null' : '';
        html += `<td class="${cls}">${cell}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table></div>`;
    return html;
  },

  // ─────────── FLOW DIAGRAM ───────────
  flow(steps) {
    let html = `<div class="viz-flow">`;
    steps.forEach((step, i) => {
      html += `<div class="flow-node${step.highlight ? ' flow-hl' : ''}">${step.icon ? `<span class="flow-icon">${step.icon}</span>` : ''}${step.text}</div>`;
      if (i < steps.length - 1) html += `<div class="flow-connector">→</div>`;
    });
    html += `</div>`;
    return html;
  },

  // ─────────── COMPARISON ───────────
  compare(title, items) {
    let html = `<div class="viz-compare"><div class="viz-table-caption">${title}</div><div class="compare-grid">`;
    items.forEach(item => {
      html += `<div class="compare-item"><div class="compare-label">${item.label}</div><div class="compare-visual">${item.visual}</div><div class="compare-desc">${item.desc}</div></div>`;
    });
    html += `</div></div>`;
    return html;
  },

  // ─────────── GROUP BY VISUAL ───────────
  groupBy() {
    return `<div class="viz-group-demo">
      <div class="viz-table-caption">GROUP BY collapses rows into groups</div>
      <div class="viz-transform">
        <div class="viz-table-wrap">
          <div class="viz-table-caption">Before GROUP BY</div>
          <table class="viz-table"><thead><tr><th>dept</th><th>name</th><th>salary</th></tr></thead><tbody>
            <tr class="partition-0"><td>Eng</td><td>Alice</td><td>90k</td></tr>
            <tr class="partition-0"><td>Eng</td><td>Bob</td><td>85k</td></tr>
            <tr class="partition-0"><td>Eng</td><td>Carol</td><td>95k</td></tr>
            <tr class="partition-1"><td>Sales</td><td>Dan</td><td>70k</td></tr>
            <tr class="partition-1"><td>Sales</td><td>Eve</td><td>75k</td></tr>
          </tbody></table>
        </div>
        <div class="viz-arrow"><span class="arrow-op">GROUP BY dept</span><span class="arrow-sym">→</span></div>
        <div class="viz-table-wrap">
          <div class="viz-table-caption">After GROUP BY</div>
          <table class="viz-table"><thead><tr><th>dept</th><th>COUNT</th><th>AVG(sal)</th></tr></thead><tbody>
            <tr class="partition-0"><td>Eng</td><td>3</td><td>90k</td></tr>
            <tr class="partition-1"><td>Sales</td><td>2</td><td>72.5k</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>`;
  },

  windowVsGroup() {
    return `<div class="viz-compare-layout">
      <div class="viz-table-caption">GROUP BY vs Window Function</div>
      <div class="viz-transform">
        <div class="viz-table-wrap table-a">
          <div class="viz-table-caption">GROUP BY — Collapses rows</div>
          <table class="viz-table"><thead><tr><th>dept</th><th>AVG(sal)</th></tr></thead><tbody>
            <tr class="partition-0"><td>Eng</td><td>90k</td></tr>
            <tr class="partition-1"><td>Sales</td><td>72k</td></tr>
          </tbody></table>
          <div class="viz-desc">2 rows (1 per group)</div>
        </div>
        <div class="viz-vs">vs</div>
        <div class="viz-table-wrap table-b">
          <div class="viz-table-caption">AVG() OVER — Keeps all rows</div>
          <table class="viz-table"><thead><tr><th>name</th><th>dept</th><th>sal</th><th>dept_avg</th></tr></thead><tbody>
            <tr class="partition-0"><td>Alice</td><td>Eng</td><td>90k</td><td>90k</td></tr>
            <tr class="partition-0"><td>Bob</td><td>Eng</td><td>85k</td><td>90k</td></tr>
            <tr class="partition-0"><td>Carol</td><td>Eng</td><td>95k</td><td>90k</td></tr>
            <tr class="partition-1"><td>Dan</td><td>Sales</td><td>70k</td><td>72k</td></tr>
            <tr class="partition-1"><td>Eve</td><td>Sales</td><td>75k</td><td>72k</td></tr>
          </tbody></table>
          <div class="viz-desc">5 rows (all preserved!)</div>
        </div>
      </div>
    </div>`;
  },

  rankComparison() {
    return `<div class="viz-rank-compare">
      <div class="viz-table-caption">ROW_NUMBER vs RANK vs DENSE_RANK</div>
      <table class="viz-table"><thead><tr><th>name</th><th>salary</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr></thead><tbody>
        <tr><td>Alice</td><td>100k</td><td class="val-true">1</td><td class="val-true">1</td><td class="val-true">1</td></tr>
        <tr><td>Bob</td><td>100k</td><td>2</td><td class="val-true">1</td><td class="val-true">1</td></tr>
        <tr><td>Carol</td><td>90k</td><td>3</td><td class="val-null">3 ← skip!</td><td class="val-true">2 ← no skip</td></tr>
        <tr><td>Dan</td><td>80k</td><td>4</td><td>4</td><td>3</td></tr>
      </tbody></table>
      <div class="viz-desc">ROW_NUMBER: always unique · RANK: ties share, then skip · DENSE_RANK: ties share, no skip</div>
    </div>`;
  },

  leadLag() {
    return `<div class="viz-lead-lag">
      <div class="viz-table-caption">LAG & LEAD — Access adjacent rows</div>
      <table class="viz-table"><thead><tr><th>date</th><th>temp</th><th>LAG(temp)</th><th></th><th>LEAD(temp)</th></tr></thead><tbody>
        <tr><td>Jan 1</td><td>30°</td><td class="val-null">NULL</td><td class="arrow-cell">←</td><td>35°</td></tr>
        <tr class="row-hl"><td>Jan 2</td><td>35°</td><td>30°</td><td class="arrow-cell">← prev &nbsp; next →</td><td>28°</td></tr>
        <tr><td>Jan 3</td><td>28°</td><td>35°</td><td class="arrow-cell">→</td><td class="val-null">NULL</td></tr>
      </tbody></table>
    </div>`;
  },

  nullTruth() {
    return VIZ.truthTable('Three-Valued Logic with NULL', ['A', 'B', 'A AND B', 'A OR B'], [
      ['TRUE', 'TRUE', 'TRUE', 'TRUE'],
      ['TRUE', 'FALSE', 'FALSE', 'TRUE'],
      ['TRUE', 'NULL', 'NULL', 'TRUE'],
      ['FALSE', 'FALSE', 'FALSE', 'FALSE'],
      ['FALSE', 'NULL', 'FALSE', 'NULL'],
      ['NULL', 'NULL', 'NULL', 'NULL'],
    ]) + VIZ.truthTable('NULL Comparisons — All return NULL!', ['Expression', 'Result'], [
      ['NULL = NULL', 'NULL'],
      ['NULL != NULL', 'NULL'],
      ['NULL > 5', 'NULL'],
      ['NULL = 0', 'NULL'],
      ['NOT NULL', 'NULL'],
    ]);
  },

  countVisual() {
    return `<div class="viz-count-demo">
      <div class="viz-table-caption">COUNT(*) vs COUNT(col)</div>
      <div class="viz-transform">
        <div class="viz-table-wrap">
          <table class="viz-table"><thead><tr><th>#</th><th>name</th><th>email</th></tr></thead><tbody>
            <tr><td>1</td><td>Alice</td><td>a@x.com</td></tr>
            <tr><td>2</td><td>Bob</td><td class="val-null">NULL</td></tr>
            <tr><td>3</td><td>Carol</td><td>c@x.com</td></tr>
            <tr><td>4</td><td>Dan</td><td class="val-null">NULL</td></tr>
          </tbody></table>
        </div>
        <div class="viz-arrow"><span class="arrow-sym">→</span></div>
        <div class="viz-count-results">
          <div class="count-result"><span class="count-val">4</span><span class="count-label">COUNT(*)</span><span class="count-note">Counts ALL rows</span></div>
          <div class="count-result"><span class="count-val">2</span><span class="count-label">COUNT(email)</span><span class="count-note">Skips NULLs!</span></div>
          <div class="count-result"><span class="count-val">4</span><span class="count-label">COUNT(name)</span><span class="count-note">All non-NULL</span></div>
        </div>
      </div>
    </div>`;
  },

  subqueryNesting() {
    return `<div class="viz-subquery">
      <div class="viz-table-caption">Subquery Execution Flow</div>
      <div class="subquery-boxes">
        <div class="sq-outer">
          <div class="sq-label">Outer Query</div>
          <code>SELECT * FROM employees WHERE salary > <span class="sq-ref">???</span></code>
          <div class="sq-inner">
            <div class="sq-label sq-inner-label">Inner Subquery (runs first)</div>
            <code>SELECT AVG(salary) FROM employees</code>
            <div class="sq-result">→ Returns: 75000</div>
          </div>
          <code class="sq-final">SELECT * FROM employees WHERE salary > <span class="sq-val">75000</span></code>
        </div>
      </div>
    </div>`;
  },

  cteFlow() {
    return `<div class="viz-cte-flow">
      <div class="viz-table-caption">CTE (WITH) — Named temporary results</div>
      <div class="cte-boxes">
        <div class="cte-box cte-1"><div class="cte-name">WITH high_earners AS</div><code>SELECT * FROM emp WHERE sal > 80k</code></div>
        <div class="cte-connector">↓ feeds into</div>
        <div class="cte-box cte-2"><div class="cte-name">WITH dept_stats AS</div><code>SELECT dept, COUNT(*) FROM high_earners GROUP BY dept</code></div>
        <div class="cte-connector">↓ feeds into</div>
        <div class="cte-box cte-main"><div class="cte-name">Main Query</div><code>SELECT * FROM dept_stats WHERE count >= 3</code></div>
      </div>
    </div>`;
  },

  stringVisual() {
    return `<div class="viz-string">
      <div class="viz-table-caption">String Function Results</div>
      <table class="viz-table"><thead><tr><th>Function</th><th>Input</th><th>Output</th></tr></thead><tbody>
        <tr><td class="fn-name">UPPER</td><td>'hello'</td><td class="val-true">'HELLO'</td></tr>
        <tr><td class="fn-name">LOWER</td><td>'HELLO'</td><td class="val-true">'hello'</td></tr>
        <tr><td class="fn-name">INITCAP</td><td>'hello world'</td><td class="val-true">'Hello World'</td></tr>
        <tr><td class="fn-name">LENGTH</td><td>'PostgreSQL'</td><td class="val-true">10</td></tr>
        <tr><td class="fn-name">LEFT(_, 4)</td><td>'PostgreSQL'</td><td class="val-true">'Post'</td></tr>
        <tr><td class="fn-name">RIGHT(_, 3)</td><td>'PostgreSQL'</td><td class="val-true">'SQL'</td></tr>
        <tr><td class="fn-name">TRIM</td><td>'  hi  '</td><td class="val-true">'hi'</td></tr>
        <tr><td class="fn-name">REPLACE</td><td>'cat','c','b'</td><td class="val-true">'bat'</td></tr>
        <tr><td class="fn-name">||</td><td>'Hi' || ' ' || 'SQL'</td><td class="val-true">'Hi SQL'</td></tr>
      </tbody></table>
    </div>`;
  },

  dateTimeline() {
    return `<div class="viz-timeline">
      <div class="viz-table-caption">Date Arithmetic in PostgreSQL</div>
      <div class="timeline-track">
        <div class="tl-point tl-past"><span class="tl-label">- 30 days</span><span class="tl-val">CURRENT_DATE - INTERVAL '30 days'</span></div>
        <div class="tl-line"></div>
        <div class="tl-point tl-mid"><span class="tl-label">- 1 day</span><span class="tl-val">date - INTERVAL '1 day'</span></div>
        <div class="tl-line"></div>
        <div class="tl-point tl-now"><span class="tl-label">Today</span><span class="tl-val">CURRENT_DATE</span></div>
        <div class="tl-line"></div>
        <div class="tl-point tl-future"><span class="tl-label">+ 7 days</span><span class="tl-val">date + 7</span></div>
      </div>
      <div class="viz-desc">date1 - date2 = integer (days) · Use INTERVAL for time math</div>
    </div>`;
  },

  castingVisual() {
    return VIZ.flow([
      { text: "'42'", icon: '📝' },
      { text: "::integer", icon: '🔄', highlight: true },
      { text: "42", icon: '🔢' },
    ]) + `<div class="viz-cast-examples">
      <div class="viz-table-caption">Integer vs Decimal Division</div>
      <table class="viz-table"><thead><tr><th>Expression</th><th>Result</th><th>Why?</th></tr></thead><tbody>
        <tr><td>10 / 3</td><td class="val-null">3</td><td>Integer ÷ Integer = Integer</td></tr>
        <tr><td>10::numeric / 3</td><td class="val-true">3.333...</td><td>Numeric ÷ Integer = Numeric</td></tr>
        <tr><td>10 / 3.0</td><td class="val-true">3.333...</td><td>Int ÷ Float = Float</td></tr>
      </tbody></table>
    </div>`;
  },

  antiJoinVisual() {
    return VIZ.twoTableJoin(
      { name: 'Customers', headers: ['id', 'name'], rows: [['1', 'Alice'], ['2', 'Bob'], ['3', 'Carol']] },
      { name: 'Orders', headers: ['id', 'cust_id'], rows: [['101', '1'], ['102', '1'], ['103', '3']] },
      { name: '', headers: ['name', 'reason'], rows: [['Bob', 'No orders found']], highlights: [0] },
      'LEFT JOIN ... WHERE o.id IS NULL'
    );
  },

  swapVisual() {
    return VIZ.transform(
      ['id', 'student'], [['1', 'Alice'], ['2', 'Bob'], ['3', 'Carol'], ['4', 'Dan']],
      ['id', 'student'], [['1', 'Bob'], ['2', 'Alice'], ['3', 'Dan'], ['4', 'Carol']],
      'Exchange Seats', {}, { highlights: [0, 1, 2, 3] }
    );
  },

  havingVisual() {
    return `<div class="viz-having">
      <div class="viz-table-caption">WHERE filters rows → HAVING filters groups</div>
      <div class="viz-transform">
        <div class="viz-table-wrap">
          <div class="viz-table-caption">① WHERE salary > 50k</div>
          <table class="viz-table"><thead><tr><th>dept</th><th>name</th><th>salary</th></tr></thead><tbody>
            <tr class="row-hl"><td>Eng</td><td>Alice</td><td>90k</td></tr>
            <tr class="row-dim"><td>Eng</td><td>Bob</td><td>40k</td></tr>
            <tr class="row-hl"><td>Eng</td><td>Carol</td><td>95k</td></tr>
            <tr class="row-hl"><td>Sales</td><td>Dan</td><td>70k</td></tr>
          </tbody></table>
        </div>
        <div class="viz-arrow"><span class="arrow-op">GROUP + HAVING COUNT≥2</span><span class="arrow-sym">→</span></div>
        <div class="viz-table-wrap">
          <div class="viz-table-caption">② Only groups with ≥2</div>
          <table class="viz-table"><thead><tr><th>dept</th><th>COUNT</th></tr></thead><tbody>
            <tr class="row-hl"><td>Eng</td><td>2 ✓</td></tr>
            <tr class="row-dim"><td>Sales</td><td>1 ✗</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>`;
  },

  coalesceVisual() {
    return VIZ.table(
      ['phone', 'email', 'COALESCE(phone, email, "N/A")'],
      [
        ['555-1234', 'a@x.com', '555-1234'],
        [null, 'b@x.com', 'b@x.com'],
        [null, null, 'N/A'],
        ['555-5678', null, '555-5678'],
      ],
      { caption: 'COALESCE returns first non-NULL value', highlights: [0, 1, 2, 3] }
    );
  },

  unionVisual() {
    return `<div class="viz-union">
      <div class="viz-table-caption">UNION vs UNION ALL</div>
      <div class="viz-transform">
        <div class="viz-union-inputs">
          ${VIZ.table(['city'], [['NYC'], ['LA'], ['NYC']], { caption: 'Table A' })}
          ${VIZ.table(['city'], [['LA'], ['Chicago']], { caption: 'Table B' })}
        </div>
        <div class="viz-union-results">
          ${VIZ.table(['city'], [['NYC'], ['LA'], ['Chicago']], { caption: 'UNION (dedup)', highlights: [0,1,2] })}
          ${VIZ.table(['city'], [['NYC'], ['LA'], ['NYC'], ['LA'], ['Chicago']], { caption: 'UNION ALL (keep all)' })}
        </div>
      </div>
    </div>`;
  },

  runningTotal() {
    return `<div class="viz-running">
      <div class="viz-table-caption">Running Total with SUM() OVER</div>
      <table class="viz-table"><thead><tr><th>date</th><th>amount</th><th>SUM OVER (ORDER BY date)</th><th>visual</th></tr></thead><tbody>
        <tr><td>Jan 1</td><td>100</td><td>100</td><td><div class="bar-track"><div class="bar-fill" style="width:20%"></div></div></td></tr>
        <tr><td>Jan 2</td><td>150</td><td>250</td><td><div class="bar-track"><div class="bar-fill" style="width:50%"></div></div></td></tr>
        <tr><td>Jan 3</td><td>80</td><td>330</td><td><div class="bar-track"><div class="bar-fill" style="width:66%"></div></div></td></tr>
        <tr><td>Jan 4</td><td>170</td><td>500</td><td><div class="bar-track"><div class="bar-fill" style="width:100%"></div></div></td></tr>
      </tbody></table>
    </div>`;
  },

  percentageVisual() {
    return `<div class="viz-pct">
      <div class="viz-table-caption">Percentage Calculation Pattern</div>
      <div class="pct-formula">
        <div class="pct-part pct-num"><span class="pct-val">COUNT(*) FILTER (WHERE condition)</span><span class="pct-label">matching rows</span></div>
        <div class="pct-divider">÷</div>
        <div class="pct-part pct-den"><span class="pct-val">NULLIF(COUNT(*), 0)</span><span class="pct-label">total rows (safe)</span></div>
        <div class="pct-times">× 100.0</div>
        <div class="pct-result">= percentage</div>
      </div>
      <div class="viz-desc">Use 100.0 (not 100) for decimal · NULLIF prevents ÷ by zero</div>
    </div>`;
  },
};

// ═══════════════════════════════════════════════════════════════
//  CONCEPT → VISUALIZATION MAP
// ═══════════════════════════════════════════════════════════════

const CONCEPT_VIZS = {
  'select-basic': () => VIZ.transform(
    ['id', 'name', 'age', 'city'], [['1', 'Alice', '28', 'NYC'], ['2', 'Bob', '34', 'LA'], ['3', 'Carol', '22', 'NYC']],
    ['name', 'city'], [['Alice', 'NYC'], ['Bob', 'LA'], ['Carol', 'NYC']],
    'SELECT name, city'
  ),
  'where-clause': () => VIZ.table(
    ['id', 'name', 'age', 'city'],
    [['1', 'Alice', '28', 'NYC'], ['2', 'Bob', '34', 'LA'], ['3', 'Carol', '22', 'NYC'], ['4', 'Dan', '31', 'NYC']],
    { caption: 'WHERE age > 25', highlights: [0, 1, 3], dimmed: [2] }
  ),
  'distinct': () => VIZ.transform(
    ['city'], [['NYC'], ['LA'], ['NYC'], ['NYC'], ['LA']],
    ['city'], [['NYC'], ['LA']],
    'SELECT DISTINCT'
  ),
  'inner-join': () => VIZ.venn('inner') + VIZ.twoTableJoin(
    { name: 'Employees', headers: ['id', 'name', 'dept_id'], rows: [['1', 'Alice', '10'], ['2', 'Bob', '20'], ['3', 'Carol', '30']] },
    { name: 'Departments', headers: ['id', 'dept_name'], rows: [['10', 'Eng'], ['20', 'Sales'], ['40', 'HR']] },
    { headers: ['name', 'dept_name'], rows: [['Alice', 'Eng'], ['Bob', 'Sales']], highlights: [0, 1] },
    'INNER JOIN ON dept_id = id'
  ),
  'left-join': () => VIZ.venn('left') + VIZ.twoTableJoin(
    { name: 'Employees', headers: ['id', 'name', 'dept_id'], rows: [['1', 'Alice', '10'], ['2', 'Bob', '20'], ['3', 'Carol', '30']] },
    { name: 'Departments', headers: ['id', 'dept_name'], rows: [['10', 'Eng'], ['20', 'Sales']] },
    { headers: ['name', 'dept_name'], rows: [['Alice', 'Eng'], ['Bob', 'Sales'], ['Carol', null]], highlights: [0, 1, 2] },
    'LEFT JOIN ON dept_id = id'
  ),
  'right-join': () => VIZ.venn('right'),
  'full-outer-join': () => VIZ.venn('full'),
  'cross-join': () => VIZ.venn('cross'),
  'self-join': () => VIZ.table(
    ['id', 'name', 'mgr_id', '', 'manager'],
    [['1', 'Alice', null, '←', '(none)'], ['2', 'Bob', '1', '←', 'Alice'], ['3', 'Carol', '1', '←', 'Alice'], ['4', 'Dan', '2', '←', 'Bob']],
    { caption: 'Self-Join: employees e JOIN employees m ON e.mgr_id = m.id' }
  ),
  'count': () => VIZ.countVisual(),
  'sum-avg': () => VIZ.table(
    ['dept', 'values', 'SUM', 'AVG'],
    [['Eng', '90, 85, 95', '270', '90'], ['Sales', '70, 75', '145', '72.5']],
    { caption: 'SUM and AVG per group (NULLs ignored!)' }
  ),
  'min-max': () => VIZ.table(
    ['id', 'price', '', ''],
    [['1', '10', '', '← MIN'], ['2', '25', '', ''], ['3', '5', '← MIN overall', ''], ['4', '99', '', '← MAX']],
    { caption: 'MIN picks smallest, MAX picks largest', highlights: [2, 3] }
  ),
  'group-by': () => VIZ.groupBy(),
  'having': () => VIZ.havingVisual(),
  'order-by': () => VIZ.transform(
    ['name', 'salary'], [['Carol', '95k'], ['Alice', '90k'], ['Bob', '85k'], ['Dan', '70k']],
    ['name', 'salary'], [['Dan', '70k'], ['Bob', '85k'], ['Alice', '90k'], ['Carol', '95k']],
    'ORDER BY salary ASC'
  ),
  'limit-offset': () => VIZ.table(
    ['row', 'name', 'salary'],
    [['1', 'Alice', '95k'], ['2', 'Bob', '90k'], ['3', 'Carol', '85k'], ['4', 'Dan', '80k'], ['5', 'Eve', '75k']],
    { caption: 'LIMIT 2 OFFSET 1 → rows 2-3 only', highlights: [1, 2], dimmed: [0, 3, 4] }
  ),
  'case-when': () => VIZ.flow([
    { text: 'salary ≥ 100k?', icon: '❓' },
    { text: 'Yes → "High"', icon: '✅', highlight: true },
    { text: 'salary ≥ 50k?', icon: '❓' },
    { text: 'Yes → "Medium"', icon: '🟡' },
    { text: 'Else → "Low"', icon: '🔴' },
  ]),
  'coalesce-nullif': () => VIZ.coalesceVisual(),
  'union': () => VIZ.unionVisual(),
  'subquery-where': () => VIZ.subqueryNesting(),
  'subquery-from': () => VIZ.flow([
    { text: 'Inner query runs first', icon: '1️⃣' },
    { text: 'Creates temp table', icon: '📋', highlight: true },
    { text: 'Outer query reads it', icon: '2️⃣' },
    { text: 'Must have alias!', icon: '⚠️' },
  ]),
  'cte': () => VIZ.cteFlow(),
  'string-functions': () => VIZ.stringVisual(),
  'regex': () => VIZ.table(
    ['Pattern', 'Meaning', 'Example Match'],
    [['%', 'Any characters (LIKE)', "'A%' matches 'Alice'"],
     ['_', 'Single character (LIKE)', "'_a%' matches 'Dan'"],
     ['^A', 'Starts with A (regex)', "'Alice' ~ '^A' → true"],
     ['son$', 'Ends with son (regex)', "'Johnson' ~ 'son$' → true"],
     ['~', 'Case-sensitive match', 'POSIX regex operator'],
     ['~*', 'Case-insensitive match', 'PostgreSQL only']],
    { caption: 'Pattern Matching Operators' }
  ),
  'window-basics': () => VIZ.windowVsGroup(),
  'rank-functions': () => VIZ.rankComparison(),
  'lead-lag': () => VIZ.leadLag(),
  'ntile-percent': () => VIZ.table(
    ['name', 'salary', 'NTILE(4)'],
    [['Alice', '100k', 'Q1 (top 25%)'], ['Bob', '90k', 'Q1'], ['Carol', '80k', 'Q2'], ['Dan', '70k', 'Q2'], ['Eve', '60k', 'Q3'], ['Frank', '50k', 'Q3'], ['Grace', '40k', 'Q4'], ['Hank', '30k', 'Q4']],
    { caption: 'NTILE(4) divides into quartiles' }
  ),
  'date-functions': () => VIZ.dateTimeline(),
  'date-comparisons': () => VIZ.table(
    ['PostgreSQL', 'MySQL Equivalent'],
    [["date1 - date2", 'DATEDIFF(date1, date2)'],
     ["date + INTERVAL '1 day'", 'DATE_ADD(date, 1)'],
     ["DATE_TRUNC('month', d)", 'DATE_FORMAT(d, "%Y-%m-01")'],
     ["EXTRACT(YEAR FROM d)", 'YEAR(d)'],
     ["TO_CHAR(d, 'YYYY-MM')", 'DATE_FORMAT(d, "%Y-%m")']],
    { caption: 'PostgreSQL vs MySQL Date Functions' }
  ),
  'null-handling': () => VIZ.nullTruth(),
  'type-casting': () => VIZ.castingVisual(),
  'exists-in': () => VIZ.compare('EXISTS vs IN', [
    { label: 'IN', visual: '<code>WHERE id IN (SELECT ...)</code>', desc: 'Compares to list. ⚠️ NOT IN fails with NULLs!' },
    { label: 'EXISTS', visual: '<code>WHERE EXISTS (SELECT 1 ...)</code>', desc: 'Checks existence. ✅ NULL-safe. Short-circuits.' },
  ]),
  'string-agg-array': () => VIZ.transform(
    ['dept', 'name'], [['Eng', 'Alice'], ['Eng', 'Bob'], ['Eng', 'Carol'], ['Sales', 'Dan']],
    ['dept', 'STRING_AGG(name)'], [['Eng', 'Alice, Bob, Carol'], ['Sales', 'Dan']],
    "STRING_AGG(name, ', ')"
  ),
  'delete-update': () => VIZ.transform(
    ['id', 'email'], [['1', 'a@x.com'], ['2', 'b@x.com'], ['3', 'a@x.com'], ['4', 'a@x.com']],
    ['id', 'email'], [['1', 'a@x.com'], ['2', 'b@x.com']],
    'DELETE duplicates (keep MIN id)', {}, { highlights: [0, 1] }
  ),
  'boolean-logic': () => VIZ.flow([
    { text: 'NOT', icon: '1️⃣' },
    { text: 'AND', icon: '2️⃣', highlight: true },
    { text: 'OR', icon: '3️⃣' },
  ]) + `<div class="viz-desc" style="text-align:center;margin-top:8px">Precedence: NOT → AND → OR (use parentheses!)</div>`,
};

// ═══════════════════════════════════════════════════════════════
//  PROBLEM → VISUALIZATION MAP
// ═══════════════════════════════════════════════════════════════

const PROBLEM_VIZS = {
  1757: () => VIZ.transform(
    ['product_id', 'low_fats', 'recyclable'],
    [['0', 'Y', 'N'], ['1', 'Y', 'Y'], ['2', 'N', 'Y'], ['3', 'Y', 'Y'], ['4', 'N', 'N']],
    ['product_id'], [['1'], ['3']],
    'WHERE low_fats=Y AND recyclable=Y',
    { highlights: [1, 3], dimmed: [0, 2, 4] }
  ),
  584: () => VIZ.transform(
    ['id', 'name', 'referee_id'],
    [['1', 'Will', null], ['2', 'Jane', null], ['3', 'Alex', '2'], ['4', 'Bill', null], ['5', 'Zack', '1'], ['6', 'Mark', '2']],
    ['name'], [['Will'], ['Jane'], ['Alex'], ['Bill'], ['Zack']],
    'WHERE referee_id != 2 OR IS NULL',
    { highlights: [0, 1, 2, 3, 4], dimmed: [5] }
  ),
  595: () => VIZ.transform(
    ['name', 'area', 'population'],
    [['Afghanistan', '652230', '25500100'], ['Algeria', '2381741', '37100000'], ['Andorra', '468', '78115']],
    ['name', 'population', 'area'], [['Afghanistan', '25500100', '652230'], ['Algeria', '37100000', '2381741']],
    'WHERE area≥3M OR pop≥25M',
    { highlights: [0, 1], dimmed: [2] }
  ),
  1148: () => VIZ.transform(
    ['article_id', 'author_id', 'viewer_id'],
    [['1', '3', '5'], ['1', '3', '6'], ['2', '7', '7'], ['2', '7', '6'], ['3', '7', '7']],
    ['id'], [['7']],
    'WHERE author_id = viewer_id → DISTINCT',
    { highlights: [2, 4], dimmed: [0, 1, 3] }
  ),
  1683: () => VIZ.transform(
    ['tweet_id', 'content'],
    [['1', 'Short tweet'], ['2', 'This is a very long tweet that exceeds 15 characters in length']],
    ['tweet_id'], [['2']],
    'WHERE LENGTH(content) > 15',
    { dimmed: [0], highlights: [1] }
  ),
  1378: () => VIZ.twoTableJoin(
    { name: 'Employees', headers: ['id', 'name'], rows: [['1', 'Alice'], ['7', 'Bob'], ['11', 'Meir']] },
    { name: 'EmployeeUNI', headers: ['id', 'unique_id'], rows: [['1', '101'], ['11', '103']] },
    { headers: ['unique_id', 'name'], rows: [['101', 'Alice'], [null, 'Bob'], ['103', 'Meir']] },
    'LEFT JOIN'
  ),
  1068: () => VIZ.twoTableJoin(
    { name: 'Sales', headers: ['sale_id', 'product_id', 'year', 'price'], rows: [['1', '100', '2008', '10'], ['7', '200', '2011', '15']] },
    { name: 'Product', headers: ['product_id', 'product_name'], rows: [['100', 'Nokia'], ['200', 'Apple']] },
    { headers: ['product_name', 'year', 'price'], rows: [['Nokia', '2008', '10'], ['Apple', '2011', '15']] },
    'JOIN ON product_id'
  ),
  1581: () => VIZ.twoTableJoin(
    { name: 'Visits', headers: ['visit_id', 'customer_id'], rows: [['1', '23'], ['2', '9'], ['4', '30'], ['5', '54'], ['6', '96'], ['7', '54'], ['8', '54']] },
    { name: 'Transactions', headers: ['trans_id', 'visit_id'], rows: [['2', '5'], ['3', '5'], ['8', '1'], ['9', '2']] },
    { headers: ['customer_id', 'count_no_trans'], rows: [['54', '2'], ['30', '1'], ['96', '1']], highlights: [0, 1, 2] },
    'LEFT JOIN WHERE trans IS NULL'
  ),
  197: () => VIZ.table(
    ['id', 'date', 'temp', 'prev_temp', '↑?'],
    [['1', 'Jan 1', '10', '—', ''], ['2', 'Jan 2', '25', '10', '✅ Rising!'], ['3', 'Jan 3', '20', '25', '❌'], ['4', 'Jan 4', '30', '20', '✅ Rising!']],
    { caption: 'Self-join on consecutive dates, compare temperatures', highlights: [1, 3] }
  ),
  577: () => VIZ.twoTableJoin(
    { name: 'Employee', headers: ['empId', 'name'], rows: [['2', 'Meir'], ['3', 'Michael'], ['7', 'Addilyn']] },
    { name: 'Bonus', headers: ['empId', 'bonus'], rows: [['2', '500'], ['7', '2000']] },
    { headers: ['name', 'bonus'], rows: [['Meir', '500'], ['Michael', null], ['Addilyn', null]], highlights: [0, 1] },
    'LEFT JOIN, bonus<1000 OR NULL'
  ),
  1280: () => {
    return `<div class="viz-cross-example">
      ${VIZ.flow([
        { text: 'Students', icon: '👩‍🎓' },
        { text: 'CROSS JOIN', icon: '✖️', highlight: true },
        { text: 'Subjects', icon: '📚' },
        { text: 'LEFT JOIN Exams', icon: '⬅️' },
        { text: 'COUNT per combo', icon: '🔢' },
      ])}
      <div class="viz-desc">Generate ALL student×subject combos, then count actual exams</div>
    </div>`;
  },
  570: () => VIZ.table(
    ['emp_id', 'name', 'managerId', '', 'direct_reports'],
    [['101', 'John', null, '', '5 ✅'],
     ['102', 'Dan', '101', '', '0'],
     ['103', 'Jane', '101', '', '0']],
    { caption: 'Self-join: count employees per manager, HAVING ≥ 5' }
  ),
  1934: () => VIZ.table(
    ['user_id', 'total_actions', 'confirmed', 'rate'],
    [['6', '3', '2', '0.67'], ['2', '2', '0', '0.00'], ['3', '0', '0', '0.00']],
    { caption: 'Confirmation Rate = confirmed / total actions' }
  ),
  620: () => VIZ.table(
    ['id', 'movie', 'description', 'rating'],
    [['1', 'War', 'great', '8.9'], ['2', 'Science', 'fiction', '8.5'], ['3', 'irish', 'boring', '6.2'], ['4', 'Ice', 'fantasy', '8.6'], ['5', 'House', 'boring', '6.4']],
    { caption: 'id % 2 = 1 AND description ≠ "boring"', highlights: [0], dimmed: [1, 2, 3, 4] }
  ),
  1251: () => VIZ.table(
    ['product', 'price×units', 'total_units', 'weighted_avg'],
    [['Prod1', '(5×100)+(20×15)', '115', '6.96'], ['Prod2', '(15×200)+(30×30)', '230', '17.0']],
    { caption: 'Weighted Average: SUM(price × units) / SUM(units)' }
  ),
  1075: () => VIZ.table(
    ['project_id', 'employees', 'experience_years', 'AVG'],
    [['1', 'A(3yr), B(2yr)', '3, 2', '2.50'], ['2', 'C(1yr), D(4yr)', '1, 4', '2.50']],
    { caption: 'JOIN → GROUP BY project → AVG(experience)' }
  ),
  1633: () => VIZ.table(
    ['contest_id', 'registered_users', 'total_users', 'percentage'],
    [['208', '3', '6', '50.00%'], ['209', '2', '6', '33.33%']],
    { caption: '100.0 × COUNT / (SELECT COUNT(*) FROM Users)' }
  ),
  1211: () => VIZ.table(
    ['query_name', 'quality', 'poor_query_%'],
    [['Dog', 'AVG(rating/position)', '33.33'], ['Cat', 'AVG(rating/position)', '0.00']],
    { caption: 'Quality = AVG(rating/position) · Poor% = ratio of rating<3' }
  ),
  1193: () => VIZ.transform(
    ['trans_date', 'country', 'state', 'amount'],
    [['2019-01-01', 'US', 'approved', '1000'], ['2019-01-02', 'US', 'declined', '2000'], ['2019-02-01', 'UK', 'approved', '500']],
    ['month', 'country', 'trans_count', 'approved_count', 'trans_total', 'approved_total'],
    [['2019-01', 'US', '2', '1', '3000', '1000'], ['2019-02', 'UK', '1', '1', '500', '500']],
    'GROUP BY month, country'
  ),
  1174: () => VIZ.flow([
    { text: '① Find first order per customer', icon: '🥇' },
    { text: 'ROW_NUMBER() PARTITION BY customer_id', icon: '🪟', highlight: true },
    { text: '② Filter rn = 1', icon: '🔍' },
    { text: '③ Check if order_date = pref_delivery_date', icon: '📅' },
    { text: '④ Calculate %', icon: '📊' },
  ]),
  550: () => VIZ.flow([
    { text: '① MIN(event_date) per player = first login', icon: '📅' },
    { text: '② JOIN back: is there a login on first_date + 1?', icon: '🔗', highlight: true },
    { text: '③ COUNT matching / total players', icon: '📊' },
  ]),
  2356: () => VIZ.transform(
    ['teacher_id', 'subject_id', 'dept_id'],
    [['1', '2', '3'], ['1', '2', '4'], ['1', '3', '3'], ['2', '1', '1']],
    ['teacher_id', 'cnt'], [['1', '2'], ['2', '1']],
    'COUNT(DISTINCT subject_id)'
  ),
  1141: () => VIZ.table(
    ['activity_date', 'user_count'],
    [['2019-07-20', '2'], ['2019-07-21', '3']],
    { caption: 'Filter last 30 days → GROUP BY date → COUNT(DISTINCT user_id)' }
  ),
  596: () => VIZ.transform(
    ['student', 'class'], [['A', 'Math'], ['B', 'Math'], ['C', 'Math'], ['D', 'Math'], ['E', 'Math'], ['A', 'Science'], ['B', 'Science']],
    ['class'], [['Math']],
    'GROUP BY class HAVING COUNT ≥ 5',
    { highlights: [0,1,2,3,4] }
  ),
  1729: () => VIZ.transform(
    ['user_id', 'follower_id'], [['0', '1'], ['0', '2'], ['1', '0'], ['2', '0'], ['2', '1']],
    ['user_id', 'followers_count'], [['0', '2'], ['1', '1'], ['2', '2']],
    'GROUP BY user_id, COUNT'
  ),
  619: () => VIZ.transform(
    ['num'], [['8'], ['8'], ['3'], ['3'], ['1'], ['4'], ['5'], ['5']],
    ['num'], [['4']],
    'GROUP BY HAVING COUNT=1, then MAX',
    { highlights: [5] }
  ),
  1045: () => VIZ.flow([
    { text: 'COUNT(DISTINCT product) per customer', icon: '🔢' },
    { text: 'HAVING COUNT = total products', icon: '✅', highlight: true },
    { text: 'Customer bought ALL products', icon: '🏆' },
  ]),
  1731: () => VIZ.table(
    ['employee_id', 'name', 'reports_to', '', 'reports_count', 'avg_age'],
    [['9', 'Hercy', null, '', '2', '39.5'], ['6', 'Alice', null, '', '1', '34.0']],
    { caption: 'Self-join: e.reports_to = m.employee_id → COUNT, AVG(age)' }
  ),
  1789: () => VIZ.flow([
    { text: 'Employee in multiple depts?', icon: '❓' },
    { text: 'Yes → pick primary_flag = Y', icon: '🏴', highlight: true },
    { text: 'Only 1 dept → use that one', icon: '✅' },
  ]),
  610: () => VIZ.table(
    ['x', 'y', 'z', 'x+y>z?', 'x+z>y?', 'y+z>x?', 'triangle'],
    [['13', '15', '30', '❌', '✅', '✅', 'No'], ['10', '20', '15', '✅', '✅', '✅', 'Yes']],
    { caption: 'Triangle inequality: all three pairs must satisfy a+b > c' }
  ),
  180: () => VIZ.table(
    ['id', 'num', 'LEAD(1)', 'LEAD(2)', 'consecutive?'],
    [['1', '1', '1', '1', '✅ → Output: 1'], ['2', '1', '1', '2', ''], ['3', '1', '2', '1', ''], ['4', '2', '1', '1', ''], ['5', '1', '1', '2', '']],
    { caption: 'Find num where num = LEAD(1) = LEAD(2)', highlights: [0] }
  ),
  1164: () => VIZ.flow([
    { text: 'Filter changes ≤ target date', icon: '📅' },
    { text: 'DISTINCT ON (product_id) ORDER BY change_date DESC', icon: '🏆', highlight: true },
    { text: 'COALESCE with default price 10', icon: '🛡️' },
  ]),
  1204: () => VIZ.runningTotal(),
  1907: () => VIZ.table(
    ['category', 'accounts_count'],
    [['Low Salary', 'COUNT WHERE income < 20k'],
     ['Average Salary', 'COUNT WHERE 20k ≤ income ≤ 50k'],
     ['High Salary', 'COUNT WHERE income > 50k']],
    { caption: 'Three UNION ALL queries, one per salary category' }
  ),
  1978: () => VIZ.flow([
    { text: 'salary < 30k?', icon: '💰' },
    { text: 'has manager_id?', icon: '👤' },
    { text: 'manager NOT IN employees?', icon: '❌', highlight: true },
    { text: 'Manager left!', icon: '🚪' },
  ]),
  626: () => VIZ.swapVisual(),
  1341: () => VIZ.flow([
    { text: 'Q1: User with most ratings (alpha tiebreak)', icon: '👤' },
    { text: 'UNION ALL', icon: '⊕', highlight: true },
    { text: 'Q2: Movie with highest avg in Feb 2020', icon: '🎬' },
  ]),
  1321: () => VIZ.table(
    ['visited_on', 'day_total', '7-day SUM', '7-day AVG'],
    [['Day 1', '100', '—', '—'], ['Day 2', '110', '—', '—'], ['...', '...', '...', '...'], ['Day 7', '150', '910', '130.00'], ['Day 8', '80', '895', '127.86']],
    { caption: 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW · Skip first 6 days (OFFSET 6)' }
  ),
  602: () => VIZ.flow([
    { text: 'requester_id AS id', icon: '➡️' },
    { text: 'UNION ALL', icon: '⊕', highlight: true },
    { text: 'accepter_id AS id', icon: '⬅️' },
    { text: 'GROUP BY id, COUNT', icon: '🔢' },
    { text: 'ORDER DESC LIMIT 1', icon: '🏆' },
  ]),
  585: () => VIZ.flow([
    { text: 'tiv_2015 shared by ≥2 policyholders?', icon: '✅' },
    { text: 'AND', icon: '🔗', highlight: true },
    { text: '(lat, lon) unique?', icon: '📍' },
    { text: 'SUM(tiv_2016) of matching', icon: '💰' },
  ]),
  185: () => VIZ.table(
    ['dept', 'employee', 'salary', 'DENSE_RANK'],
    [['IT', 'Max', '90k', '1'], ['IT', 'Joe', '85k', '2'], ['IT', 'Randy', '85k', '2'], ['IT', 'Will', '70k', '3'], ['IT', 'Janet', '69k', '4 ← excluded']],
    { caption: 'DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) ≤ 3', highlights: [0, 1, 2, 3], dimmed: [4] }
  ),
  1667: () => VIZ.transform(
    ['user_id', 'name'], [['1', 'aLICE'], ['2', 'bOB']],
    ['user_id', 'name'], [['1', 'Alice'], ['2', 'Bob']],
    'INITCAP or UPPER(LEFT)+LOWER(SUBSTR)'
  ),
  1527: () => VIZ.table(
    ['patient_id', 'conditions', 'match?'],
    [['1', 'YFEV COUGH', '❌'], ['2', 'DIAB1 MYOP', '✅ starts with'], ['3', 'ACNE DIAB1', '❌ ADIAB1 ≠ DIAB1'], ['4', 'COLD DIAB100', '✅ has space+DIAB1']],
    { caption: "LIKE 'DIAB1%' OR LIKE '% DIAB1%'", highlights: [1, 3], dimmed: [0, 2] }
  ),
  196: () => VIZ.transform(
    ['id', 'email'], [['1', 'a@x.com'], ['2', 'b@x.com'], ['3', 'a@x.com']],
    ['id', 'email'], [['1', 'a@x.com'], ['2', 'b@x.com']],
    'DELETE WHERE id NOT IN (SELECT MIN(id) GROUP BY email)',
    { strikethrough: [2] }
  ),
  176: () => VIZ.table(
    ['salary', 'DENSE_RANK'],
    [['300', '1'], ['200', '2 ← Second Highest!'], ['100', '3']],
    { caption: 'ORDER BY salary DESC LIMIT 1 OFFSET 1 · Wrap in subquery for NULL if empty', highlights: [1] }
  ),
  1484: () => VIZ.transform(
    ['sell_date', 'product'], [['2020-05-30', 'Headphone'], ['2020-05-30', 'Basketball'], ['2020-06-01', 'Pencil'], ['2020-06-02', 'Mask']],
    ['sell_date', 'num_sold', 'products'], [['2020-05-30', '2', 'Basketball,Headphone'], ['2020-06-01', '1', 'Pencil'], ['2020-06-02', '1', 'Mask']],
    "STRING_AGG(DISTINCT product, ',')"
  ),
  1327: () => VIZ.flow([
    { text: 'JOIN Products + Orders', icon: '🔗' },
    { text: 'Filter Feb 2020', icon: '📅', highlight: true },
    { text: 'GROUP BY product', icon: '📦' },
    { text: 'HAVING SUM(unit) ≥ 100', icon: '✅' },
  ]),
  1517: () => VIZ.table(
    ['mail', 'valid?'],
    [['bob@leetcode.com', '✅'], ['123alice@leetcode.com', '❌ starts with digit'], ['bob@invalid.com', '❌ wrong domain'], ['a.b_c@leetcode.com', '✅']],
    { caption: "Regex: ^[A-Za-z][A-Za-z0-9._-]*@leetcode\\.com$", highlights: [0, 3], dimmed: [1, 2] }
  ),
  627: () => VIZ.transform(
    ['id', 'name', 'sex'], [['1', 'A', 'm'], ['2', 'B', 'f'], ['3', 'C', 'm']],
    ['id', 'name', 'sex'], [['1', 'A', 'f'], ['2', 'B', 'm'], ['3', 'C', 'f']],
    "UPDATE SET sex = CASE WHEN 'm' THEN 'f' ELSE 'm'",
    {}, { highlights: [0, 1, 2] }
  ),
  1070: () => VIZ.flow([
    { text: 'MIN(year) per product', icon: '📅' },
    { text: 'Filter first year only', icon: '🥇', highlight: true },
    { text: 'Return product_id, year, qty, price', icon: '📋' },
  ]),
  1084: () => VIZ.flow([
    { text: 'JOIN Product + Sales', icon: '🔗' },
    { text: 'GROUP BY product', icon: '📦', highlight: true },
    { text: 'HAVING MIN(date) ≥ Jan 1', icon: '📅' },
    { text: 'AND MAX(date) ≤ Mar 31', icon: '📅' },
  ]),
  1795: () => VIZ.transform(
    ['product_id', 'store1', 'store2', 'store3'],
    [['0', '95', '100', '105'], ['1', '70', null, '80']],
    ['product_id', 'store', 'price'],
    [['0', 'store1', '95'], ['0', 'store2', '100'], ['0', 'store3', '105'], ['1', 'store1', '70'], ['1', 'store3', '80']],
    '3× UNION ALL (unpivot)'
  ),
  1661: () => VIZ.table(
    ['machine_id', 'process', 'start', 'end', 'duration'],
    [['0', 'p1', '0.712', '1.520', '0.808'], ['0', 'p2', '3.140', '4.120', '0.980']],
    { caption: 'Self-join start↔end, then AVG(duration) per machine' }
  ),
};

// ═══════════════════════════════════════════════════════════════
//  PATTERN → VISUALIZATION MAP
// ═══════════════════════════════════════════════════════════════

const PATTERN_VIZS = {
  'anti-join': () => VIZ.antiJoinVisual(),
  'top-n-per-group': () => VIZ.table(
    ['dept', 'name', 'salary', 'DENSE_RANK'],
    [['Eng', 'Alice', '100k', '1 ✅'], ['Eng', 'Bob', '95k', '2 ✅'], ['Eng', 'Carol', '90k', '3 ✅'], ['Eng', 'Dan', '80k', '4 ❌'], ['Sales', 'Eve', '85k', '1 ✅'], ['Sales', 'Frank', '70k', '2 ✅']],
    { caption: 'Top 3 per department', highlights: [0,1,2,4,5], dimmed: [3] }
  ),
  'consecutive-rows': () => VIZ.leadLag(),
  'conditional-aggregation': () => VIZ.table(
    ['category', 'active', 'inactive', 'avg_premium_price'],
    [['Electronics', '15', '3', '$299.50'], ['Clothing', '8', '5', '$89.00']],
    { caption: 'COUNT(*) FILTER (WHERE status = ...) — one query, multiple conditions' }
  ),
  'first-per-group': () => VIZ.compare('3 Methods for First-Per-Group', [
    { label: '① ROW_NUMBER', visual: '<code>ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)</code>', desc: 'Most flexible. Filter WHERE rn = 1.' },
    { label: '② DISTINCT ON', visual: '<code>SELECT DISTINCT ON (group_col) *</code>', desc: 'PostgreSQL only! Most concise.' },
    { label: '③ Correlated Subquery', visual: '<code>WHERE date = (SELECT MIN...)</code>', desc: 'Simple but can be slower.' },
  ]),
  'running-total': () => VIZ.runningTotal(),
  'self-reference': () => CONCEPT_VIZS['self-join'](),
  'percentage-ratio': () => VIZ.percentageVisual(),
  'date-diff-pattern': () => CONCEPT_VIZS['date-comparisons'](),
  'swap-toggle': () => VIZ.swapVisual(),
};
