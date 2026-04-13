import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, Calendar, PiggyBank } from 'lucide-react';
import { calculateSavingsGoal, formatCurrency } from '../utils/financialUtils';

const SavingsGoalPredictor = () => {
  const [goalAmount, setGoalAmount] = useState(500000);
  const [currentSavings, setCurrentSavings] = useState(125000);
  const [monthlySaving, setMonthlySaving] = useState(15000);
  const [isLoading, setIsLoading] = useState(false);

  const goalData = calculateSavingsGoal(goalAmount, currentSavings, monthlySaving);

  const handleInputChange = (setter) => (e) => {
    const value = parseFloat(e.target.value) || 0;
    setter(value);
  };

  // Simulate loading when inputs change
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [goalAmount, currentSavings, monthlySaving]);

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getMotivationalMessage = () => {
    if (goalData.progress >= 100) return "🎉 Congratulations! You've reached your goal!";
    if (goalData.monthsNeeded <= 3) return "🚀 You're so close! Keep pushing!";
    if (goalData.monthsNeeded <= 12) return "💪 Great progress! Stay consistent!";
    return "🌱 Every step counts. Keep saving!";
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
          <Target className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white">Savings Goal Predictor</h3>
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Goal Amount (₨)
          </label>
          <input
            type="number"
            value={goalAmount}
            onChange={handleInputChange(setGoalAmount)}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="500000"
          />
        </div>
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Current Savings (₨)
          </label>
          <input
            type="number"
            value={currentSavings}
            onChange={handleInputChange(setCurrentSavings)}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="125000"
          />
        </div>
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Monthly Saving (₨)
          </label>
          <input
            type="number"
            value={monthlySaving}
            onChange={handleInputChange(setMonthlySaving)}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="15000"
          />
        </div>
      </div>

      {/* Progress Section */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-300 text-sm">Progress to Goal</span>
          <span className="text-white font-medium">
            {isLoading ? '...' : `${goalData.progress.toFixed(1)}%`}
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ease-out ${getProgressColor(goalData.progress)}`}
            style={{ width: isLoading ? '0%' : `${Math.min(goalData.progress, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="animate-pulse">
            <div className="h-4 bg-slate-700 rounded mb-2"></div>
            <div className="h-6 bg-slate-700 rounded w-3/4"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="animate-pulse">
              <div className="h-4 bg-slate-700 rounded mb-1"></div>
              <div className="h-6 bg-slate-700 rounded"></div>
            </div>
            <div className="animate-pulse">
              <div className="h-4 bg-slate-700 rounded mb-1"></div>
              <div className="h-6 bg-slate-700 rounded"></div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Main Insight */}
          <div className="bg-slate-700/50 rounded-lg p-4 mb-6 border border-slate-600">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-green-400 mt-0.5" />
              <div>
                <p className="text-slate-300 leading-relaxed">
                  {goalData.progress >= 100
                    ? "🎉 Congratulations! You've already reached your savings goal!"
                    : `At your current pace of ${formatCurrency(monthlySaving)}/month, you will reach your goal in ${goalData.monthsNeeded} month${goalData.monthsNeeded !== 1 ? 's' : ''}.`
                  }
                </p>
                {goalData.progress < 100 && (
                  <p className="text-slate-400 text-sm mt-1">
                    Estimated completion: {goalData.completionDate}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 hover:scale-105 transition-transform duration-200">
              <div className="flex items-center gap-2 mb-2">
                <PiggyBank className="w-4 h-4 text-green-400" />
                <span className="text-slate-400 text-sm">Remaining</span>
              </div>
              <p className="text-white font-bold text-lg">
                {formatCurrency(Math.max(goalAmount - currentSavings, 0))}
              </p>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 hover:scale-105 transition-transform duration-200">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span className="text-slate-400 text-sm">Time Left</span>
              </div>
              <p className="text-white font-bold text-lg">
                {goalData.monthsNeeded} month{goalData.monthsNeeded !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {/* Motivational Message */}
          <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-lg p-4 border border-green-500/20">
            <p className="text-green-400 font-medium text-center">
              {getMotivationalMessage()}
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default SavingsGoalPredictor;