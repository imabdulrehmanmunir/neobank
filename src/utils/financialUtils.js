import { transactions } from '../data/transactions.js';

// Utility functions for financial calculations

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-PK', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getWeekNumber = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

export const getCurrentWeek = () => getWeekNumber(new Date());

export const getPreviousWeek = () => getCurrentWeek() - 1;

export const getTransactionsByWeek = (weekNumber) => {
  return transactions.filter(tx => getWeekNumber(tx.date) === weekNumber);
};

export const calculateWeeklySpending = (weekNumber) => {
  return getTransactionsByWeek(weekNumber)
    .filter(tx => tx.amount < 0)
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
};

export const calculateCategorySpending = (weekNumber = null) => {
  const txs = weekNumber ? getTransactionsByWeek(weekNumber) : transactions;
  return txs
    .filter(tx => tx.amount < 0)
    .reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + Math.abs(tx.amount);
      return acc;
    }, {});
};

export const getTopCategory = (categorySpending) => {
  return Object.entries(categorySpending).reduce((a, b) =>
    categorySpending[a[0]] > categorySpending[b[0]] ? a : b, ['', 0]
  );
};

export const calculateSpendingChange = () => {
  const currentWeek = getCurrentWeek();
  const previousWeek = currentWeek - 1;

  const currentSpending = calculateWeeklySpending(currentWeek);
  const previousSpending = calculateWeeklySpending(previousWeek);

  if (previousSpending === 0) return 0;

  return ((currentSpending - previousSpending) / previousSpending) * 100;
};

export const detectSpendingSpike = (threshold = 20) => {
  const change = calculateSpendingChange();
  return Math.abs(change) > threshold;
};

export const getCategoryAverages = () => {
  const categoryTotals = {};
  const categoryCounts = {};

  transactions.forEach(tx => {
    if (tx.amount < 0) {
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + Math.abs(tx.amount);
      categoryCounts[tx.category] = (categoryCounts[tx.category] || 0) + 1;
    }
  });

  const averages = {};
  Object.keys(categoryTotals).forEach(category => {
    averages[category] = categoryTotals[category] / categoryCounts[category];
  });

  return averages;
};

export const detectAnomalies = (threshold = 25) => {
  const currentWeekSpending = calculateCategorySpending(getCurrentWeek());
  const averages = getCategoryAverages();

  const anomalies = [];
  Object.keys(currentWeekSpending).forEach(category => {
    const current = currentWeekSpending[category];
    const average = averages[category];

    if (average && current > average * (1 + threshold / 100)) {
      anomalies.push({
        category,
        current,
        average,
        increase: ((current - average) / average) * 100
      });
    }
  });

  return anomalies;
};

export const calculateHealthScore = () => {
  const totalIncome = transactions
    .filter(tx => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpenses = transactions
    .filter(tx => tx.amount < 0)
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  // Mock savings (assuming some savings based on income)
  const savings = totalIncome * 0.25;

  // Savings score (0-40 points)
  const savingsScore = Math.min((savings / totalIncome) * 40, 40);

  // Expense control score (0-35 points) - good if expenses < 70% of income
  const expenseRatio = totalExpenses / totalIncome;
  const expenseControlScore = expenseRatio < 0.7 ? 35 : Math.max(35 * (1 - (expenseRatio - 0.7) / 0.3), 0);

  // Subscription impact score (0-25 points) - good if subscriptions < 10% of income
  const subscriptionTotal = transactions
    .filter(tx => tx.amount < 0 && tx.category === 'Entertainment' && tx.title.includes('Subscription'))
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

  const subscriptionRatio = subscriptionTotal / totalIncome;
  const subscriptionScore = subscriptionRatio < 0.1 ? 25 : Math.max(25 * (1 - (subscriptionRatio - 0.1) / 0.1), 0);

  const totalScore = Math.round(savingsScore + expenseControlScore + subscriptionScore);

  return {
    total: totalScore,
    breakdown: {
      savings: Math.round(savingsScore),
      expenseControl: Math.round(expenseControlScore),
      subscription: Math.round(subscriptionScore)
    }
  };
};

export const calculateSavingsGoal = (goalAmount, currentSavings, monthlySaving) => {
  const remaining = goalAmount - currentSavings;
  const monthsNeeded = remaining > 0 ? Math.ceil(remaining / monthlySaving) : 0;

  const completionDate = new Date();
  completionDate.setMonth(completionDate.getMonth() + monthsNeeded);

  const progress = currentSavings / goalAmount * 100;

  return {
    progress: Math.min(progress, 100),
    monthsNeeded,
    completionDate: completionDate.toLocaleDateString('en-PK', {
      month: 'long',
      year: 'numeric'
    }),
    monthlyNeeded: monthlySaving
  };
};