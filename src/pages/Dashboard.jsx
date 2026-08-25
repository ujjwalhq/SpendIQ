import React, { useState, useEffect } from 'react';

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('This Month');
  const [isOpen, setIsOpen] = useState(false);

  const fetchExpenses = async () => {
    try {
      setError(null);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/expenses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch from MongoDB');
      const data = await response.json();
      
      // Data Validation & Logging
      console.log("Fetched MongoDB Data:", data);
      const validData = data.filter(exp => {
        const isValid = exp.amount !== undefined && exp.category && exp.date;
        if (!isValid) console.warn("Invalid expense object detected:", exp);
        return isValid;
      });
      
      setExpenses(validData);
    } catch (e) {
      console.error("Dashboard Error:", e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
    const bc = new BroadcastChannel('expense_updates');
    bc.onmessage = (event) => {
      if (event.data === 'expense_added') fetchExpenses();
    };
    return () => bc.close();
  }, []);

  // Robust date parsing helper
  const parseExpenseDate = (dateStr) => {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    const parts = dateStr.split(' ');
    if (parts.length === 3) {
      const day = parseInt(parts[0]);
      const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const monthIdx = monthNames.findIndex(m => m.toLowerCase() === parts[1].toLowerCase());
      if (monthIdx !== -1) return new Date(parseInt(parts[2]), monthIdx, day);
    }
    return new Date();
  };

  // Reactive calculations using useMemo
  const stats = React.useMemo(() => {
    const parsed = expenses.map(exp => ({
      ...exp,
      parsedDate: parseExpenseDate(exp.date)
    })).sort((a, b) => b.parsedDate - a.parsedDate);

    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();
    const lastMonthIdx = curMonth === 0 ? 11 : curMonth - 1;
    const lastMonthYear = curMonth === 0 ? curYear - 1 : curYear;

    const filtered = parsed.filter(e => {
      if (selectedFilter === 'All Time') return true;
      const eMonth = e.parsedDate.getMonth();
      const eYear = e.parsedDate.getFullYear();
      
      if (selectedFilter === 'This Month') return eMonth === curMonth && eYear === curYear;
      if (selectedFilter === 'Last Month') return eMonth === lastMonthIdx && eYear === lastMonthYear;
      if (selectedFilter === 'Last 3 Months') {
        // Last 3 months = current month + previous 2 months
        const monthsDiff = (curYear - eYear) * 12 + (curMonth - eMonth);
        return monthsDiff >= 0 && monthsDiff <= 2;
      }
      return true;
    });

    const total = filtered.reduce((sum, exp) => sum + exp.amount, 0);

    const catTotals = {};
    filtered.forEach(e => {
      catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    });
    const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    
    let highest = null;
    if (filtered.length > 0) {
      highest = filtered.reduce((max, exp) => exp.amount > max.amount ? exp : max, filtered[0]);
    }

    // Comparison logic (Current vs Previous period)
    const thisMonthExps = parsed.filter(e => e.parsedDate.getMonth() === curMonth && e.parsedDate.getFullYear() === curYear);
    const lastMonthExps = parsed.filter(e => e.parsedDate.getMonth() === lastMonthIdx && e.parsedDate.getFullYear() === lastMonthYear);
    const thisTotal = thisMonthExps.reduce((sum, e) => sum + e.amount, 0);
    const lastTotal = lastMonthExps.reduce((sum, e) => sum + e.amount, 0);
    const pChange = lastTotal > 0 ? Math.round(((thisTotal - lastTotal) / lastTotal) * 100) : 0;

    return {
      filteredExpenses: filtered,
      totalExpense: total,
      topCategories: sortedCats.slice(0, 2),
      topCategoryName: sortedCats.length > 0 ? sortedCats[0][0] : null,
      topCategoryPercent: total > 0 && sortedCats.length > 0 ? Math.round((sortedCats[0][1] / total) * 100) : 0,
      topCategorySavings: sortedCats.length > 0 ? Math.round(sortedCats[0][1] * 0.15) : 0,
      highestExpense: highest,
      percentChange: pChange
    };
  }, [expenses, selectedFilter]);

  const { filteredExpenses, totalExpense, topCategories, topCategoryName, topCategoryPercent, topCategorySavings, highestExpense, percentChange } = stats;

  // Map icons
  const icons = {
    'Food': 'restaurant', 'Travel': 'flight', 'Shopping': 'shopping_bag', 'Household': 'home',
    'Utilities': 'bolt', 'Entertainment': 'movie', 'Health': 'favorite', 'Education': 'school',
    'Work': 'work', 'Personal': 'person', 'Finance': 'account_balance', 'Other': 'receipt_long'
  };

  const getIconColor = (index) => {
    if (index === 0) return 'text-primary';
    if (index === 1) return 'text-secondary';
    return 'text-tertiary';
  };

  const getBgColor = (index) => {
    if (index === 0) return 'bg-primary/10';
    if (index === 1) return 'bg-secondary/10';
    return 'bg-tertiary/10';
  };

  const getTimeAgo = (dateStr) => {
    if (dateStr === 'Today' || dateStr === new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })) {
      return 'Today';
    }
    return dateStr;
  };

  const handleFilterSelect = (opt) => {
    setSelectedFilter(opt);
    setIsOpen(false);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] glass-card m-8 rounded-3xl p-12 text-center border-red-500/20">
        <span className="material-symbols-outlined text-red-400 text-6xl mb-4">database_off</span>
        <h3 className="text-xl font-bold text-on-surface mb-2">Connection Issue</h3>
        <p className="text-neutral-500 mb-6 max-w-md">{error}. Please ensure the MongoDB server is running on port 5000.</p>
        <button onClick={fetchExpenses} className="px-6 py-2.5 bg-primary text-black font-bold rounded-xl hover:scale-105 transition-transform">Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Expense Card */}
        <div className="glass-card p-6 rounded-[24px] relative group md:col-span-2">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4 relative">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <div className="relative">
              <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider text-neutral-400 hover:text-white transition-all hover:bg-white/10"
              >
                {selectedFilter}
                <span className={`material-symbols-outlined text-[16px] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
              </button>
              
              {isOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-[#1A1A1A] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in duration-200">
                  {['This Month', 'Last Month', 'Last 3 Months', 'All Time'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleFilterSelect(opt)}
                      className={`w-full text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-primary/20 transition-colors ${selectedFilter === opt ? 'text-primary bg-primary/10' : 'text-neutral-400'}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <p className="text-sm text-neutral-400 font-medium mb-1">Total Expenses</p>
          <div className="flex items-baseline gap-3">
            <h2 className="text-4xl font-bold text-on-surface">
              ₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div className={`flex items-center gap-1 ${percentChange >= 0 ? 'text-secondary bg-secondary/10' : 'text-emerald-400 bg-emerald-400/10'} text-xs font-bold px-2 py-1 rounded-full`}>
              <span className="material-symbols-outlined text-[14px]">{percentChange >= 0 ? 'trending_up' : 'trending_down'}</span>
              <span>{Math.abs(percentChange)}%</span>
            </div>
          </div>
        </div>
        {/* Category Breakdown */}
        <div className="glass-card p-6 rounded-[24px]">
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm font-bold text-on-surface">Top Categories</p>
            <span className="material-symbols-outlined text-neutral-500 text-sm">more_horiz</span>
          </div>
          <div className="space-y-5">
            {topCategories.length > 0 ? topCategories.map(([cat, amount], idx) => {
              const percentage = Math.round((amount / totalExpense) * 100);
              const colorClass = idx === 0 ? 'text-primary' : 'text-secondary';
              const gradientClass = idx === 0 ? 'from-primary to-secondary' : 'from-secondary/80 to-primary/80';
              return (
                <div key={cat} className="group cursor-default">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs font-semibold text-neutral-300">{cat}</span>
                    <span className={`text-xs font-bold ${colorClass}`}>{percentage}%</span>
                  </div>
                  <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${gradientClass} transition-all duration-1000 ease-out`} style={{ width: `${percentage}%` }}></div>
                  </div>
                </div>
              );
            }) : (
              <p className="text-xs text-neutral-500 text-center py-4">No expenses recorded yet.</p>
            )}
          </div>
        </div>
      </div>
      {/* AI Insights Section */}
      <div className="glass-card p-8 rounded-[32px] glow-border-primary overflow-hidden">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">auto_awesome</span>
            </div>
            <div>
              <h3 className="text-xl font-bold">AI Intelligence Insights</h3>
              <p className="text-xs text-neutral-500 font-medium">Real-time analysis based on your spending patterns</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-neutral-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
            <span className="w-2 h-2 bg-secondary rounded-full animate-pulse"></span>
            Live Engine
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Insight 1: Top Spending & Savings */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-8xl">warning</span>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary text-sm">category</span>
              </div>
              <p className="text-sm font-bold text-secondary">Top Spending Category</p>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {topCategoryName ? (
                <>You spend most on <span className="text-secondary font-bold">{topCategoryName} ({topCategoryPercent}%)</span>. You can save <span className="text-secondary font-bold">₹{topCategorySavings.toLocaleString('en-IN')}</span> by reducing these expenses.</>
              ) : "Track some expenses to see your top spending area."}
            </p>
          </div>
          
          {/* Insight 2: Monthly Trend */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-8xl">trending_up</span>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-tertiary/10 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-tertiary text-sm">auto_graph</span>
              </div>
              <p className="text-sm font-bold text-tertiary">Monthly Trend</p>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {percentChange !== 0 ? (
                 <>Your spending <span className="text-tertiary font-bold">{percentChange > 0 ? 'increased' : 'decreased'} by {Math.abs(percentChange)}%</span> this month compared to last month.</>
               ) : "No significant change in your spending trend this month."}
            </p>
          </div>

          {/* Insight 3: Highest Expense */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden hidden lg:block">
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-8xl">event</span>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-sm">calendar_month</span>
              </div>
              <p className="text-sm font-bold text-primary">Highest Expense Day</p>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {highestExpense ? (
                 <>Your highest single expense was on <span className="text-primary font-bold">{highestExpense.date}</span> for <span className="text-primary font-bold">₹{highestExpense.amount.toLocaleString('en-IN')}</span> ({highestExpense.category}).</>
               ) : "No expenses recorded yet to analyze."}
            </p>
          </div>
        </div>
      </div>
      {/* Recent Transactions List */}
      <div className="glass-card p-8 rounded-[32px]">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold">Recent Activity</h3>
            <span className="bg-white/5 text-[10px] px-2 py-0.5 rounded-full text-neutral-500 font-bold uppercase">{selectedFilter}</span>
          </div>
          <button className="text-primary text-xs font-bold hover:underline transition-all" onClick={fetchExpenses}>Refresh Data</button>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {loading ? (
            <p className="text-center text-sm text-neutral-500 py-6">Loading expenses...</p>
          ) : filteredExpenses.length === 0 ? (
            <p className="text-center text-sm text-neutral-500 py-6">No expenses found for {selectedFilter}. Track some via AI Chat!</p>
          ) : (
            filteredExpenses.slice(0, 3).map((exp, idx) => (
              <div key={exp._id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/[0.08] transition-all group border border-transparent hover:border-white/5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl ${getBgColor(idx)} flex items-center justify-center ${getIconColor(idx)} group-hover:scale-110 transition-transform`}>
                    <span className="material-symbols-outlined">{icons[exp.category] || 'receipt_long'}</span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{exp.category} Expense</p>
                    <p className="text-[11px] text-neutral-500 flex items-center gap-1.5">
                      {exp.category} <span className="w-1 h-1 bg-neutral-700 rounded-full"></span> {getTimeAgo(exp.date)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-on-surface">₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
