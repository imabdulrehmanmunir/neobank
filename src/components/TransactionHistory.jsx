import React, { useState, useMemo } from 'react';
import { Search, Filter, Calendar, DollarSign, ChevronDown } from 'lucide-react';
import { transactions } from '../data/transactions';
import { formatCurrency, formatDate } from '../utils/financialUtils';

const TransactionHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(transactions.map(t => t.category))];
    return ['all', ...cats];
  }, []);

  // Filter transactions based on all criteria
  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      // Search filter
      const matchesSearch = transaction.title.toLowerCase().includes(searchTerm.toLowerCase());

      // Category filter
      const matchesCategory = selectedCategory === 'all' || transaction.category === selectedCategory;

      // Date filter
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const transactionDate = new Date(transaction.date);
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        if (dateFilter === 'week') {
          matchesDate = transactionDate >= startOfWeek;
        } else if (dateFilter === 'month') {
          matchesDate = transactionDate >= startOfMonth;
        }
      }

      // Amount range filter
      const absAmount = Math.abs(transaction.amount);
      const matchesMinAmount = minAmount === '' || absAmount >= parseFloat(minAmount);
      const matchesMaxAmount = maxAmount === '' || absAmount <= parseFloat(maxAmount);

      return matchesSearch && matchesCategory && matchesDate && matchesMinAmount && matchesMaxAmount;
    });
  }, [searchTerm, selectedCategory, dateFilter, minAmount, maxAmount]);

  const getAmountColor = (amount) => {
    return amount >= 0 ? 'text-green-400' : 'text-white';
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Entertainment': 'bg-purple-500/20 text-purple-400',
      'Income': 'bg-green-500/20 text-green-400',
      'Food & Drink': 'bg-orange-500/20 text-orange-400',
      'Utilities': 'bg-blue-500/20 text-blue-400',
      'Shopping': 'bg-pink-500/20 text-pink-400',
      'Cash Withdrawal': 'bg-red-500/20 text-red-400'
    };
    return colors[category] || 'bg-slate-500/20 text-slate-400';
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white">Transaction History</h3>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-slate-300 hover:text-white"
        >
          <Filter className="w-4 h-4" />
          Filters
          <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Filters Section */}
      <div className={`transition-all duration-300 overflow-hidden ${showFilters ? 'max-h-96 opacity-100 mb-6' : 'max-h-0 opacity-0'}`}>
        <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
              >
                {categories.map(category => (
                  <option key={category} value={category} className="bg-slate-800">
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Date Filter */}
            <div className="relative">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
              >
                <option value="all" className="bg-slate-800">All Time</option>
                <option value="week" className="bg-slate-800">This Week</option>
                <option value="month" className="bg-slate-800">This Month</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Amount Range */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <DollarSign className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
                <input
                  type="number"
                  placeholder="Min"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-6 pr-2 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors text-sm"
                />
              </div>
              <div className="relative flex-1">
                <DollarSign className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-6 pr-2 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors text-sm"
                />
              </div>
            </div>
          </div>

          {/* Active Filters Summary */}
          {(searchTerm || selectedCategory !== 'all' || dateFilter !== 'all' || minAmount || maxAmount) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {searchTerm && (
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
                  Search: "{searchTerm}"
                </span>
              )}
              {selectedCategory !== 'all' && (
                <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                  Category: {selectedCategory}
                </span>
              )}
              {dateFilter !== 'all' && (
                <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                  Date: {dateFilter === 'week' ? 'This Week' : 'This Month'}
                </span>
              )}
              {(minAmount || maxAmount) && (
                <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm">
                  Amount: {minAmount || '0'} - {maxAmount || '∞'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center mb-4">
        <p className="text-slate-400">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </p>
        <button
          onClick={() => {
            setSearchTerm('');
            setSelectedCategory('all');
            setDateFilter('all');
            setMinAmount('');
            setMaxAmount('');
          }}
          className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
        >
          Clear Filters
        </button>
      </div>

      {/* Transactions List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <h4 className="text-lg font-medium text-white mb-2">No transactions found</h4>
            <p className="text-slate-400">Try adjusting your filters to see more results.</p>
          </div>
        ) : (
          filteredTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg border border-slate-600 hover:bg-slate-700/70 transition-all duration-200 hover:border-slate-500"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  transaction.type === 'credit' ? 'bg-green-500/20' : 'bg-slate-500/20'
                }`}>
                  {transaction.type === 'credit' ? (
                    <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="w-3 h-3 bg-slate-400 rounded-full"></div>
                  )}
                </div>
                <div>
                  <p className="text-white font-medium">{transaction.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(transaction.category)}`}>
                      {transaction.category}
                    </span>
                    <span className="text-slate-400 text-sm">{formatDate(transaction.date)}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-lg font-bold ${getAmountColor(transaction.amount)}`}>
                  {transaction.amount >= 0 ? '+' : ''}{formatCurrency(transaction.amount)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Load More Button (if needed) */}
      {filteredTransactions.length > 10 && (
        <div className="text-center mt-6">
          <button className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white rounded-lg transition-colors">
            Load More Transactions
          </button>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;