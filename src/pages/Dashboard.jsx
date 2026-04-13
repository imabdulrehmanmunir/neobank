import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Insights from '../components/Insights';
import HealthScore from '../components/HealthScore';
import Subscriptions from '../components/Subscriptions';
import TransactionHistory from '../components/TransactionHistory';
import SavingsGoalPredictor from '../components/SavingsGoalPredictor';
import SpendingAnomalyDetection from '../components/SpendingAnomalyDetection';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [darkMode, setDarkMode] = useState(true);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <Insights />
                <HealthScore />
              </div>
              <div className="space-y-6">
                <SavingsGoalPredictor />
                <SpendingAnomalyDetection />
              </div>
            </div>
            <Subscriptions />
          </div>
        );
      case 'transactions':
        return (
          <div className="max-w-6xl">
            <TransactionHistory />
          </div>
        );
      case 'analytics':
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-white mb-4">Analytics Coming Soon</h2>
            <p className="text-slate-400">Detailed financial analytics and charts will be available here.</p>
          </div>
        );
      case 'subscriptions':
        return (
          <div className="max-w-4xl">
            <Subscriptions />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-950' : 'bg-gray-50'} flex`}>
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <Navbar />

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {/* Back to Landing Page */}
            <div className="mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors border border-slate-700"
              >
                ← Back to Landing Page
              </Link>
            </div>

            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;