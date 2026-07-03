// ── BASE SERVICE (Inheritance Example for UTS Requirement) ──
class BaseService {
  constructor(modelName) {
    this.modelName = modelName;
  }

  // Common method for all services
  formatDate(date) {
    return new Date(date).toLocaleDateString();
  }
}

// ── ECONOMY SERVICE ──
class EconomyService extends BaseService {
  constructor() {
    super("Economy");
  }

  calculateTotalSpent(expenses) {
    return expenses.reduce((acc, curr) => acc + curr.amount, 0);
  }
}

// ── LEARNING SERVICE ──
class LearningService extends BaseService {
  constructor() {
    super("Learning");
  }

  calculateProgress(completed, total) {
    if (!total) return 0;
    return Math.round((completed / total) * 100);
  }
}

export const economyService = new EconomyService();
export const learningService = new LearningService();
