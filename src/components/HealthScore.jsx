import React, { useState, useEffect } from 'react';
import { Award, Target, PiggyBank, AlertTriangle, Info } from 'lucide-react';
import { calculateHealthScore } from '../utils/financialUtils';

const HealthScore = () => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const healthData = calculateHealthScore();
  const healthScore = healthData.total;

  // Animate score on load
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      const duration = 1500; // 1.5 seconds
      const steps = 60;
      const increment = healthScore / steps;
      let current = 0;

      const animate = () => {
        current += increment;
        if (current >= healthScore) {
          setAnimatedScore(healthScore);
        } else {
          setAnimatedScore(Math.round(current));
          setTimeout(animate, duration / steps);
        }
      };

      animate();
    }, 300);

    return () => clearTimeout(timer);
  }, [healthScore]);

  const getScoreStatus = (score) => {
    if (score >= 80) return {
      label: 'Excellent',
      color: 'text-green-400',
      bg: 'bg-green-500',
      description: 'Your financial health is excellent! Keep up the great work.'
    };
    if (score >= 60) return {
      label: 'Good',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500',
      description: 'Your financial health is good, but there\'s room for improvement.'
    };
    return {
      label: 'Needs Improvement',
      color: 'text-red-400',
      bg: 'bg-red-500',
      description: 'Your financial health needs attention. Consider reviewing your spending habits.'
    };
  };

  const status = getScoreStatus(healthScore);

  const factors = [
    {
      name: 'Savings Score',
      value: healthData.breakdown.savings,
      max: 40,
      icon: PiggyBank,
      color: 'text-green-400',
      description: 'Based on your savings ratio compared to income'
    },
    {
      name: 'Expense Control',
      value: healthData.breakdown.expenseControl,
      max: 35,
      icon: Target,
      color: 'text-blue-400',
      description: 'How well you control expenses relative to income'
    },
    {
      name: 'Subscription Impact',
      value: healthData.breakdown.subscription,
      max: 25,
      icon: AlertTriangle,
      color: 'text-yellow-400',
      description: 'Impact of subscriptions on your overall budget'
    }
  ];

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:shadow-lg transition-shadow duration-300 relative">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
          <Award className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white">Financial Health Score</h3>
        </div>
        <button
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <Info className="w-5 h-5" />
        </button>
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute top-16 right-6 bg-slate-700 text-white text-sm rounded-lg p-3 shadow-lg z-10 max-w-xs">
          <p className="font-medium mb-2">How is this calculated?</p>
          <ul className="space-y-1 text-xs">
            <li>• <strong>Savings Score (40%):</strong> Based on savings ratio</li>
            <li>• <strong>Expense Control (35%):</strong> Expenses vs income</li>
            <li>• <strong>Subscription Impact (25%):</strong> Subscription costs</li>
          </ul>
        </div>
      )}

      {/* Score Display */}
      <div className="text-center mb-6">
        <div className="relative w-32 h-32 mx-auto mb-4">
          {isLoading ? (
            <div className="w-32 h-32 bg-slate-700 rounded-full animate-pulse flex items-center justify-center">
              <div className="w-16 h-16 bg-slate-600 rounded-full"></div>
            </div>
          ) : (
            <>
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={`${animatedScore}, 100`}
                  className="text-slate-600 transition-all duration-300"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="100, 100"
                  className={`${status.bg} transition-all duration-300`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-white transition-all duration-300">
                  {animatedScore}
                </span>
              </div>
            </>
          )}
        </div>
        <p className={`text-lg font-semibold ${status.color} transition-colors duration-300`}>
          {status.label}
        </p>
        <p className="text-slate-400 text-sm mt-1">{status.description}</p>
      </div>

      {/* Score Breakdown */}
      <div className="space-y-4">
        <h4 className="text-white font-medium mb-3">Score Breakdown</h4>
        {factors.map((factor, index) => {
          const Icon = factor.icon;
          const percentage = (factor.value / factor.max) * 100;

          return (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${factor.color}`} />
                  <span className="text-slate-300 text-sm">{factor.name}</span>
                </div>
                <span className="text-white font-medium">{factor.value}/{factor.max}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-1000 ${factor.color.replace('text-', 'bg-')}`}
                  style={{
                    width: isLoading ? '0%' : `${percentage}%`,
                    transitionDelay: `${index * 200}ms`
                  }}
                ></div>
              </div>
              <p className="text-slate-400 text-xs">{factor.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HealthScore;