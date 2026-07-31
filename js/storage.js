/**
 * Storage Layer for LET Review Progress Tracker (v2)
 * Manages LocalStorage, stats computation, progress checks, and notes auto-saving.
 */

const STORAGE_KEY = "let_review_tracker_v2";

class LetTrackerStorage {
  constructor() {
    this.data = this.loadData();
  }

  /**
   * Load data from LocalStorage or initialize with default LET curriculum
   */
  loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Failed to read from LocalStorage, initializing default data:", e);
    }
    // Deep copy of initial dataset
    const defaultData = JSON.parse(JSON.stringify(INITIAL_LET_DATA));
    // Initialize completed status & notes fields
    defaultData.forEach(domain => {
      domain.topics.forEach(topic => {
        topic.subtopics.forEach(sub => {
          sub.objectives.forEach(obj => {
            if (obj.completed === undefined) obj.completed = false;
            if (obj.notes === undefined) obj.notes = "";
            if (obj.date_updated === undefined) obj.date_updated = null;
          });
        });
      });
    });
    this.saveDataDirect(defaultData);
    return defaultData;
  }

  /**
   * Save current state to LocalStorage
   */
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error("Failed to save state to LocalStorage:", e);
    }
  }

  saveDataDirect(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save direct data:", e);
    }
  }

  /**
   * Get overall domain list
   */
  getDomains() {
    return this.data;
  }

  /**
   * Find domain by ID
   */
  getDomainById(domainId) {
    return this.data.find(d => d.id === domainId);
  }

  /**
   * Get all objectives across all domains flattened
   */
  getAllObjectives() {
    const list = [];
    this.data.forEach(domain => {
      domain.topics.forEach(topic => {
        topic.subtopics.forEach(sub => {
          sub.objectives.forEach(obj => {
            list.push({
              ...obj,
              domainId: domain.id,
              domainCode: domain.code,
              domainTitle: domain.title,
              topicTitle: topic.title,
              subtopicTitle: sub.title
            });
          });
        });
      });
    });
    return list;
  }

  /**
   * Toggle objective completed status
   */
  toggleObjective(objId, isCompleted) {
    let found = false;
    this.data.forEach(domain => {
      domain.topics.forEach(topic => {
        topic.subtopics.forEach(sub => {
          sub.objectives.forEach(obj => {
            if (obj.id === objId) {
              obj.completed = typeof isCompleted === "boolean" ? isCompleted : !obj.completed;
              obj.date_updated = new Date().toISOString();
              found = true;
            }
          });
        });
      });
    });
    if (found) {
      this.save();
    }
    return found;
  }

  /**
   * Save notes for a specific objective
   */
  saveNotes(objId, notesText) {
    let updatedObj = null;
    this.data.forEach(domain => {
      domain.topics.forEach(topic => {
        topic.subtopics.forEach(sub => {
          sub.objectives.forEach(obj => {
            if (obj.id === objId) {
              obj.notes = notesText;
              obj.date_updated = new Date().toISOString();
              updatedObj = obj;
            }
          });
        });
      });
    });
    if (updatedObj) {
      this.save();
    }
    return updatedObj;
  }

  /**
   * Overall summary metrics
   */
  getSummaryStats() {
    let totalDomains = this.data.length;
    let totalTopics = 0;
    let totalObjectives = 0;
    let completedObjectives = 0;

    this.data.forEach(domain => {
      domain.topics.forEach(topic => {
        totalTopics++;
        topic.subtopics.forEach(sub => {
          sub.objectives.forEach(obj => {
            totalObjectives++;
            if (obj.completed) {
              completedObjectives++;
            }
          });
        });
      });
    });

    const remainingObjectives = totalObjectives - completedObjectives;
    const overallPercentage = totalObjectives > 0 
      ? Math.round((completedObjectives / totalObjectives) * 100) 
      : 0;

    return {
      totalDomains,
      totalTopics,
      totalObjectives,
      completedObjectives,
      remainingObjectives,
      overallPercentage
    };
  }

  /**
   * Domain-specific summary stats
   */
  getDomainStats(domainId) {
    const domain = this.getDomainById(domainId);
    if (!domain) return null;

    let totalObjectives = 0;
    let completedObjectives = 0;
    let totalTopics = domain.topics.length;

    domain.topics.forEach(topic => {
      topic.subtopics.forEach(sub => {
        sub.objectives.forEach(obj => {
          totalObjectives++;
          if (obj.completed) completedObjectives++;
        });
      });
    });

    const percentage = totalObjectives > 0 
      ? Math.round((completedObjectives / totalObjectives) * 100) 
      : 0;

    return {
      domainId: domain.id,
      code: domain.code,
      title: domain.title,
      itemCount: domain.itemCount,
      totalTopics,
      totalObjectives,
      completedObjectives,
      remainingObjectives: totalObjectives - completedObjectives,
      percentage
    };
  }

  /**
   * Get uncompleted objectives for Review Session Mode
   */
  getUnfinishedObjectives() {
    return this.getAllObjectives().filter(obj => !obj.completed);
  }

  /**
   * Search across domain titles, topic titles, subtopics, objective text, and custom saved notes
   */
  search(query) {
    if (!query || !query.trim()) return [];
    const q = query.trim().toLowerCase();
    const all = this.getAllObjectives();

    return all.filter(obj => {
      return (
        obj.title.toLowerCase().includes(q) ||
        (obj.description && obj.description.toLowerCase().includes(q)) ||
        obj.topicTitle.toLowerCase().includes(q) ||
        obj.subtopicTitle.toLowerCase().includes(q) ||
        obj.domainTitle.toLowerCase().includes(q) ||
        (obj.notes && obj.notes.toLowerCase().includes(q))
      );
    });
  }

  /**
   * Export all user data as JSON file
   */
  exportJSON() {
    const jsonStr = JSON.stringify(this.data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LET_Review_Progress_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Import data from JSON string
   */
  importJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed) && parsed.length > 0) {
        this.data = parsed;
        this.save();
        return true;
      }
    } catch (e) {
      console.error("Invalid JSON import:", e);
    }
    return false;
  }

  /**
   * Reset all progress and notes to fresh initial data state
   */
  resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    this.data = this.loadData();
  }
}

// Global instance
window.letStorage = new LetTrackerStorage();
