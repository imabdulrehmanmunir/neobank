import React, { useState, useEffect } from 'react';
import { AlertTriangle, TrendingUp, Eye } from 'lucide-react';
import { detectAnomalies, formatCurrency } from '../utils/financialUtils';

const SpendingAnomalyDetection = () => {
  const [anomalies, setAnomalies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedAnomaly, setExpandedAnomaly] = useState(null);

  useEffect(() => {
    // Simulate API call delay
    const timer = setTimeout(() => {
      const detectedAnomalies = detectAnomalies();
      setAnomalies(detectedAnomalies);
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const getSeverityColor = (increase) => {
    if (increase > 50) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (increase > 25) return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
  };

  const getSeverityLabel = (increase) => {
    if (increase > 50) return 'Critical';
    if (increase > 25) return 'High';
    return 'Medium';
  };

  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white">Spending Anomaly Detection</h3>
        </div>
        <div className="space-y-4">
          <div className="animate-pulse">
            <div className="h-20 bg-slate-700 rounded-lg"></div>
          </div>
          <div className="animate-pulse">
            <div className="h-16 bg-slate-700 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white">Spending Anomaly Detection</h3>
      </div>

      {anomalies.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-green-400" />
          </div>
          <h4 className="text-white font-medium mb-2">No Anomalies Detected</h4>
          <p className="text-slate-400 text-sm">
            Your spending patterns are within normal ranges this week.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <span className="text-red-400 font-medium">
                {anomalies.length} Anomaly{anomalies.length > 1 ? 'ies' : ''} Detected
              </span>
            </div>
            <p className="text-slate-300 text-sm">
              Unusual spending patterns detected in your recent transactions.
            </p>
          </div>

          {anomalies.map((anomaly, index) => (
            <div
              key={index}
              className={`rounded-lg border p-4 transition-all duration-200 hover:scale-[1.02] cursor-pointer ${getSeverityColor(anomaly.increase)}`}
              onClick={() => setExpandedAnomaly(expandedAnomaly === index ? null : index)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-medium">
                        Unusual spending in {anomaly.category}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        anomaly.increase > 50 ? 'bg-red-500/20 text-red-300' :
                        anomaly.increase > 25 ? 'bg-orange-500/20 text-orange-300' :
                        'bg-yellow-500/20 text-yellow-300'
                      }`}>
                        {getSeverityLabel(anomaly.increase)}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm">
                      You spent {formatCurrency(anomaly.current)} this week
                      ({anomaly.increase.toFixed(1)}% above your average)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">
                    {formatCurrency(anomaly.current)}
                  </p>
                  <p className="text-slate-400 text-xs">
                    vs avg {formatCurrency(anomaly.average)}
                  </p>
                </div>
              </div>

              {expandedAnomaly === index && (
                <div className="mt-4 pt-4 border-t border-slate-600">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">This Week</p>
                      <p className="text-white font-medium">{formatCurrency(anomaly.current)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Average</p>
                      <p className="text-white font-medium">{formatCurrency(anomaly.average)}</p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-slate-700/50 rounded-lg">
                    <p className="text-slate-300 text-sm">
                      💡 <strong>Suggestion:</strong> Review your {anomaly.category.toLowerCase()} expenses this week.
                      Consider setting a budget limit to prevent future spikes.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SpendingAnomalyDetection;