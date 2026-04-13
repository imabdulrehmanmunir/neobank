import React, { useState } from 'react';
import { CreditCard, AlertCircle, Calendar, DollarSign, TrendingDown } from 'lucide-react';
import { subscriptions } from '../data/subscriptions';
import { formatCurrency } from '../utils/financialUtils';

const Subscriptions = () => {
  const [viewMode, setViewMode] = useState('monthly'); // 'monthly' or 'yearly'

  const totalMonthly = subscriptions.reduce((sum, sub) => sum + sub.cost, 0);
  const totalYearly = totalMonthly * 12;

  // Sort subscriptions by cost (highest first)
  const sortedSubscriptions = [...subscriptions].sort((a, b) => b.cost - a.cost);
  const topTwoExpensive = sortedSubscriptions.slice(0, 2);

  // Smart suggestions based on cost analysis
  const generateSuggestions = () => {
    const suggestions = [];

    topTwoExpensive.forEach(sub => {
      if (sub.cost > 1000) {
        suggestions.push({
          subscription: sub.name,
          savings: sub.cost,
          message: `Cancel ${sub.name} → Save ${formatCurrency(sub.cost)}/month`
        });
      }
    });

    // Alternative suggestions
    const midTierSubs = sortedSubscriptions.filter(sub => sub.cost >= 500 && sub.cost <= 1000);
    if (midTierSubs.length > 0) {
      const sub = midTierSubs[0];
      suggestions.push({
        subscription: sub.name,
        savings: Math.round(sub.cost * 0.3), // Assume 30% savings through negotiation
        message: `Negotiate ${sub.name} → Save ~${formatCurrency(Math.round(sub.cost * 0.3))}/month`
      });
    }

    return suggestions.slice(0, 2); // Limit to 2 suggestions
  };

  const suggestions = generateSuggestions();

  // Subscription icons/logos (mock)
  const getSubscriptionIcon = (name) => {
    const icons = {
      'Netflix': '🎬',
      'Spotify': '🎵',
      'YouTube Premium': '📺',
      'Amazon Prime': '📦',
      'Disney+': '🎠'
    };
    return icons[name] || '📱';
  };

  const getSubscriptionColor = (category) => {
    const colors = {
      'Entertainment': 'bg-red-500/10 border-red-500/20',
      'Music': 'bg-green-500/10 border-green-500/20',
      'Shopping': 'bg-blue-500/10 border-blue-500/20'
    };
    return colors[category] || 'bg-purple-500/10 border-purple-500/20';
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white">Subscription Tracker</h3>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-700 rounded-lg p-1">
          <button
            onClick={() => setViewMode('monthly')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'monthly'
                ? 'bg-purple-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setViewMode('yearly')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'yearly'
                ? 'bg-purple-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Yearly
          </button>
        </div>
      </div>

      {/* Alert */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="w-5 h-5 text-yellow-400" />
          <span className="text-yellow-400 font-medium">Subscription Alert</span>
        </div>
        <p className="text-slate-300 text-sm">
          You're spending {formatCurrency(viewMode === 'monthly' ? totalMonthly : totalYearly)} {viewMode === 'monthly' ? 'per month' : 'per year'} on subscriptions
        </p>
      </div>

      {/* Smart Suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="w-5 h-5 text-green-400" />
            <span className="text-green-400 font-medium">Smart Savings Suggestions</span>
          </div>
          <div className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-center justify-between bg-slate-700/50 rounded p-2">
                <span className="text-slate-300 text-sm">{suggestion.message}</span>
                <span className="text-green-400 font-medium text-sm">
                  Save {formatCurrency(suggestion.savings)}/month
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subscription List */}
      <div className="space-y-3 mb-6">
        {sortedSubscriptions.map((sub) => {
          const isTopExpensive = topTwoExpensive.includes(sub);
          const multiplier = viewMode === 'yearly' ? 12 : 1;

          return (
            <div
              key={sub.id}
              className={`flex justify-between items-center p-4 rounded-lg border transition-all duration-200 hover:scale-[1.02] hover:shadow-md ${
                isTopExpensive
                  ? 'bg-red-500/10 border-red-500/30'
                  : `bg-slate-700/50 border-slate-600 ${getSubscriptionColor(sub.category)}`
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-600 rounded-lg flex items-center justify-center text-lg">
                  {getSubscriptionIcon(sub.name)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium">{sub.name}</p>
                    {isTopExpensive && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        Highest Cost
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-sm">{sub.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-lg">
                  {formatCurrency(sub.cost * multiplier)}
                </p>
                <p className="text-slate-400 text-xs">
                  {viewMode === 'monthly' ? 'per month' : 'per year'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="pt-4 border-t border-slate-700">
        <div className="flex justify-between items-center mb-2">
          <span className="text-slate-300">
            {viewMode === 'monthly' ? 'Monthly Total' : 'Yearly Total'}
          </span>
          <span className="text-white font-bold text-xl">
            {formatCurrency(viewMode === 'monthly' ? totalMonthly : totalYearly)}
          </span>
        </div>
        {topTwoExpensive.length > 0 && (
          <p className="text-red-400 text-sm">
            Top {topTwoExpensive.length} subscription{topTwoExpensive.length > 1 ? 's' : ''} cost {formatCurrency(topTwoExpensive.reduce((sum, sub) => sum + sub.cost, 0) * (viewMode === 'yearly' ? 12 : 1))} {viewMode === 'monthly' ? 'monthly' : 'yearly'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Subscriptions;