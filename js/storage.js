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
    this.mockExams = loaded.mockExamData;
  }

  /**
   * Load data from LocalStorage or initialize with default LET curriculum and mock exams
   */
  loadData() {
    const defaultProf = JSON.parse(JSON.stringify(INITIAL_LET_DATA));
    const defaultGen = JSON.parse(JSON.stringify(INITIAL_GEN_ED_DATA));
    const defaultMockExams = [];

    let profData = defaultProf;
    let genData = defaultGen;
    let mockExamData = defaultMockExams;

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
          if (Array.isArray(parsed.mockExamData)) {
            mockExamData = parsed.mockExamData;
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
    this.saveDataDirect({ profEdData: profData, genEdData: genData, mockExamData: mockExamData });

    return {
      profEdData: profData,
      genEdData: genData,
      mockExamData: mockExamData
    };
  }

  /**
   * Save current state to LocalStorage
   */
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ 
        profEdData: this.data, 
        genEdData: this.genData,
        mockExamData: this.mockExams
      }));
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
   * Calculate auto-remarks based on percentage score:
   * 90-100% = Excellent
   * 80-89% = Good
   * 70-79% = Needs Improvement
   * Below 70% = Needs More Review
   */
  computeRemarks(percentage) {
    const pct = parseFloat(percentage);
    if (isNaN(pct)) return "Needs More Review";
    if (pct >= 90) return "Excellent";
    if (pct >= 80) return "Good";
    if (pct >= 70) return "Needs Improvement";
    return "Needs More Review";
  }

  /**
   * Get list of mock exams, optionally filtered by subject ('ALL' | 'PROF ED' | 'GEN ED' | 'MAJORSHIP')
   */
  getMockExams(subjectFilter = "ALL") {
    if (!this.mockExams) this.mockExams = [];
    let list = [...this.mockExams];
    if (subjectFilter && subjectFilter !== "ALL") {
      list = list.filter(item => item.subject === subjectFilter);
    }
    // Sort by exam_date ascending or by ID ascending for timeline
    return list.sort((a, b) => new Date(a.exam_date) - new Date(b.exam_date) || a.id - b.id);
  }

  /**
   * Add a new Mock Exam Result
   */
  addMockExam(payload) {
    if (!this.mockExams) this.mockExams = [];
    const totalItems = parseInt(payload.total_items, 10) || 100;
    const score = parseInt(payload.score, 10) || 0;
    const percentage = parseFloat(((score / totalItems) * 100).toFixed(2));
    const remarks = this.computeRemarks(percentage);

    const newId = this.mockExams.length > 0 ? Math.max(...this.mockExams.map(m => m.id)) + 1 : 1;
    const record = {
      id: newId,
      user_id: 1,
      exam_number: payload.exam_number || `Exam ${newId}`,
      exam_date: payload.exam_date || new Date().toISOString().slice(0, 10),
      subject: payload.subject || "PROF ED",
      total_items: totalItems,
      score: score,
      percentage: percentage,
      remarks: remarks,
      created_at: new Date().toISOString()
    };

    this.mockExams.push(record);
    this.save();
    return record;
  }

  /**
   * Update an existing Mock Exam Result by ID
   */
  updateMockExam(id, payload) {
    if (!this.mockExams) return null;
    const index = this.mockExams.findIndex(m => m.id === parseInt(id, 10));
    if (index === -1) return null;

    const totalItems = parseInt(payload.total_items, 10) || this.mockExams[index].total_items;
    const score = parseInt(payload.score, 10) !== undefined ? parseInt(payload.score, 10) : this.mockExams[index].score;
    const percentage = parseFloat(((score / totalItems) * 100).toFixed(2));
    const remarks = this.computeRemarks(percentage);

    this.mockExams[index] = {
      ...this.mockExams[index],
      exam_number: payload.exam_number || this.mockExams[index].exam_number,
      exam_date: payload.exam_date || this.mockExams[index].exam_date,
      subject: payload.subject || this.mockExams[index].subject,
      total_items: totalItems,
      score: score,
      percentage: percentage,
      remarks: remarks
    };

    this.save();
    return this.mockExams[index];
  }

  /**
   * Delete a Mock Exam Result by ID
   */
  deleteMockExam(id) {
    if (!this.mockExams) return false;
    const initialLen = this.mockExams.length;
    this.mockExams = this.mockExams.filter(m => m.id !== parseInt(id, 10));
    if (this.mockExams.length < initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  /**
   * Compute overall Mock Exam summary metrics for Top Cards:
   * 1. Total Mock Exams Taken
   * 2. Overall Average Score (%)
   * 3. Highest Score Achieved (%)
   * 4. Latest Exam Result (%)
   * 5. Progress Improvement Percentage (%)
   */
  getMockSummaryStats() {
    const list = this.getMockExams("ALL");
    if (list.length === 0) {
      return {
        totalExams: 0,
        averageScore: 0,
        highestScore: 0,
        latestScore: 0,
        improvementPercent: 0,
        improvementSign: ""
      };
    }

    const totalExams = list.length;
    const totalPercentage = list.reduce((sum, item) => sum + item.percentage, 0);
    const averageScore = Math.round(totalPercentage / totalExams);
    const highestScore = Math.round(Math.max(...list.map(item => item.percentage)));
    const latestExam = list[list.length - 1];
    const latestScore = Math.round(latestExam ? latestExam.percentage : 0);

    // Calculate Improvement: Latest score vs First exam score (or average of initial attempts)
    const firstExam = list[0];
    const firstScore = firstExam ? firstExam.percentage : latestScore;
    const improvementRaw = Math.round(latestScore - firstScore);
    const improvementSign = improvementRaw >= 0 ? "+" : "";

    return {
      totalExams,
      averageScore,
      highestScore,
      latestScore,
      improvementPercent: improvementRaw,
      improvementSign
    };
  }

  /**
   * Compute Subject Performance Summary:
   * Subject | Average Score | Highest Score | Lowest Score | Status
   */
  getSubjectPerformanceSummary() {
    const subjects = ["PROF ED", "GEN ED", "MAJORSHIP"];
    const list = this.getMockExams("ALL");

    return subjects.map(sub => {
      const subExams = list.filter(e => e.subject === sub);
      if (subExams.length === 0) {
        return {
          subject: sub,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
          status: "Needs More Review",
          count: 0
        };
      }

      const totalPct = subExams.reduce((acc, curr) => acc + curr.percentage, 0);
      const averageScore = Math.round(totalPct / subExams.length);
      const highestScore = Math.round(Math.max(...subExams.map(e => e.percentage)));
      const lowestScore = Math.round(Math.min(...subExams.map(e => e.percentage)));

      // Determine Status based on average & trend
      let status = "Needs More Review";
      if (averageScore >= 90) {
        status = "Excellent";
      } else if (averageScore >= 80) {
        status = "Good";
      } else if (averageScore >= 70 || (subExams.length > 1 && subExams[subExams.length - 1].percentage > subExams[0].percentage)) {
        status = "Improving";
      }

      return {
        subject: sub,
        averageScore,
        highestScore,
        lowestScore,
        status,
        count: subExams.length
      };
    });
  }

  /**
   * Generate AI-Style Performance Insights based on exam history and subject metrics
   */
  getAIPerformanceInsights() {
    const list = this.getMockExams("ALL");
    const insights = [];

    if (list.length === 0) {
      return [
        "Welcome to your Mock Board Exam Tracker! Start by recording your first mock exam result to unlock personalized AI performance insights and progress analytics."
      ];
    }

    const subjectStats = this.getSubjectPerformanceSummary();
    const sortedStats = [...subjectStats].sort((a, b) => b.averageScore - a.averageScore);
    const topSubject = sortedStats[0];
    const weakSubject = sortedStats[sortedStats.length - 1];
    const summary = this.getMockSummaryStats();

    // Insight 1: Highest Performing Subject
    if (topSubject && topSubject.count > 0) {
      if (topSubject.averageScore >= 85) {
        insights.push(`Your <strong>${topSubject.subject}</strong> score shows consistent strength with an average of <strong>${topSubject.averageScore}%</strong>. Continue maintaining your review schedule and reinforcing high-yield concepts.`);
      } else {
        insights.push(`Your highest performing area is <strong>${topSubject.subject}</strong> (avg: <strong>${topSubject.averageScore}%</strong>). Keep pushing to reach the 90%+ mastery target.`);
      }
    }

    // Insight 2: Area Needing Focus & Strategic Recommendation
    if (weakSubject && weakSubject.subject !== topSubject?.subject && weakSubject.count > 0) {
      if (weakSubject.subject === "PROF ED") {
        insights.push(`Your <strong>PROF ED</strong> score (avg: <strong>${weakSubject.averageScore}%</strong>) needs more attention. Focus on educational theories, child & adolescent development, assessment of learning, and teaching strategies.`);
      } else if (weakSubject.subject === "GEN ED") {
        insights.push(`Your <strong>GEN ED</strong> score (avg: <strong>${weakSubject.averageScore}%</strong>) has room for growth. Dedicate extra review time to general mathematics, science concepts, literature, and social sciences.`);
      } else if (weakSubject.subject === "MAJORSHIP") {
        insights.push(`Your <strong>MAJORSHIP</strong> score (avg: <strong>${weakSubject.averageScore}%</strong>) requires deeper review. Allocate structured time for specialized major topics and practice board-style problem solving.`);
      }
    } else if (weakSubject && weakSubject.count === 0) {
      insights.push(`You haven't recorded any mock exam for <strong>${weakSubject.subject}</strong> yet. Take a mock test soon to evaluate your baseline readiness.`);
    }

    // Insight 3: Progress & Trend Analysis
    if (summary.improvementPercent > 0) {
      insights.push(`Great progress! Your exam scores show an overall improvement of <strong>${summary.improvementSign}${summary.improvementPercent}%</strong> from your initial test attempt. Consistency is key to passing the board exam!`);
    } else if (summary.improvementPercent < 0) {
      insights.push(`Your latest score dipped slightly by <strong>${summary.improvementPercent}%</strong>. Review your missed items from the last test to identify conceptual gaps before taking the next attempt.`);
    } else {
      insights.push(`Your overall average score is currently stable at <strong>${summary.averageScore}%</strong>. Aim to increase item recall speed and focus on weak subtopics.`);
    }

    return insights;
  }

  /**
   * Export all user data as JSON file
   */
  exportJSON() {
    const root = {
      profEdData: this.data,
      genEdData: this.genData,
      mockExamData: this.mockExams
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
        if (Array.isArray(parsed.mockExamData)) {
          this.mockExams = parsed.mockExamData;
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
    this.mockExams = loaded.mockExamData;
  }
}

// Global instance
window.letStorage = new LetTrackerStorage();

