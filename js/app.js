/**
 * Main Application Controller for LET Review Progress Tracker (v2)
 * Manages view routing, DOM rendering, interactive checklists, auto-saving notes, search, and review session modal.
 */

document.addEventListener("DOMContentLoaded", () => {
  const storage = window.letStorage;

  // App State
  let currentView = "dashboard"; // 'dashboard' | 'domain-a' | 'domain-b' | etc. | 'search'
  let currentFilter = "all"; // 'all' | 'remaining' | 'completed'
  let searchQuery = "";
  let reviewQueue = [];
  let currentReviewIndex = 0;
  let saveDebounceTimers = {};

  // DOM Cache
  const viewContainer = document.getElementById("view-container");
  const navItems = document.querySelectorAll(".nav-item");
  const searchInput = document.getElementById("search-input");
  const btnStartReview = document.getElementById("btn-start-review");
  const btnMobileMenu = document.getElementById("btn-mobile-menu");
  const sidebar = document.getElementById("sidebar");
  const reviewModal = document.getElementById("review-modal");
  const btnCloseModal = document.getElementById("btn-close-modal");
  const btnSkipReview = document.getElementById("btn-skip-review");
  const btnCompleteNextReview = document.getElementById("btn-complete-next");
  const btnExport = document.getElementById("btn-export");
  const btnImport = document.getElementById("btn-import");
  const importFileInput = document.getElementById("import-file-input");
  const btnReset = document.getElementById("btn-reset");
  const themeToggle = document.getElementById("theme-toggle");

  // Initial Setup
  init();

  function init() {
    updateSidebarProgress();
    render();
    bindEvents();
    checkThemePreference();
  }

  function bindEvents() {
    // Navigation items
    navItems.forEach(item => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const targetView = item.dataset.view;
        if (targetView) {
          switchView(targetView);
          closeMobileSidebar();
        }
      });
    });

    // Global Search
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        if (searchQuery.trim().length > 0) {
          currentView = "search";
          updateNavActiveState("search");
        } else if (currentView === "search") {
          currentView = "dashboard";
          updateNavActiveState("dashboard");
        }
        render();
      });
    }

    // Review Session Modal Trigger
    if (btnStartReview) {
      btnStartReview.addEventListener("click", startReviewSession);
    }

    // Review Modal Buttons
    if (btnCloseModal) {
      btnCloseModal.addEventListener("click", closeReviewModal);
    }
    if (btnSkipReview) {
      btnSkipReview.addEventListener("click", skipReviewItem);
    }
    if (btnCompleteNextReview) {
      btnCompleteNextReview.addEventListener("click", completeAndNextReviewItem);
    }

    // Mobile Sidebar Toggle
    if (btnMobileMenu) {
      btnMobileMenu.addEventListener("click", () => {
        sidebar.classList.toggle("mobile-open");
      });
    }

    // Export & Import & Reset Data
    if (btnExport) {
      btnExport.addEventListener("click", () => {
        storage.exportJSON();
        showToast("Exported review data JSON backup.");
      });
    }

    if (btnImport && importFileInput) {
      btnImport.addEventListener("click", () => importFileInput.click());
      importFileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            const success = storage.importJSON(evt.target.result);
            if (success) {
              updateSidebarProgress();
              render();
              showToast("Successfully restored data backup!");
            } else {
              alert("Error importing file. Please select a valid JSON backup.");
            }
          };
          reader.readAsText(file);
        }
      });
    }

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (confirm("Are you sure you want to reset all progress and custom notes back to default?")) {
          storage.resetAll();
          updateSidebarProgress();
          render();
          showToast("Progress reset to default state.");
        }
      });
    }

    // Theme Toggle
    if (themeToggle) {
      themeToggle.addEventListener("click", toggleTheme);
    }
  }

  function closeMobileSidebar() {
    if (sidebar) sidebar.classList.remove("mobile-open");
  }

  function switchView(viewName) {
    currentView = viewName;
    if (viewName !== "search" && searchInput) {
      searchInput.value = "";
      searchQuery = "";
    }
    updateNavActiveState(viewName);
    render();
  }

  function updateNavActiveState(viewName) {
    navItems.forEach(item => {
      if (item.dataset.view === viewName) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  function updateSidebarProgress() {
    const stats = storage.getSummaryStats();
    const fill = document.getElementById("sb-progress-fill");
    const percentText = document.getElementById("sb-progress-percent");

    if (fill) fill.style.width = `${stats.overallPercentage}%`;
    if (percentText) percentText.textContent = `${stats.overallPercentage}%`;

    // Update domain nav badges
    storage.getDomains().forEach(domain => {
      const domStats = storage.getDomainStats(domain.id);
      const badge = document.getElementById(`nav-badge-${domain.id}`);
      if (badge) {
        badge.textContent = `${domStats.percentage}%`;
      }
    });

    const genStats = storage.getGenSummaryStats();
    const genBadge = document.getElementById("nav-badge-gen-ed");
    if (genBadge) {
      genBadge.textContent = `${genStats.overallPercentage}%`;
    }
  }

  /**
   * Main Render Router
   */
  function render() {
    if (!viewContainer) return;

    if (currentView === "dashboard") {
      renderDashboard();
    } else if (currentView === "general-education") {
      renderGeneralEducation();
    } else if (currentView.startsWith("domain-")) {
      renderDomainDetail(currentView);
    } else if (currentView === "search") {
      renderSearchResults();
    }
  }

  /**
   * Render General Education Overview
   */
  function renderGeneralEducation() {
    const stats = storage.getGenSummaryStats();
    const domains = storage.getGenDomains();

    let html = `
      <div class="page-header">
        <h1 class="page-title">General Education Progress</h1>
        <p class="page-subtitle">General Education subjects with competencies, completion tracking, and personal notes.</p>
      </div>

      <div class="overall-progress-card">
        <div class="op-header">
          <div class="op-title-area">
            <h2>General Education Completion</h2>
            <p>${stats.completedObjectives} of ${stats.totalObjectives} objectives completed across ${stats.totalDomains} subjects</p>
          </div>
          <div class="op-percentage">${stats.overallPercentage}%</div>
        </div>
        <div class="op-progress-bar-bg">
          <div class="op-progress-bar-fill" style="width: ${stats.overallPercentage}%"></div>
        </div>
      </div>

      <div class="summary-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper blue">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.totalDomains}</h3>
            <p>Total Subjects</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper emerald">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.completedObjectives}</h3>
            <p>Completed Objectives</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper slate">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.totalObjectives}</h3>
            <p>Total Objectives</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper amber">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.remainingObjectives}</h3>
            <p>Remaining Objectives</p>
          </div>
        </div>
      </div>

      <div class="section-title-row">
        <h2>General Education Subjects</h2>
      </div>

      <div class="domain-cards-list">
    `;

    domains.forEach(domain => {
      const domStats = storage.getDomainStats(domain.id);
      html += `
        <div class="domain-card" id="card-${domain.id}">
          <div class="domain-card-header" onclick="window.toggleDomainCard('${domain.id}')">
            <div class="domain-info-group">
              <div class="domain-badge-col">
                <span class="domain-badge">${domain.code}</span>
                <span class="domain-item-count-badge">${domain.itemCount || 0} items</span>
              </div>
              <div class="domain-title-text">
                <h3>${domain.title}</h3>
                <p>${domain.description}</p>
              </div>
            </div>
            <div class="domain-stats-group">
              <div class="domain-progress-stat">
                <div class="percent">${domStats.percentage}%</div>
                <div class="count">${domStats.completedObjectives} / ${domStats.totalObjectives} objectives</div>
              </div>
              <div class="domain-progress-mini-bar">
                <div class="domain-progress-mini-fill" style="width: ${domStats.percentage}%"></div>
              </div>
              <button class="btn-expand" aria-label="Expand subject competencies">
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7"></path></svg>
              </button>
            </div>
          </div>
          <div class="domain-card-body">
            ${renderDomainTopicsMarkup(domain)}
          </div>
        </div>
      `;
    });

    html += `</div>`;
    viewContainer.innerHTML = html;
    attachObjectiveEventListeners();
  }

  /**
   * Render Dashboard Overview
   */
  function renderDashboard() {
    const stats = storage.getSummaryStats();
    const domains = storage.getDomains();

    let html = `
      <div class="page-header">
        <h1 class="page-title">LET Review Progress Tracker</h1>
        <p class="page-subtitle">Licensure Examination for Teachers — Professional Education Domains & Objectives</p>
        <div class="dashboard-hero-badge">
          <div class="badge-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L2 7l10 4 10-4-10-4z"></path><path d="M2 7l10 4 10-4"></path><path d="M6 10.5v4.5c0 4 4.5 6.5 6 6.5s6-2.5 6-6.5v-4.5"></path><path d="M10 12l2 2 4-4"></path></svg>
          </div>
          <div class="badge-content">
            <span class="badge-title">PADAYON FUTURE LPT</span>
            <span class="badge-subtitle">Your dedication today creates the educator you will become tomorrow.</span>
          </div>
        </div>
      </div>

      <!-- Overall Completion Banner -->
      <div class="overall-progress-card">
        <div class="op-header">
          <div class="op-title-area">
            <h2>Overall Preparation Progress</h2>
            <p>${stats.completedObjectives} of ${stats.totalObjectives} objectives completed across 5 domains</p>
          </div>
          <div class="op-percentage">${stats.overallPercentage}%</div>
        </div>
        <div class="op-progress-bar-bg">
          <div class="op-progress-bar-fill" style="width: ${stats.overallPercentage}%"></div>
        </div>
      </div>

      <!-- Metrics Summary Cards -->
      <div class="summary-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper blue">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.totalDomains}</h3>
            <p>Total Domains</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper amber">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.totalTopics}</h3>
            <p>Total Topics</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper slate">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.totalObjectives}</h3>
            <p>Total Objectives</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper emerald">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.completedObjectives}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper blue">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${stats.remainingObjectives}</h3>
            <p>Remaining</p>
          </div>
        </div>
      </div>

      <!-- Recommended Order of Review Strategy Roadmap Card -->
      <div class="roadmap-card">
        <div class="roadmap-header">
          <div class="roadmap-icon">📌</div>
          <div>
            <h3>Recommended Order of Review</h3>
            <p style="font-size: 0.85rem; color: var(--slate-500);">Strategic study sequence to maximize LET exam retention and score weight</p>
          </div>
        </div>
        <div class="roadmap-steps-grid">
          <div class="roadmap-step-item">
            <span class="step-number-pill">Step 1 • Foundation</span>
            <h4>Child & Adolescent Dev + Teaching Profession</h4>
            <p>Build your foundational mastery in psychological theories, learning styles, laws, and professional standards.</p>
          </div>

          <div class="roadmap-step-item" style="border-color: var(--primary-border);">
            <span class="step-number-pill" style="background: var(--amber-light); color: #d97706;">Step 2 • Highest Weight (45 Items)</span>
            <h4>Curriculum, Methods & EdTech</h4>
            <p>Focus heavily here! Carries the highest total exam score percentage across lesson models, 21st-century literacies & ICT.</p>
          </div>

          <div class="roadmap-step-item">
            <span class="step-number-pill">Step 3 • Technical</span>
            <h4>Assessment of Learning (22 Items)</h4>
            <p>Master test construction rules, TOS grids, and statistical calculations (mean, median, mode, SD, z-scores).</p>
          </div>

          <div class="roadmap-step-item">
            <span class="step-number-pill">Step 4 • Application</span>
            <h4>Field Study & Action Research (30 Items)</h4>
            <p>Finish with real classroom immersion scenarios, reflective teaching models (Gibbs/Schön), and Action Research steps.</p>
          </div>
        </div>
      </div>

      <!-- Domain Progress List -->
      <div class="section-title-row">
        <h2>Review Domains Breakdown</h2>
        <button class="btn-review-cta" onclick="window.startReviewSession()">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          Start Review Session
        </button>
      </div>

      <div class="domain-cards-list">
    `;

    domains.forEach(domain => {
      const domStats = storage.getDomainStats(domain.id);
      html += `
        <div class="domain-card" id="card-${domain.id}">
          <div class="domain-card-header" onclick="window.toggleDomainCard('${domain.id}')">
            <div class="domain-info-group">
              <div class="domain-badge-col">
                <span class="domain-badge">${domain.code}</span>
                <span class="domain-item-count-badge">${domain.itemCount || 0} items</span>
              </div>
              <div class="domain-title-text">
                <h3>${domain.title}</h3>
                <p>${domain.description}</p>
              </div>
            </div>
            <div class="domain-stats-group">
              <div class="domain-progress-stat">
                <div class="percent">${domStats.percentage}%</div>
                <div class="count">${domStats.completedObjectives} / ${domStats.totalObjectives} objectives</div>
              </div>
              <div class="domain-progress-mini-bar">
                <div class="domain-progress-mini-fill" style="width: ${domStats.percentage}%"></div>
              </div>
              <button class="btn-expand" aria-label="Expand domain topics">
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7"></path></svg>
              </button>
            </div>
          </div>
          <div class="domain-card-body">
            ${renderDomainTopicsMarkup(domain)}
          </div>
        </div>
      `;
    });

    html += `</div>`;
    viewContainer.innerHTML = html;
    attachObjectiveEventListeners();
  }

  /**
   * Render Domain Detail View
   */
  function renderDomainDetail(domainId) {
    const domain = storage.getDomainById(domainId);
    if (!domain) return;
    const domStats = storage.getDomainStats(domain.id);

    let html = `
      <div class="page-header">
        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
          <span class="domain-badge">${domain.code}</span>
          <span class="domain-item-count-badge" style="font-size: 0.8rem; padding: 0.25rem 0.65rem;">${domain.itemCount || 0} Exam Items</span>
          <span style="font-size: 0.85rem; font-weight: 700; color: var(--emerald);">${domStats.percentage}% Completed</span>
        </div>
        <h1 class="page-title">${domain.title}</h1>
        <p class="page-subtitle">${domain.description}</p>
      </div>

      <!-- Domain Progress Bar Banner -->
      <div class="overall-progress-card" style="padding: 1.5rem; margin-bottom: 1.5rem;">
        <div class="op-header" style="margin-bottom: 0.75rem;">
          <div class="op-title-area">
            <h2 style="font-size: 1rem;">Domain Mastery Progress</h2>
            <p>${domStats.completedObjectives} of ${domStats.totalObjectives} objectives checked</p>
          </div>
          <div class="op-percentage" style="font-size: 2rem;">${domStats.percentage}%</div>
        </div>
        <div class="op-progress-bar-bg" style="height: 10px;">
          <div class="op-progress-bar-fill" style="width: ${domStats.percentage}%"></div>
        </div>
      </div>

      <!-- Filter Controls -->
      <div class="filter-bar">
        <div class="filter-pills">
          <button class="filter-btn ${currentFilter === 'all' ? 'active' : ''}" onclick="window.setFilter('all')">All Objectives</button>
          <button class="filter-btn ${currentFilter === 'remaining' ? 'active' : ''}" onclick="window.setFilter('remaining')">Remaining</button>
          <button class="filter-btn ${currentFilter === 'completed' ? 'active' : ''}" onclick="window.setFilter('completed')">Completed</button>
        </div>
        <div style="font-size: 0.85rem; font-weight: 600; color: var(--slate-500);">
          ${domStats.completedObjectives} / ${domStats.totalObjectives} Completed
        </div>
      </div>

      <!-- Topics & Objectives -->
      <div class="domain-topics-wrapper">
        ${renderDomainTopicsMarkup(domain, currentFilter)}
      </div>
    `;

    viewContainer.innerHTML = html;
    attachObjectiveEventListeners();
  }

  /**
   * Helper to build Topics & Subtopics Markup with explicit Topic Numbers
   */
  function renderDomainTopicsMarkup(domain, filter = "all") {
    let html = "";
    domain.topics.forEach(topic => {
      html += `
        <div class="topic-container">
          <div class="topic-title-bar">
            <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
            ${topic.title}
          </div>
      `;

      topic.subtopics.forEach(sub => {
        let filteredObjs = sub.objectives;
        if (filter === "remaining") {
          filteredObjs = sub.objectives.filter(o => !o.completed);
        } else if (filter === "completed") {
          filteredObjs = sub.objectives.filter(o => o.completed);
        }

        if (filteredObjs.length === 0 && filter !== "all") {
          return; // Skip empty sections when filtered
        }

        html += `
          <div class="subtopic-block">
            <div class="subtopic-header">
              <h4>${sub.title}</h4>
              ${sub.description ? `<p>${sub.description}</p>` : ''}
            </div>
            <div class="objectives-list">
        `;

        filteredObjs.forEach(obj => {
          html += renderObjectiveCardMarkup(obj);
        });

        html += `
            </div>
          </div>
        `;
      });

      html += `</div>`;
    });
    return html;
  }

  /**
   * Objective Card Markup Generator
   */
  function renderObjectiveCardMarkup(obj) {
    const isChecked = obj.completed ? "checked" : "";
    const isCompletedClass = obj.completed ? "completed" : "";
    const formattedDate = obj.date_updated 
      ? formatDateString(obj.date_updated)
      : "Not modified yet";

    return `
      <div class="objective-item ${isCompletedClass}" id="obj-item-${obj.id}">
        <div class="obj-top-row">
          <label class="custom-checkbox">
            <input type="checkbox" id="chk-${obj.id}" data-id="${obj.id}" ${isChecked}>
            <span class="checkmark"></span>
          </label>
          <div class="obj-text-content">
            <label for="chk-${obj.id}" class="obj-title">${obj.title}</label>
            ${obj.description ? `<p class="obj-desc">${obj.description}</p>` : ''}
          </div>
        </div>

        <div class="notes-container">
          <div class="notes-header">
            <span class="notes-label">
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              Personal Notes
            </span>
            <span class="notes-saved-status" id="status-${obj.id}">${formattedDate}</span>
          </div>
          <textarea 
            class="notes-textarea" 
            id="notes-${obj.id}" 
            data-id="${obj.id}" 
            placeholder="Type your study notes, key terms, or reminders here... (Auto-saves automatically)"
          >${obj.notes || ""}</textarea>
        </div>
      </div>
    `;
  }

  /**
   * Search Results Render View
   */
  function renderSearchResults() {
    const results = storage.search(searchQuery);

    let html = `
      <div class="page-header">
        <h1 class="page-title">Search Results</h1>
        <p class="page-subtitle">Found ${results.length} objective(s) matching "${escapeHtml(searchQuery)}"</p>
      </div>
    `;

    if (results.length === 0) {
      html += `
        <div style="text-align: center; padding: 4rem 2rem; background: var(--card-bg); border-radius: var(--radius-lg); border: 1px solid var(--card-border);">
          <svg width="48" height="48" fill="none" stroke="var(--slate-400)" stroke-width="1.5" viewBox="0 0 24 24" style="margin-bottom: 1rem;"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          <h3 style="font-size: 1.1rem; color: var(--slate-700);">No matching objectives or notes found</h3>
          <p style="font-size: 0.9rem; color: var(--slate-500); margin-top: 0.5rem;">Try searching for different keywords like "Piaget", "Bloom", "CIPP", "RA 7836", or "PPST".</p>
        </div>
      `;
    } else {
      html += `<div class="objectives-list">`;
      results.forEach(obj => {
        html += `
          <div style="margin-bottom: 0.5rem; font-size: 0.8rem; font-weight: 700; color: var(--primary); display: flex; align-items: center; gap: 0.5rem;">
            <span>${obj.domainCode}: ${obj.domainTitle}</span> &bull; <span>${obj.topicTitle}</span>
          </div>
          ${renderObjectiveCardMarkup(obj)}
          <div style="height: 1.25rem;"></div>
        `;
      });
      html += `</div>`;
    }

    viewContainer.innerHTML = html;
    attachObjectiveEventListeners();
  }

  /**
   * Attach Listeners to Objective Checkboxes & Textareas
   */
  function attachObjectiveEventListeners() {
    // Checkboxes
    document.querySelectorAll('.custom-checkbox input[type="checkbox"]').forEach(chk => {
      chk.addEventListener("change", (e) => {
        const objId = e.target.dataset.id;
        const isChecked = e.target.checked;
        storage.toggleObjective(objId, isChecked);

        const cardItem = document.getElementById(`obj-item-${objId}`);
        if (cardItem) {
          if (isChecked) {
            cardItem.classList.add("completed");
          } else {
            cardItem.classList.remove("completed");
          }
        }

        updateSidebarProgress();
        showToast(isChecked ? "Objective marked completed!" : "Objective unmarked.");
      });
    });

    // Textareas for Notes
    document.querySelectorAll(".notes-textarea").forEach(txt => {
      txt.addEventListener("input", (e) => {
        const objId = e.target.dataset.id;
        const value = e.target.value;
        const statusEl = document.getElementById(`status-${objId}`);

        if (statusEl) statusEl.textContent = "Saving...";

        // Debounce auto-save
        if (saveDebounceTimers[objId]) clearTimeout(saveDebounceTimers[objId]);
        saveDebounceTimers[objId] = setTimeout(() => {
          const updatedObj = storage.saveNotes(objId, value);
          if (statusEl && updatedObj) {
            statusEl.textContent = "Saved just now";
          }
        }, 600);
      });

      txt.addEventListener("blur", (e) => {
        const objId = e.target.dataset.id;
        const value = e.target.value;
        if (saveDebounceTimers[objId]) clearTimeout(saveDebounceTimers[objId]);
        const updatedObj = storage.saveNotes(objId, value);
        const statusEl = document.getElementById(`status-${objId}`);
        if (statusEl && updatedObj) {
          statusEl.textContent = formatDateString(updatedObj.date_updated);
        }
      });
    });
  }

  /**
   * Review Mode Session Launcher
   */
  function startReviewSession() {
    reviewQueue = storage.getUnfinishedObjectives();
    if (reviewQueue.length === 0) {
      alert("🎉 Congratulations! You have completed all LET review objectives! You can uncheck items or reset to practice again.");
      return;
    }
    // Shuffle review queue randomly
    shuffleArray(reviewQueue);
    currentReviewIndex = 0;
    renderReviewModalItem();
    if (reviewModal) reviewModal.classList.add("active");
  }

  function renderReviewModalItem() {
    if (currentReviewIndex >= reviewQueue.length) {
      // Re-check for remaining
      reviewQueue = storage.getUnfinishedObjectives();
      if (reviewQueue.length === 0) {
        closeReviewModal();
        alert("🎉 Excellent study session! All remaining objectives are now completed.");
        return;
      }
      shuffleArray(reviewQueue);
      currentReviewIndex = 0;
    }

    const currentObj = reviewQueue[currentReviewIndex];
    const totalRemaining = reviewQueue.length;

    const modalDomainLabel = document.getElementById("rm-domain-label");
    const modalTopicLabel = document.getElementById("rm-topic-label");
    const modalTitle = document.getElementById("rm-title");
    const modalDesc = document.getElementById("rm-desc");
    const modalNotes = document.getElementById("rm-notes");
    const modalCount = document.getElementById("rm-count");

    if (modalDomainLabel) modalDomainLabel.textContent = `${currentObj.domainCode} • ${currentObj.domainTitle}`;
    if (modalTopicLabel) modalTopicLabel.textContent = `${currentObj.topicTitle} › ${currentObj.subtopicTitle}`;
    if (modalTitle) modalTitle.textContent = currentObj.title;
    if (modalDesc) modalDesc.textContent = currentObj.description || "";
    if (modalNotes) modalNotes.value = currentObj.notes || "";
    if (modalCount) modalCount.textContent = `${currentReviewIndex + 1} of ${totalRemaining} remaining`;
  }

  function completeAndNextReviewItem() {
    if (reviewQueue.length === 0) return;
    const currentObj = reviewQueue[currentReviewIndex];
    const modalNotes = document.getElementById("rm-notes");
    
    // Save notes
    if (modalNotes) {
      storage.saveNotes(currentObj.id, modalNotes.value);
    }
    // Mark complete
    storage.toggleObjective(currentObj.id, true);
    updateSidebarProgress();

    showToast("Completed! Moving to next objective...");
    // Remove from queue
    reviewQueue.splice(currentReviewIndex, 1);
    
    if (reviewQueue.length === 0) {
      closeReviewModal();
      render();
      alert("🎉 Review Session Finished! You completed all remaining items in this queue.");
      return;
    }

    renderReviewModalItem();
    render();
  }

  function skipReviewItem() {
    if (reviewQueue.length <= 1) {
      showToast("Only 1 objective left in this queue!");
      return;
    }
    const modalNotes = document.getElementById("rm-notes");
    if (modalNotes && reviewQueue[currentReviewIndex]) {
      storage.saveNotes(reviewQueue[currentReviewIndex].id, modalNotes.value);
    }
    currentReviewIndex = (currentReviewIndex + 1) % reviewQueue.length;
    renderReviewModalItem();
  }

  function closeReviewModal() {
    if (reviewModal) reviewModal.classList.remove("active");
  }

  /**
   * Window Level Helper Functions for inline onclicks
   */
  window.toggleDomainCard = function(domainId) {
    const card = document.getElementById(`card-${domainId}`);
    if (card) {
      card.classList.toggle("expanded");
    }
  };

  window.setFilter = function(filterName) {
    currentFilter = filterName;
    render();
  };

  window.startReviewSession = startReviewSession;

  /**
   * Utilities
   */
  function formatDateString(isoString) {
    if (!isoString) return "";
    try {
      const d = new Date(isoString);
      return `Saved ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } catch(e) {
      return "";
    }
  }

  function showToast(message) {
    let toastContainer = document.querySelector(".toast-container");
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.className = "toast-container";
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <svg width="18" height="18" fill="none" stroke="#10b981" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
      <span>${escapeHtml(message)}</span>
    `;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  function toggleTheme() {
    const currentTheme = document.body.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", newTheme);
    localStorage.setItem("let_tracker_theme", newTheme);
  }

  function checkThemePreference() {
    const savedTheme = localStorage.getItem("let_tracker_theme");
    if (savedTheme) {
      document.body.setAttribute("data-theme", savedTheme);
    }
  }

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
});
