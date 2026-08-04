/**
 * Main Application Controller for LET Review Progress Tracker (v2)
 * Manages view routing, DOM rendering, interactive checklists, auto-saving notes, search, and review session modal.
 */

document.addEventListener("DOMContentLoaded", () => {
  const storage = window.letStorage;

  // App State
  let currentView = "dashboard"; // 'dashboard' | 'mock-exam-tracker' | 'domain-a' | 'domain-b' | etc. | 'search'
  let currentFilter = "all"; // 'all' | 'remaining' | 'completed'
  let mockSubjectFilter = "ALL"; // 'ALL' | 'PROF ED' | 'GEN ED' | 'MAJORSHIP'
  let searchQuery = "";
  let reviewQueue = [];
  let currentReviewIndex = 0;
  let saveDebounceTimers = {};
  let lineChartInstance = null;
  let barChartInstance = null;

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

  // Mock Exam Modal Cache
  const mockModal = document.getElementById("mock-exam-modal");
  const mockForm = document.getElementById("mock-exam-form");
  const btnCloseMockModal = document.getElementById("btn-close-mock-modal");
  const btnCancelMockModal = document.getElementById("btn-cancel-mock-modal");
  const inputItems = document.getElementById("mock-exam-items");
  const inputScore = document.getElementById("mock-exam-score");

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

    // Mock Exam Modal Events
    if (btnCloseMockModal) {
      btnCloseMockModal.addEventListener("click", closeMockModal);
    }
    if (btnCancelMockModal) {
      btnCancelMockModal.addEventListener("click", closeMockModal);
    }
    if (inputItems && inputScore) {
      inputItems.addEventListener("input", updateLiveCalculation);
      inputScore.addEventListener("input", updateLiveCalculation);
    }
    if (mockForm) {
      mockForm.addEventListener("submit", handleMockFormSubmit);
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

    // Update mock exams badge count
    const mockBadge = document.getElementById("nav-badge-mock-exams");
    if (mockBadge && storage.getMockExams) {
      const mockList = storage.getMockExams("ALL");
      mockBadge.textContent = mockList.length;
    }
  }

  /**
   * Main Render Router
   */
  function render() {
    if (!viewContainer) return;

    if (currentView === "dashboard") {
      renderDashboard();
    } else if (currentView === "mock-exam-tracker") {
      renderMockExamTracker();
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
   * Render Mock Board Exam Progress Tracker View
   */
  function renderMockExamTracker() {
    const summary = storage.getMockSummaryStats();
    const subjectStats = storage.getSubjectPerformanceSummary();
    const insights = storage.getAIPerformanceInsights();
    const examRecords = storage.getMockExams(mockSubjectFilter);

    let html = `
      <div class="page-header page-header-flex">
        <div>
          <h1 class="page-title">Mock Board Exam Progress Tracker</h1>
          <p class="page-subtitle">Record, monitor, and analyze your performance across PROF ED, GEN ED, and MAJORSHIP mock examinations.</p>
        </div>
        <button class="btn-review-cta" onclick="window.openMockModal()">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"></path></svg>
          Add Mock Exam Result
        </button>
      </div>

      <!-- Dashboard Summary Cards (5 Cards) -->
      <div class="summary-grid mock-summary-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper blue">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${summary.totalExams}</h3>
            <p>Total Exams</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper purple">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${summary.averageScore}%</h3>
            <p>Average Score</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper emerald">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${summary.highestScore}%</h3>
            <p>Highest Score</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper slate">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${summary.latestScore}%</h3>
            <p>Latest Exam Result</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon-wrapper ${summary.improvementPercent >= 0 ? 'emerald' : 'amber'}">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
          </div>
          <div class="stat-info">
            <h3>${summary.improvementSign}${summary.improvementPercent}%</h3>
            <p>Improvement</p>
          </div>
        </div>
      </div>

      <!-- Charts & Visualizations Section -->
      <div class="charts-row">
        <div class="chart-card">
          <div class="chart-card-header">
            <h3>Score Progress Over Time</h3>
            <span class="chart-subtitle">Chronological score trend across exam attempts</span>
          </div>
          <div class="chart-container">
            <canvas id="lineChartProgress"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <div class="chart-card-header">
            <h3>Subject Performance Comparison</h3>
            <span class="chart-subtitle">Average & Highest scores across PROF ED, GEN ED, MAJORSHIP</span>
          </div>
          <div class="chart-container">
            <canvas id="barChartComparison"></canvas>
          </div>
        </div>
      </div>

      <!-- AI-Style Performance Analysis Section -->
      <div class="ai-insights-card">
        <div class="ai-insights-header">
          <div class="ai-icon-badge">
            <svg width="22" height="22" fill="none" stroke="#8b5cf6" stroke-width="2" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          </div>
          <div>
            <h2>AI Performance Insights & Recommendations</h2>
            <p>Automated diagnostic feedback based on your mock exam results</p>
          </div>
        </div>
        <div class="ai-insights-list">
          ${insights.map(item => `
            <div class="ai-insight-item">
              <span class="ai-bullet">•</span>
              <div class="ai-insight-text">${item}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Subject Performance Summary Section -->
      <div class="content-card" style="margin-top: 1.5rem;">
        <div class="card-title-header">
          <h2>Subject Performance Summary</h2>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Average Score</th>
                <th>Highest Score</th>
                <th>Lowest Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${subjectStats.map(s => {
                let badgeClass = "badge-amber";
                if (s.status === "Excellent") badgeClass = "badge-emerald";
                else if (s.status === "Good") badgeClass = "badge-blue";
                else if (s.status === "Improving") badgeClass = "badge-amber";
                else if (s.status === "Needs More Review") badgeClass = "badge-red";

                return `
                  <tr>
                    <td><strong>${s.subject}</strong></td>
                    <td><span class="score-pill">${s.averageScore}%</span></td>
                    <td><span class="score-pill score-pill-high">${s.highestScore}%</span></td>
                    <td><span class="score-pill score-pill-low">${s.lowestScore}%</span></td>
                    <td><span class="status-badge ${badgeClass}">${s.status}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Mock Exam Records Table -->
      <div class="content-card" style="margin-top: 1.5rem;">
        <div class="table-controls-header">
          <h2>Mock Exam Records</h2>
          <div class="table-filter-group">
            <span class="filter-label">Filter Subject:</span>
            <button class="filter-chip ${mockSubjectFilter === 'ALL' ? 'active' : ''}" onclick="window.filterMockSubject('ALL')">All</button>
            <button class="filter-chip ${mockSubjectFilter === 'PROF ED' ? 'active' : ''}" onclick="window.filterMockSubject('PROF ED')">PROF ED</button>
            <button class="filter-chip ${mockSubjectFilter === 'GEN ED' ? 'active' : ''}" onclick="window.filterMockSubject('GEN ED')">GEN ED</button>
            <button class="filter-chip ${mockSubjectFilter === 'MAJORSHIP' ? 'active' : ''}" onclick="window.filterMockSubject('MAJORSHIP')">MAJORSHIP</button>
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Exam No.</th>
                <th>Date</th>
                <th>Subject</th>
                <th>Total Items</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Remarks</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${examRecords.length === 0 ? `
                <tr>
                  <td colspan="8" style="text-align: center; padding: 2rem; color: var(--slate-500);">
                    No mock exam records found for this subject filter.
                  </td>
                </tr>
              ` : examRecords.map(item => {
                let remarkBadgeClass = "badge-amber";
                if (item.remarks === "Excellent") remarkBadgeClass = "badge-emerald";
                else if (item.remarks === "Good") remarkBadgeClass = "badge-blue";
                else if (item.remarks === "Needs Improvement") remarkBadgeClass = "badge-amber";
                else remarkBadgeClass = "badge-red";

                return `
                  <tr>
                    <td><strong>${escapeHtml(item.exam_number)}</strong></td>
                    <td>${item.exam_date}</td>
                    <td><span class="subject-tag">${item.subject}</span></td>
                    <td>${item.total_items}</td>
                    <td><strong>${item.score}</strong> / ${item.total_items}</td>
                    <td><span class="score-pct-badge">${item.percentage}%</span></td>
                    <td><span class="status-badge ${remarkBadgeClass}">${item.remarks}</span></td>
                    <td style="text-align: right;">
                      <button class="btn-action-icon" title="Edit Record" onclick="window.editMockExam(${item.id})">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                      </button>
                      <button class="btn-action-icon btn-action-delete" title="Delete Record" onclick="window.deleteMockExam(${item.id})">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    viewContainer.innerHTML = html;

    // Render Chart.js charts asynchronously after DOM insertion
    setTimeout(() => {
      renderMockCharts();
    }, 50);
  }

  /**
   * Render Line and Bar Charts using Chart.js
   */
  function renderMockCharts() {
    if (typeof Chart === "undefined") {
      console.warn("Chart.js library is not loaded.");
      return;
    }

    const allExams = storage.getMockExams("ALL");
    const subjectStats = storage.getSubjectPerformanceSummary();

    // Destroy existing chart instances to avoid canvas reuse errors
    if (lineChartInstance) {
      lineChartInstance.destroy();
      lineChartInstance = null;
    }
    if (barChartInstance) {
      barChartInstance.destroy();
      barChartInstance = null;
    }

    // 1. Line Chart: Score Progress Over Time
    const lineCanvas = document.getElementById("lineChartProgress");
    if (lineCanvas) {
      const ctxLine = lineCanvas.getContext("2d");
      const labels = allExams.map(e => `${e.exam_number} (${e.subject.split(' ')[0]})`);
      const dataPoints = allExams.map(e => e.percentage);

      lineChartInstance = new Chart(ctxLine, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Score Percentage (%)',
            data: dataPoints,
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            fill: true,
            tension: 0.35,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#2563eb'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `Score: ${ctx.parsed.y}%`
              }
            }
          },
          scales: {
            y: {
              min: 0,
              max: 100,
              ticks: {
                callback: (val) => `${val}%`
              }
            }
          }
        }
      });
    }

    // 2. Bar Chart: Subject Performance Comparison
    const barCanvas = document.getElementById("barChartComparison");
    if (barCanvas) {
      const ctxBar = barCanvas.getContext("2d");
      const barLabels = subjectStats.map(s => s.subject);
      const avgScores = subjectStats.map(s => s.averageScore);
      const maxScores = subjectStats.map(s => s.highestScore);

      barChartInstance = new Chart(ctxBar, {
        type: 'bar',
        data: {
          labels: barLabels,
          datasets: [
            {
              label: 'Average Score (%)',
              data: avgScores,
              backgroundColor: '#2563eb',
              borderRadius: 6
            },
            {
              label: 'Highest Score (%)',
              data: maxScores,
              backgroundColor: '#10b981',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top' },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`
              }
            }
          },
          scales: {
            y: {
              min: 0,
              max: 100,
              ticks: {
                callback: (val) => `${val}%`
              }
            }
          }
        }
      });
    }
  }

  /**
   * Modal and Form Handlers for Mock Exams
   */
  function openMockModal(editId = null) {
    if (!mockModal) return;
    const titleEl = document.getElementById("mock-modal-title");
    const idInput = document.getElementById("mock-exam-id");
    const numberInput = document.getElementById("mock-exam-number");
    const dateInput = document.getElementById("mock-exam-date");
    const subjectSelect = document.getElementById("mock-exam-subject");

    if (editId) {
      const record = storage.getMockExams("ALL").find(m => m.id === parseInt(editId, 10));
      if (record) {
        if (titleEl) titleEl.textContent = "Edit Mock Exam Result";
        if (idInput) idInput.value = record.id;
        if (numberInput) numberInput.value = record.exam_number;
        if (dateInput) dateInput.value = record.exam_date;
        if (subjectSelect) subjectSelect.value = record.subject;
        if (inputItems) inputItems.value = record.total_items;
        if (inputScore) inputScore.value = record.score;
      }
    } else {
      if (titleEl) titleEl.textContent = "Add Mock Exam Result";
      if (idInput) idInput.value = "";
      const count = storage.getMockExams("ALL").length + 1;
      if (numberInput) numberInput.value = `Exam ${count}`;
      if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
      if (subjectSelect) subjectSelect.value = "PROF ED";
      if (inputItems) inputItems.value = 100;
      if (inputScore) inputScore.value = "";
    }

    updateLiveCalculation();
    mockModal.classList.add("active");
  }

  function closeMockModal() {
    if (mockModal) mockModal.classList.remove("active");
  }

  function updateLiveCalculation() {
    const items = parseInt(inputItems?.value, 10) || 0;
    const score = parseInt(inputScore?.value, 10) || 0;
    const pctEl = document.getElementById("live-calc-pct");
    const remarkEl = document.getElementById("live-calc-remark");

    if (items <= 0) {
      if (pctEl) pctEl.textContent = "0%";
      if (remarkEl) {
        remarkEl.textContent = "--";
        remarkEl.className = "live-remark-badge badge-neutral";
      }
      return;
    }

    const pct = Math.round((score / items) * 100);
    const remark = storage.computeRemarks(pct);

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (remarkEl) {
      remarkEl.textContent = remark;
      let badgeClass = "badge-neutral";
      if (remark === "Excellent") badgeClass = "badge-emerald";
      else if (remark === "Good") badgeClass = "badge-blue";
      else if (remark === "Needs Improvement") badgeClass = "badge-amber";
      else if (remark === "Needs More Review") badgeClass = "badge-red";
      remarkEl.className = `live-remark-badge ${badgeClass}`;
    }
  }

  function handleMockFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("mock-exam-id")?.value;
    const exam_number = document.getElementById("mock-exam-number")?.value.trim();
    const exam_date = document.getElementById("mock-exam-date")?.value;
    const subject = document.getElementById("mock-exam-subject")?.value;
    const total_items = parseInt(inputItems?.value, 10) || 100;
    const score = parseInt(inputScore?.value, 10) || 0;

    if (score > total_items) {
      alert("Score obtained cannot exceed total number of items!");
      return;
    }

    if (id) {
      storage.updateMockExam(id, { exam_number, exam_date, subject, total_items, score });
      showToast("Updated mock exam record!");
    } else {
      storage.addMockExam({ exam_number, exam_date, subject, total_items, score });
      showToast("Added new mock exam result!");
    }

    closeMockModal();
    updateSidebarProgress();
    render();
  }

  /**
   * Window Level Helper Functions for inline onclicks
   */
  window.openMockModal = openMockModal;
  window.editMockExam = function(id) {
    openMockModal(id);
  };
  window.deleteMockExam = function(id) {
    if (confirm("Are you sure you want to delete this mock exam result?")) {
      storage.deleteMockExam(id);
      updateSidebarProgress();
      render();
      showToast("Mock exam record deleted.");
    }
  };
  window.filterMockSubject = function(sub) {
    mockSubjectFilter = sub;
    render();
  };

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
