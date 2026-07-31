/**
 * Storage Layer for LET Review Progress Tracker (v2)
 * Manages LocalStorage, stats computation, progress checks, and notes auto-saving.
 */

const STORAGE_KEY = "let_review_tracker_v2";

class LetTrackerStorage {
  constructor() {
    const loaded = this.loadData();
    this.data = loaded.profEdData;
    this.genData = loaded.genEdData;
  }

  /**
   * Load data from LocalStorage or initialize with default LET curriculum
   */
  loadData() {
    const defaultProf = JSON.parse(JSON.stringify(INITIAL_LET_DATA));
    const defaultGen = JSON.parse(JSON.stringify(INITIAL_GEN_ED_DATA));
    let profData = defaultProf;
    let genData = defaultGen;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          profData = parsed;
        } else if (parsed && typeof parsed === "object") {
          if (Array.isArray(parsed.profEdData) && parsed.profEdData.length > 0) {
            profData = parsed.profEdData;
          }
          if (Array.isArray(parsed.genEdData) && parsed.genEdData.length > 0) {
            genData = parsed.genEdData;
          }
        }
      }
    } catch (e) {
      console.warn("Failed to read from LocalStorage, initializing default data:", e);
    }

    const initializeDataset = (dataset) => {
      dataset.forEach(domain => {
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
    };

    initializeDataset(profData);
    initializeDataset(genData);
    this.saveDataDirect({ profEdData: profData, genEdData: genData });

    return {
      profEdData: profData,
      genEdData: genData
    };
  }

  /**
   * Save current state to LocalStorage
   */
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profEdData: this.data, genEdData: this.genData }));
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
   * Get overall domain list for Professional Education
   */
  getDomains() {
    return this.data;
  }

  /**
   * Get overall domain list for General Education
   */
  getGenDomains() {
    return this.genData;
  }

  /**
   * Find domain by ID in either dataset
   */
  getDomainById(domainId) {
    return this.data.find(d => d.id === domainId) || this.genData.find(d => d.id === domainId);
  }

  /**
   * Get all objectives from a dataset flattened
   */
  getAllObjectivesFrom(dataset) {
    const list = [];
    dataset.forEach(domain => {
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
   * Get all objectives across both Professional and General Education
   */
  getAllObjectives() {
    return [
      ...this.getAllObjectivesFrom(this.data),
      ...this.getAllObjectivesFrom(this.genData)
    ];
  }

  /**
   * Toggle objective completed status
   */
  toggleObjective(objId, isCompleted) {
    let found = false;
    [this.data, this.genData].forEach(dataset => {
      dataset.forEach(domain => {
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
    [this.data, this.genData].forEach(dataset => {
      dataset.forEach(domain => {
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
   * General Education summary metrics
   */
  getGenSummaryStats() {
    let totalDomains = this.genData.length;
    let totalTopics = 0;
    let totalObjectives = 0;
    let completedObjectives = 0;

    this.genData.forEach(domain => {
      totalTopics += domain.topics.length;
      domain.topics.forEach(topic => {
        topic.subtopics.forEach(sub => {
          sub.objectives.forEach(obj => {
            totalObjectives += 1;
            if (obj.completed) completedObjectives += 1;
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
    const root = {
      profEdData: this.data,
      genEdData: this.genData
    };
    const jsonStr = JSON.stringify(root, null, 2);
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
        this.genData = JSON.parse(JSON.stringify(INITIAL_GEN_ED_DATA));
        this.save();
        return true;
      }

      if (parsed && typeof parsed === "object") {
        if (Array.isArray(parsed.profEdData)) {
          this.data = parsed.profEdData;
        }
        if (Array.isArray(parsed.genEdData)) {
          this.genData = parsed.genEdData;
        } else {
          this.genData = JSON.parse(JSON.stringify(INITIAL_GEN_ED_DATA));
        }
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
    const loaded = this.loadData();
    this.data = loaded.profEdData;
    this.genData = loaded.genEdData;
  }
}

// Global instance
window.letStorage = new LetTrackerStorage();
