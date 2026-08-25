import React, { useState, useEffect } from 'react';

export default function Insights() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/expenses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setExpenses(data);
    } catch (e) {
      console.error("Error fetching expenses", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const parseExpenseDate = (dateStr) => {
    if (!dateStr) return new Date();
    if (dateStr.toLowerCase() === 'today') return new Date();
    if (dateStr.toLowerCase() === 'yesterday') {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return d;
    }
    const parts = dateStr.split(' ');
    if (parts.length === 3) {
      const day = parseInt(parts[0]);
      const monthStr = parts[1];
      const year = parseInt(parts[2]);
      const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const monthIndex = monthNames.indexOf(monthStr);
      if (monthIndex !== -1) return new Date(year, monthIndex, day);
    }
    return new Date(dateStr);
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center text-white gap-4">
        <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
        <span className="text-lg text-neutral-400 font-medium">Loading AI Insights...</span>
      </div>
    );
  }

  // Parse date objects
  const parsedExpenses = expenses.map(exp => ({
    ...exp,
    parsedDate: parseExpenseDate(exp.date)
  })).sort((a, b) => b.parsedDate - a.parsedDate);

  const currentMonthIdx = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currentMonthExpenses = parsedExpenses.filter(e => e.parsedDate.getMonth() === currentMonthIdx && e.parsedDate.getFullYear() === currentYear);
  const totalExpense = currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Category Analysis
  const categoryTotals = {};
  currentMonthExpenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });
  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const topCategoryName = sortedCategories.length > 0 ? sortedCategories[0][0] : 'None';
  const topCategoryPercent = totalExpense > 0 && sortedCategories.length > 0 ? Math.round((sortedCategories[0][1] / totalExpense) * 100) : 0;

  // Monthly Prediction
  const currentMonthDays = Math.max(1, new Date().getDate());
  const currentAvgDaily = Math.round(totalExpense / currentMonthDays);
  const daysInMonth = new Date(currentYear, currentMonthIdx + 1, 0).getDate();
  const estimatedMonthly = currentAvgDaily * daysInMonth;
  const estimatedYearly = estimatedMonthly * 12;

  // Simple Trend Chart Logic
  const generateChartData = () => {
    let chartData = [];
    const totals = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonthIdx - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
      totals[key] = { label, total: 0 };
      chartData.push({ key, label, total: 0 });
    }

    parsedExpenses.forEach(e => {
      const key = `${e.parsedDate.getFullYear()}-${e.parsedDate.getMonth()}`;
      if (totals[key]) {
        totals[key].total += e.amount;
      }
    });

    return chartData.map(d => ({ label: d.label, total: totals[d.key].total }));
  };

  const monthlyChartData = generateChartData();
  const maxMonthly = Math.max(...monthlyChartData.map(d => d.total), 1);

  // AI Alerts & Advice Logic
  const weekendExpenses = currentMonthExpenses.filter(e => [0, 6].includes(e.parsedDate.getDay())).reduce((sum, e) => sum + e.amount, 0);
  const weekdayExpenses = totalExpense - weekendExpenses;
  const weekendVsWeekdayText = weekendExpenses > weekdayExpenses
    ? "High weekend spending detected."
    : "Consistent weekday spending.";

  const maxExpense = currentMonthExpenses.reduce((max, exp) => exp.amount > max.amount ? exp : max, { amount: 0, date: null });
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const unusualExpenseText = maxExpense.amount > (totalExpense * 0.2) && maxExpense.amount > 0
    ? `Large ${maxExpense.category} expense of ₹${maxExpense.amount.toLocaleString('en-IN')} on ${maxExpense.parsedDate.getDate()} ${monthNames[maxExpense.parsedDate.getMonth()]}.`
    : `No unusual or sudden large expenses detected.`;

  const previousMonthTotal = monthlyChartData[4]?.total || 0;
  const isSpike = totalExpense > previousMonthTotal * 1.2;

  return (
    <div className="pb-16 max-w-[1400px] w-full mx-auto space-y-8 px-2 md:px-0">

      {/* Header */}
      <header className="mb-10 flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30 shadow-lg shadow-primary/10">
          <span className="material-symbols-outlined text-3xl">auto_awesome</span>
        </div>
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white leading-none">AI Dashboard</h1>
          <p className="text-neutral-400 text-sm lg:text-base mt-2 font-medium">Smart financial overview</p>
        </div>
      </header>

      {/* TOP SECTION: 3 Expanded Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">

        <div className="glass-card rounded-[24px] p-8 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <span className="text-neutral-400 font-bold text-xs lg:text-sm uppercase tracking-widest">Total This Month</span>
            <span className="material-symbols-outlined text-neutral-500 text-xl">account_balance_wallet</span>
          </div>
          <div className="relative z-10">
            <div className="text-4xl lg:text-5xl font-black text-white tracking-tight">₹{totalExpense.toLocaleString('en-IN')}</div>
          </div>
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors"></div>
        </div>

        <div className="glass-card rounded-[24px] p-8 flex flex-col justify-between relative overflow-hidden group border border-primary/30 bg-[#9D5CFF]/[0.03]">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <span className="text-primary font-bold text-xs lg:text-sm uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">online_prediction</span>
              AI Prediction
            </span>
          </div>
          <div className="relative z-10">
            <div className="text-4xl lg:text-5xl font-black text-white tracking-tight">₹{estimatedMonthly.toLocaleString('en-IN')}</div>
            <div className="mt-4 space-y-1.5 border-t border-primary/10 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400 text-sm font-medium">Daily average</span>
                <span className="text-primary font-bold text-sm">≈ ₹{currentAvgDaily.toLocaleString('en-IN')} / day</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400 text-sm font-medium">Projected yearly</span>
                <span className="text-white font-bold text-sm">₹{estimatedYearly.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-colors"></div>
        </div>

        <div className="glass-card rounded-[24px] p-8 flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <span className="text-neutral-400 font-bold text-xs lg:text-sm uppercase tracking-widest">Most Spent Category</span>
            <span className="material-symbols-outlined text-neutral-500 text-xl">pie_chart</span>
          </div>
          <div className="relative z-10 flex flex-col">
            <div className="text-3xl lg:text-4xl font-bold text-white capitalize mb-1">{topCategoryName}</div>
            <div className="text-lg font-medium text-neutral-400">Consumes {topCategoryPercent}% of budget</div>
          </div>
        </div>

      </section>

      {/* MIDDLE SECTION: AI Summary & Large Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* LEFT: AI Summary & Advice */}
        <div className="col-span-1 lg:col-span-5 flex flex-col gap-8">
          <div className="glass-card rounded-[24px] p-8 flex-1 flex flex-col">
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-8">AI Analysis</h3>

            <div className="space-y-8 flex-1">
              <div className="flex gap-5 items-start">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0 border border-white/10 mt-1">
                  <span className="material-symbols-outlined text-neutral-300 text-xl">summarize</span>
                </div>
                <div>
                  <h4 className="text-base lg:text-lg font-bold text-white mb-2">Spending Pattern</h4>
                  <p className="text-sm text-neutral-400 leading-relaxed font-medium">
                    You spent the most on <span className="text-white font-bold">{topCategoryName}</span> this month. {weekendVsWeekdayText}
                  </p>
                </div>
              </div>

              <div className="flex gap-5 items-start">
                <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0 border border-emerald-400/20 mt-1">
                  <span className="material-symbols-outlined text-emerald-400 text-xl">psychology</span>
                </div>
                <div>
                  <h4 className="text-base lg:text-lg font-bold text-white mb-2">Smart Advice</h4>
                  <p className="text-sm text-neutral-400 leading-relaxed font-medium">
                    {sortedCategories.length > 0
                      ? `Frequent ${topCategoryName.toLowerCase()} transactions detected. Lowering this by 10% could boost your overall savings.`
                      : "Track more expenses to unlock personalized financial advice."}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT: Large Spending Trend Chart */}
        <div className="col-span-1 lg:col-span-7 glass-card rounded-[24px] p-8 flex flex-col">
          <div className="flex items-center justify-between mb-10 relative">
            <div>
              <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Spending Trend</h3>
              <p className="text-xs text-neutral-500 mt-2 font-medium">Monthly comparison over the last 6 months</p>
            </div>
            <div className="p-2 px-3 rounded-lg bg-white/5 text-neutral-300 text-xs font-bold border border-white/10 flex items-center gap-2">
              <span className="material-symbols-outlined text-base">calendar_month</span>
              6 Months
            </div>
          </div>

          <div className="flex-1 flex items-end justify-between gap-6 h-64 mt-auto px-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {monthlyChartData.map((d, idx) => {
              const heightPercent = d.total > 0 ? Math.max(10, Math.round((d.total / maxMonthly) * 100)) : 5;
              const isCurrentMonth = idx === 5;
              return (
                <div key={d.label + idx} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity mb-3 text-xs font-bold text-white bg-neutral-800 px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap z-10 pointer-events-none">
                    ₹{d.total.toLocaleString('en-IN')}
                  </div>
                  <div
                    className={`w-full max-w-[64px] rounded-t-2xl transition-all duration-500 ${isCurrentMonth ? 'bg-primary shadow-[0_0_20px_rgba(157,92,255,0.3)]' : 'bg-white/10 group-hover:bg-white/20'}`}
                    style={{ height: `${heightPercent}%` }}
                  ></div>
                  <span className={`mt-4 text-xs font-bold uppercase tracking-wider ${isCurrentMonth ? "text-primary" : "text-neutral-500"}`}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </section>

      {/* BOTTOM SECTION: Compact Alerts */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">

        <div className="glass-card rounded-[20px] p-6 flex items-start gap-5 border border-orange-500/20 bg-orange-500/[0.02]">
          <div className="p-3 rounded-xl bg-orange-500/10 text-orange-400 shrink-0">
            <span className="material-symbols-outlined text-xl">warning</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-2">Unusual Spending</h4>
            <p className="text-xs text-neutral-400 leading-relaxed font-medium">{unusualExpenseText}</p>
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-6 flex items-start gap-5 border border-blue-500/20 bg-blue-500/[0.02]">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
            <span className="material-symbols-outlined text-xl">{isSpike ? 'trending_up' : 'trending_flat'}</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-2">Spending Pace</h4>
            <p className="text-xs text-neutral-400 leading-relaxed font-medium">
              {isSpike
                ? "Your spending this month is higher than last month. Consider slowing down."
                : "Your spending pace is normal and comparable to previous months."}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-[20px] p-6 flex items-start gap-5 border border-emerald-500/20 bg-emerald-500/[0.02]">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
            <span className="material-symbols-outlined text-xl">insights</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-2">Category Shift</h4>
            <p className="text-xs text-neutral-400 leading-relaxed font-medium">
              {sortedCategories.length > 0
                ? `${topCategoryName} is dominating your budget this month. Keep an eye on it.`
                : "Add some expenses to see category shifts."}
            </p>
          </div>
        </div>

      </section>

    </div>
  );
}
