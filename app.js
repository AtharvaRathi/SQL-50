// ═══════════════════════════════════════════════════════════════
//  SQL 50 INTERACTIVE CHEAT SHEET — Main Application
// ═══════════════════════════════════════════════════════════════

(function () {
  "use strict";

  // ─────────── STATE ───────────
  const state = {
    solvedProblems: JSON.parse(localStorage.getItem("sql50-solved") || "[]"),
    theme: localStorage.getItem("sql50-theme") || "dark",
    conceptFilter: "all",
    trackFilter: "all",
  };

  // ─────────── INIT ───────────
  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(state.theme);
    renderConceptCards();
    renderPatterns();
    renderProblems();
    renderQuickRef();
    updateStats();
    setupNavScroll();
    setupSearch();
    setupThemeToggle();
    setupFilterButtons();
    setupBackToTop();
    setupModal();
    setupKeyboard();
    animateOnScroll();
  });

  // ═══════════════════════════════════════════════════════════
  //  THEME
  // ═══════════════════════════════════════════════════════════

  function applyTheme(theme) {
    document.body.setAttribute("data-theme", theme);
    const icon = document.querySelector(".theme-icon");
    if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
    state.theme = theme;
    localStorage.setItem("sql50-theme", theme);
  }

  function setupThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  NAVIGATION
  // ═══════════════════════════════════════════════════════════

  function setupNavScroll() {
    const nav = document.getElementById("navbar");
    const links = document.querySelectorAll(".nav-link");

    // Shrink navbar on scroll
    window.addEventListener("scroll", () => {
      if (window.scrollY > 80) {
        nav.classList.add("scrolled");
      } else {
        nav.classList.remove("scrolled");
      }

      // Active section highlight
      const sections = document.querySelectorAll("section[id]");
      let current = "";
      sections.forEach((section) => {
        const top = section.offsetTop - 120;
        if (window.scrollY >= top) current = section.id;
      });
      links.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === current);
      });
    });

    // Smooth scroll
    links.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute("href"));
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  CONCEPT CARDS
  // ═══════════════════════════════════════════════════════════

  function renderConceptCards(filter = "all") {
    const grid = document.getElementById("concepts-grid");
    if (!grid) return;

    const filtered = filter === "all"
      ? CONCEPT_CARDS
      : CONCEPT_CARDS.filter((c) => c.category === filter);

    grid.innerHTML = filtered
      .map((card) => `
        <div class="concept-card animate-in" data-category="${card.category}">
          <div class="card-header">
            <span class="card-icon">${card.icon}</span>
            <div>
              <h3 class="card-title">${card.title}</h3>
              <span class="card-badge badge-${card.difficulty}">${card.difficulty}</span>
              <span class="card-category-badge">${formatCategory(card.category)}</span>
            </div>
          </div>
          <p class="card-summary">${card.summary}</p>
          ${CONCEPT_VIZS[card.id] ? `<div class="card-viz">${CONCEPT_VIZS[card.id]()}</div>` : ''}
          <div class="card-code-wrapper">
            <button class="copy-btn" data-code="${escapeAttr(card.syntax)}" title="Copy code">📋</button>
            <pre><code>${highlightSQL(card.syntax)}</code></pre>
          </div>
          <div class="card-points">
            <h4>💡 Key Points</h4>
            <ul>
              ${card.keyPoints.map((p) => `<li>${p}</li>`).join("")}
            </ul>
          </div>
          ${card.problems.length > 0
          ? `<div class="card-problems">
              <h4>🎯 Used in Problems</h4>
              <div class="problem-tags">
                ${card.problems.map((pid) => {
            const prob = PROBLEMS.find((p) => p.id === pid);
            return prob
              ? `<a href="${prob.link}" target="_blank" class="problem-tag" title="${prob.title}">#${prob.id}</a>`
              : "";
          }).join("")}
              </div>
            </div>`
          : ""
        }
        </div>
      `)
      .join("");

    // Copy button handlers
    grid.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.code;
        navigator.clipboard.writeText(code).then(() => showToast("Copied to clipboard! ✅"));
      });
    });

    animateCards(grid);
  }

  function setupFilterButtons() {
    // Concept filters
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderConceptCards(btn.dataset.filter);
      });
    });

    // Problem tracker filters
    document.querySelectorAll(".tracker-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tracker-filter").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.trackFilter = btn.dataset.trackFilter;
        renderProblems();
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  PATTERNS
  // ═══════════════════════════════════════════════════════════

  function renderPatterns() {
    const grid = document.getElementById("patterns-grid");
    if (!grid) return;

    grid.innerHTML = PATTERNS.map((pattern) => `
      <div class="pattern-card animate-in">
        <div class="pattern-header">
          <span class="pattern-icon">${pattern.icon}</span>
          <h3>${pattern.title}</h3>
        </div>
        <p class="pattern-desc">${pattern.description}</p>
        ${PATTERN_VIZS[pattern.id] ? `<div class="card-viz">${PATTERN_VIZS[pattern.id]()}</div>` : ''}
        <div class="card-code-wrapper">
          <button class="copy-btn" data-code="${escapeAttr(pattern.template)}" title="Copy">📋</button>
          <pre><code>${highlightSQL(pattern.template)}</code></pre>
        </div>
        <div class="pattern-usage">
          <h4>📌 Used In</h4>
          <div class="usage-tags">
            ${pattern.usedIn.map((name) => `<span class="usage-tag">${name}</span>`).join("")}
          </div>
        </div>
        <div class="pro-tip pattern-tip">
          <span class="tip-icon">💡</span>
          <span>${pattern.tip}</span>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigator.clipboard.writeText(btn.dataset.code).then(() => showToast("Copied to clipboard! ✅"));
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  PROBLEM TRACKER
  // ═══════════════════════════════════════════════════════════

  function renderProblems() {
    const container = document.getElementById("problems-container");
    if (!container) return;

    // Group by category
    const categories = {};
    PROBLEMS.forEach((p) => {
      if (!categories[p.category]) categories[p.category] = [];
      categories[p.category].push(p);
    });

    let html = "";
    const categoryOrder = [
      "Select", "Basic Joins", "Aggregate Functions", "Sorting & Grouping",
      "Advanced Select & Joins", "Subqueries", "String Functions"
    ];

    const categoryIcons = {
      "Select": "📋", "Basic Joins": "🔗", "Aggregate Functions": "📊",
      "Sorting & Grouping": "📶", "Advanced Select & Joins": "🧩",
      "Subqueries": "🎯", "String Functions": "📝"
    };

    categoryOrder.forEach((cat) => {
      const probs = categories[cat];
      if (!probs) return;

      const filteredProbs = probs.filter((p) => {
        if (state.trackFilter === "solved") return state.solvedProblems.includes(p.id);
        if (state.trackFilter === "unsolved") return !state.solvedProblems.includes(p.id);
        return true;
      });

      if (filteredProbs.length === 0) return;

      const solved = probs.filter((p) => state.solvedProblems.includes(p.id)).length;

      html += `
        <div class="problem-category">
          <div class="category-header">
            <span class="category-icon">${categoryIcons[cat] || "📁"}</span>
            <h3>${cat}</h3>
            <span class="category-progress">${solved}/${probs.length}</span>
          </div>
          <div class="problems-list">
            ${filteredProbs.map((p) => {
        const isSolved = state.solvedProblems.includes(p.id);
        return `
              <div class="problem-row ${isSolved ? "solved" : ""}" data-problem-id="${p.id}">
                <label class="problem-check">
                  <input type="checkbox" ${isSolved ? "checked" : ""} data-id="${p.id}">
                  <span class="checkmark"></span>
                </label>
                <div class="problem-info" data-id="${p.id}">
                  <span class="problem-number">#${p.id}</span>
                  <span class="problem-title">${p.title}</span>
                  <span class="difficulty-badge diff-${p.difficulty.toLowerCase()}">${p.difficulty}</span>
                </div>
                <div class="problem-concepts">
                  ${p.concepts.slice(0, 3).map((c) => `<span class="concept-mini-tag">${c}</span>`).join("")}
                </div>
                <div class="problem-actions">
                  <button class="btn-hint" data-id="${p.id}" title="Show hint & approach">💡</button>
                  <a href="${p.link}" target="_blank" class="btn-link" title="Open on LeetCode">↗</a>
                </div>
              </div>`;
      }).join("")}
          </div>
        </div>`;
    });

    container.innerHTML = html;

    // Checkbox handlers
    container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const id = parseInt(e.target.dataset.id);
        if (e.target.checked) {
          if (!state.solvedProblems.includes(id)) state.solvedProblems.push(id);
        } else {
          state.solvedProblems = state.solvedProblems.filter((pid) => pid !== id);
        }
        localStorage.setItem("sql50-solved", JSON.stringify(state.solvedProblems));
        updateStats();
        renderProblems();
      });
    });

    // Hint button handlers
    container.querySelectorAll(".btn-hint").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.id);
        const prob = PROBLEMS.find((p) => p.id === id);
        if (prob) showProblemModal(prob);
      });
    });

    // Row click to show modal
    container.querySelectorAll(".problem-info").forEach((row) => {
      row.addEventListener("click", () => {
        const id = parseInt(row.dataset.id);
        const prob = PROBLEMS.find((p) => p.id === id);
        if (prob) showProblemModal(prob);
      });
    });

    updateTrackerBar();
  }

  function updateTrackerBar() {
    const fill = document.getElementById("tracker-fill");
    const percent = document.getElementById("tracker-percent");
    if (!fill || !percent) return;

    const total = PROBLEMS.length;
    const solved = state.solvedProblems.length;
    const pct = Math.round((solved / total) * 100);

    fill.style.width = `${pct}%`;
    percent.textContent = `${solved}/${total}`;
  }

  function updateStats() {
    const solved = state.solvedProblems.length;
    const total = PROBLEMS.length;
    const pct = Math.round((solved / total) * 100);

    const totalEl = document.getElementById("stat-total");
    const solvedEl = document.getElementById("stat-solved");
    const progressEl = document.getElementById("stat-progress");
    if (totalEl) totalEl.textContent = total;
    if (solvedEl) solvedEl.textContent = solved;
    if (progressEl) progressEl.textContent = `${pct}%`;

    updateTrackerBar();
  }

  // ═══════════════════════════════════════════════════════════
  //  QUICK REFERENCE
  // ═══════════════════════════════════════════════════════════

  function renderQuickRef() {
    const grid = document.getElementById("quickref-grid");
    if (!grid) return;

    grid.innerHTML = QUICK_REF.map((item) => `
      <div class="quickref-card animate-in">
        <div class="quickref-header">
          <h3>${item.title}</h3>
          <span class="quickref-category">${item.category}</span>
        </div>
        <div class="card-code-wrapper">
          <button class="copy-btn" data-code="${escapeAttr(item.code)}" title="Copy">📋</button>
          <pre><code>${highlightSQL(item.code)}</code></pre>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigator.clipboard.writeText(btn.dataset.code).then(() => showToast("Copied to clipboard! ✅"));
      });
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  MODAL
  // ═══════════════════════════════════════════════════════════

  function setupModal() {
    const overlay = document.getElementById("modal-overlay");
    const closeBtn = document.getElementById("modal-close");

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (overlay) overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }

  function showProblemModal(prob) {
    const body = document.getElementById("modal-body");
    const overlay = document.getElementById("modal-overlay");
    if (!body || !overlay) return;

    body.innerHTML = `
      <div class="modal-problem">
        <div class="modal-title-row">
          <h2><span class="problem-number">#${prob.id}</span> ${prob.title}</h2>
          <a href="${prob.link}" target="_blank" class="btn btn-primary btn-sm">Open on LeetCode ↗</a>
        </div>
        <div class="modal-meta">
          <span class="difficulty-badge diff-${prob.difficulty.toLowerCase()}">${prob.difficulty}</span>
          <span class="modal-category">${prob.category}</span>
        </div>

        <div class="modal-section">
          <h3>🔑 Key Concepts</h3>
          <div class="concept-tags">
            ${prob.concepts.map((c) => `<span class="concept-tag">${c}</span>`).join("")}
          </div>
        </div>

        ${PROBLEM_VIZS[prob.id] ? `<div class="modal-section"><h3>📊 Visual Example</h3><div class="modal-viz">${PROBLEM_VIZS[prob.id]()}</div></div>` : ''}

        <div class="modal-section hint-section">
          <h3>💡 Hint</h3>
          <p>${prob.hint}</p>
        </div>

        <div class="modal-section">
          <h3>🚀 Approach & Solution</h3>
          <div class="card-code-wrapper modal-code">
            <button class="copy-btn" data-code="${escapeAttr(prob.approach)}" title="Copy">📋</button>
            <pre><code>${highlightSQL(prob.approach)}</code></pre>
          </div>
        </div>

        <div class="modal-section">
          <h3>📚 Related Concepts</h3>
          <div class="related-concepts">
            ${prob.concepts.map((c) => {
      const card = CONCEPT_CARDS.find((cc) =>
        cc.title.toLowerCase().includes(c.toLowerCase()) ||
        c.toLowerCase().includes(cc.id.split("-")[0])
      );
      return card
        ? `<button class="related-btn" data-concept-id="${card.id}">${card.icon} ${card.title}</button>`
        : "";
    }).join("")}
          </div>
        </div>
      </div>
    `;

    // Copy in modal
    body.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigator.clipboard.writeText(btn.dataset.code).then(() => showToast("Copied to clipboard! ✅"));
      });
    });

    // Related concept links
    body.querySelectorAll(".related-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal();
        const card = document.querySelector(`[data-category] .card-title`);
        const section = document.getElementById("concepts");
        if (section) section.scrollIntoView({ behavior: "smooth" });
      });
    });

    overlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const overlay = document.getElementById("modal-overlay");
    if (overlay) overlay.classList.add("hidden");
    document.body.style.overflow = "";
  }

  // ═══════════════════════════════════════════════════════════
  //  SEARCH
  // ═══════════════════════════════════════════════════════════

  function setupSearch() {
    const input = document.getElementById("global-search");
    const results = document.getElementById("search-results");
    if (!input || !results) return;

    input.addEventListener("input", () => {
      const query = input.value.toLowerCase().trim();
      if (query.length < 2) {
        results.classList.add("hidden");
        return;
      }

      const matches = [];

      // Search concepts
      CONCEPT_CARDS.forEach((c) => {
        if (
          c.title.toLowerCase().includes(query) ||
          c.summary.toLowerCase().includes(query) ||
          c.syntax.toLowerCase().includes(query) ||
          c.keyPoints.some((p) => p.toLowerCase().includes(query))
        ) {
          matches.push({
            type: "concept",
            icon: c.icon,
            title: c.title,
            subtitle: c.summary,
            action: () => {
              // Set filter and scroll
              document.querySelector(`.filter-btn[data-filter="${c.category}"]`)?.click();
              setTimeout(() => {
                document.getElementById("concepts")?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            },
          });
        }
      });

      // Search problems
      PROBLEMS.forEach((p) => {
        if (
          p.title.toLowerCase().includes(query) ||
          p.id.toString().includes(query) ||
          p.concepts.some((c) => c.toLowerCase().includes(query)) ||
          p.hint.toLowerCase().includes(query)
        ) {
          matches.push({
            type: "problem",
            icon: "🎯",
            title: `#${p.id} ${p.title}`,
            subtitle: p.concepts.join(", "),
            action: () => showProblemModal(p),
          });
        }
      });

      // Search patterns
      PATTERNS.forEach((p) => {
        if (
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.template.toLowerCase().includes(query)
        ) {
          matches.push({
            type: "pattern",
            icon: p.icon,
            title: p.title,
            subtitle: p.description,
            action: () => {
              document.getElementById("patterns")?.scrollIntoView({ behavior: "smooth" });
            },
          });
        }
      });

      // Search quick ref
      QUICK_REF.forEach((q) => {
        if (
          q.title.toLowerCase().includes(query) ||
          q.code.toLowerCase().includes(query)
        ) {
          matches.push({
            type: "quickref",
            icon: "📖",
            title: q.title,
            subtitle: q.category,
            action: () => {
              document.getElementById("quick-ref")?.scrollIntoView({ behavior: "smooth" });
            },
          });
        }
      });

      if (matches.length === 0) {
        results.innerHTML = `<div class="search-empty">No results found for "${query}"</div>`;
      } else {
        results.innerHTML = matches
          .slice(0, 12)
          .map(
            (m, i) => `
          <div class="search-item" data-index="${i}">
            <span class="search-icon">${m.icon}</span>
            <div class="search-text">
              <span class="search-title">${highlightMatch(m.title, query)}</span>
              <span class="search-subtitle">${m.subtitle.substring(0, 80)}</span>
            </div>
            <span class="search-type">${m.type}</span>
          </div>`
          )
          .join("");

        results.querySelectorAll(".search-item").forEach((item) => {
          const i = parseInt(item.dataset.index);
          item.addEventListener("click", () => {
            matches[i].action();
            input.value = "";
            results.classList.add("hidden");
          });
        });
      }

      results.classList.remove("hidden");
    });

    // Close on outside click
    document.addEventListener("click", (e) => {
      if (!input.contains(e.target) && !results.contains(e.target)) {
        results.classList.add("hidden");
      }
    });

    // Close on Escape
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        input.value = "";
        results.classList.add("hidden");
        input.blur();
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  KEYBOARD SHORTCUTS
  // ═══════════════════════════════════════════════════════════

  function setupKeyboard() {
    document.addEventListener("keydown", (e) => {
      // Cmd+K or Ctrl+K → focus search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }

      // Escape → close modal
      if (e.key === "Escape") {
        closeModal();
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  BACK TO TOP
  // ═══════════════════════════════════════════════════════════

  function setupBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;

    window.addEventListener("scroll", () => {
      btn.classList.toggle("hidden", window.scrollY < 400);
    });

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  ANIMATIONS
  // ═══════════════════════════════════════════════════════════

  function animateOnScroll() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".animate-in, .pipeline-step, .section-header").forEach((el) => {
      observer.observe(el);
    });
  }

  function animateCards(container) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.05 }
    );

    container.querySelectorAll(".animate-in").forEach((el) => {
      observer.observe(el);
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  UTILITIES
  // ═══════════════════════════════════════════════════════════

  function highlightSQL(code) {
    // Escape HTML first
    let escaped = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // SQL keywords
    const keywords = [
      "SELECT", "FROM", "WHERE", "JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN",
      "FULL OUTER JOIN", "CROSS JOIN", "ON", "AND", "OR", "NOT", "IN", "EXISTS",
      "NOT IN", "NOT EXISTS", "IS NULL", "IS NOT NULL", "AS", "DISTINCT",
      "GROUP BY", "HAVING", "ORDER BY", "ASC", "DESC", "LIMIT", "OFFSET",
      "UNION", "UNION ALL", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM",
      "DELETE", "CREATE", "TABLE", "DROP", "ALTER", "WITH", "RECURSIVE",
      "CASE", "WHEN", "THEN", "ELSE", "END", "BETWEEN", "LIKE", "ILIKE",
      "SIMILAR TO", "OVER", "PARTITION BY", "ROWS BETWEEN", "UNBOUNDED PRECEDING",
      "UNBOUNDED FOLLOWING", "CURRENT ROW", "PRECEDING", "FOLLOWING", "WINDOW",
      "USING", "RETURNING", "FILTER", "INTO", "IF", "BEGIN", "COMMIT",
      "NULLS FIRST", "NULLS LAST", "FETCH FIRST", "ROWS ONLY",
      "IS DISTINCT FROM", "IS NOT DISTINCT FROM", "ANY", "ALL"
    ];

    // SQL functions
    const functions = [
      "COUNT", "SUM", "AVG", "MIN", "MAX", "ROUND", "COALESCE", "NULLIF",
      "CAST", "CONCAT", "CONCAT_WS", "LENGTH", "CHAR_LENGTH", "UPPER", "LOWER",
      "INITCAP", "SUBSTRING", "SUBSTR", "LEFT", "RIGHT", "TRIM", "LTRIM", "RTRIM",
      "REPLACE", "POSITION", "LPAD", "RPAD", "TO_CHAR", "TO_DATE", "TO_NUMBER",
      "DATE_TRUNC", "DATE_PART", "EXTRACT", "NOW", "CURRENT_DATE", "CURRENT_TIMESTAMP",
      "AGE", "INTERVAL", "ROW_NUMBER", "RANK", "DENSE_RANK", "NTILE",
      "LAG", "LEAD", "FIRST_VALUE", "LAST_VALUE", "NTH_VALUE",
      "PERCENT_RANK", "CUME_DIST", "STRING_AGG", "ARRAY_AGG",
      "REGEXP_MATCHES", "generate_series", "GREATEST", "LEAST",
      "ABS", "CEIL", "FLOOR", "MOD", "POWER", "SQRT", "SIGN"
    ];

    // Comments
    escaped = escaped.replace(/(--[^\n]*)/g, '<span class="sql-comment">$1</span>');

    // Strings
    escaped = escaped.replace(/('(?:[^'\\]|\\.)*')/g, '<span class="sql-string">$1</span>');

    // Numbers (not inside comments/strings)
    escaped = escaped.replace(/\b(\d+\.?\d*)\b/g, '<span class="sql-number">$1</span>');

    // Keywords (case insensitive, whole words)
    keywords.sort((a, b) => b.length - a.length); // longest first
    keywords.forEach((kw) => {
      const regex = new RegExp(`\\b(${kw.replace(/\s+/g, "\\s+")})\\b`, "gi");
      escaped = escaped.replace(regex, (match) => {
        // Don't highlight if inside a span already
        return `<span class="sql-keyword">${match}</span>`;
      });
    });

    // Functions
    functions.forEach((fn) => {
      const regex = new RegExp(`\\b(${fn})\\b(?=\\s*\\()`, "gi");
      escaped = escaped.replace(regex, '<span class="sql-function">$1</span>');
      // Also catch standalone (no parens)
      const regex2 = new RegExp(`\\b(${fn})\\b`, "gi");
      if (["INTERVAL", "CURRENT_DATE", "CURRENT_TIMESTAMP", "NOW"].includes(fn)) {
        escaped = escaped.replace(regex2, '<span class="sql-function">$1</span>');
      }
    });

    return escaped;
  }

  function escapeAttr(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightMatch(text, query) {
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return text.replace(regex, '<mark>$1</mark>');
  }

  function formatCategory(cat) {
    const names = {
      select: "Select", joins: "Joins", aggregates: "Aggregates",
      sorting: "Sorting", advanced: "Advanced", subqueries: "Subqueries",
      strings: "Strings", window: "Window", datetime: "Date/Time", nulls: "NULLs"
    };
    return names[cat] || cat;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2000);
  }
})();
