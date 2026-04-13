import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, AlertTriangle, Target } from 'lucide-react';
import {
  calculateWeeklySpending,
  calculateCategorySpending,
  getTopCategory,
  calculateSpendingChange,
  detectSpendingSpike,
  detectAnomalies,
  formatCurrency
} from '../utils/financialUtils';

const Insights = () => {
  const [visibleInsights, setVisibleInsights] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Calculate insights
  const totalBalance = 145250; // Mock balance
  const monthlySpending = calculateWeeklySpending() + calculateWeeklySpending() * 0.8; // Approximate monthly
  const categorySpending = calculateCategorySpending();
  const topCategory = getTopCategory(categorySpending);
  const spendingChange = calculateSpendingChange();
  const hasSpike = detectSpendingSpike();
  const anomalies = detectAnomalies();

  // Generate dynamic insights
  const generateInsights = () => {
    const insights = [];

    // Spending change insight
    if (Math.abs(spendingChange) > 5) {
      insights.push({
        type: 'spending',
        message: spendingChange > 0
          ? `Your spending increased by ${spendingChange.toFixed(1)}% this week compared to last week`
          : `Your spending decreased by ${Math.abs(spendingChange).toFixed(1)}% this week - great job!`,
        icon: spendingChange > 0 ? TrendingUp : TrendingDown,
        color: spendingChange > 0 ? 'text-red-400' : 'text-green-400',
        bgColor: spendingChange > 0 ? 'bg-red-500/10' : 'bg-green-500/10'
      });
    }

    // Top category insight
    if (topCategory[0]) {
      insights.push({
        type: 'category',
        message: `${topCategory[0]} is your highest expense category at ${formatCurrency(topCategory[1])}`,
        icon: PieChart,
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/10'
      });
    }

    // Spike detection
    if (hasSpike && spendingChange > 20) {
      insights.push({
        type: 'spike',
        message: `Unusual spending spike detected! You spent ${spendingChange.toFixed(1)}% more than usual`,
        icon: AlertTriangle,
        color: 'text-orange-400',
        bgColor: 'bg-orange-500/10'
      });
    }

    // Anomaly detection
    anomalies.slice(0, 2).forEach(anomaly => {
      insights.push({
        type: 'anomaly',
        message: `Unusual spending in ${anomaly.category}: ${formatCurrency(anomaly.current)} (${anomaly.increase.toFixed(1)}% above average)`,
        icon: AlertTriangle,
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/10'
      });
    });

    // Balance insight
    insights.push({
      type: 'balance',
      message: `You have ${formatCurrency(totalBalance)} available in your account`,
      icon: DollarSign,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    });

    // Savings goal insight (mock)
    const savingsGoal = 500000;
    const currentSavings = 125000;
    const progress = (currentSavings / savingsGoal) * 100;
    insights.push({
      type: 'savings',
      message: `You're ${progress.toFixed(1)}% towards your ${formatCurrency(savingsGoal)} savings goal`,
      icon: Target,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10'
    });

    return insights;
  };

  const insights = generateInsights();

  // Animate insights appearance
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      insights.forEach((_, index) => {
        setTimeout(() => {
          setVisibleInsights(prev => [...prev, index]);
        }, index * 200);
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [insights]);

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white">AI Spending Insights</h3>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 animate-pulse">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 bg-slate-600 rounded mt-0.5"></div>
                <div className="flex-1">
                  <div className="h-4 bg-slate-600 rounded mb-2"></div>
                  <div className="h-3 bg-slate-600 rounded w-3/4"></div>
                </div>
              </div>
            </div>
          ))
        ) : (
          insights.map((insight, index) => {
            const Icon = insight.icon;
            const isVisible = visibleInsights.includes(index);

            return (
              <div
                key={index}
                className={`rounded-lg p-4 border transition-all duration-500 transform ${
                  isVisible
                    ? 'opacity-100 translate-y-0 border-slate-600'
                    : 'opacity-0 translate-y-4 border-transparent'
                } ${insight.bgColor} hover:scale-[1.02] hover:shadow-md`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 ${insight.color} transition-colors duration-300`} />
                  <p className="text-slate-300 leading-relaxed">{insight.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-700">
        <div className="text-center hover:scale-105 transition-transform duration-200">
          <p className="text-slate-400 text-sm">Total Balance</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(totalBalance)}</p>
        </div>
        <div className="text-center hover:scale-105 transition-transform duration-200">
          <p className="text-slate-400 text-sm">Monthly Spending</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(monthlySpending)}</p>
        </div>
      </div>
    </div>
  );
};

export default Insights;