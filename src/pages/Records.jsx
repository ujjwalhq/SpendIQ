import React, { useState, useEffect, useMemo } from 'react';

const icons = {
  'Food': 'restaurant', 'Travel': 'flight', 'Shopping': 'shopping_bag', 'Household': 'home',
  'Utilities': 'bolt', 'Entertainment': 'movie', 'Health': 'favorite', 'Education': 'school',
  'Work': 'work', 'Personal': 'person', 'Finance': 'account_balance', 'Other': 'receipt_long'
};

const categoryColors = {
  'Food': 'bg-primary/10 text-primary border-primary/20',
  'Travel': 'bg-secondary/10 text-secondary border-secondary/20',
  'Shopping': 'bg-tertiary/10 text-tertiary border-tertiary/20',
  'Entertainment': 'bg-error/10 text-error border-error/20',
  'Other': 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20'
};

export default function Records() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const [editModal, setEditModal] = useState({ isOpen: false, data: null });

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
    } catch (error) {
      console.error('Error fetching expenses:', error);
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

  const toInputDateString = (dateStr) => {
    if (!dateStr) return new Date().toISOString().split('T')[0];
    const d = parseExpenseDate(dateStr);
    if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const fromInputDateString = (yyyyMmDd) => {
    if (!yyyyMmDd) return '';
    const [year, month, day] = yyyyMmDd.split('-');
    if (!year || !month || !day) return yyyyMmDd;
    const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const matchesSearch = exp.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           exp.amount.toString().includes(searchTerm) ||
                           (exp.description && exp.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || exp.category === selectedCategory;
      return matchesSearch && matchesCategory;
    }).sort((a, b) => parseExpenseDate(b.date) - parseExpenseDate(a.date));
  }, [expenses, searchTerm, selectedCategory]);

  const groupedExpenses = useMemo(() => {
    const groups = {};
    filteredExpenses.forEach(exp => {
      const date = parseExpenseDate(exp.date);
      const monthYear = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!groups[monthYear]) {
        groups[monthYear] = { items: [], total: 0 };
      }
      groups[monthYear].items.push(exp);
      groups[monthYear].total += exp.amount;
    });
    return groups;
  }, [filteredExpenses]);

  const categories = ['All', ...Object.keys(icons)];

  const handleDeleteClick = (id) => {
    setDeleteModal({ isOpen: true, id });
  };

  const confirmDelete = async () => {
    const id = deleteModal.id;
    if (!id) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/expense/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Delete failed');
      const data = await response.json();
      if (data.success) {
        setExpenses(prev => prev.filter(exp => exp._id !== id));
        const bc = new BroadcastChannel('expense_updates');
        bc.postMessage('expense_added');
        bc.close();
        setDeleteModal({ isOpen: false, id: null });
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete record.");
    }
  };

  const handleEditClick = (expense) => {
    setEditModal({ isOpen: true, data: { ...expense } });
  };

  const handleEditSave = async () => {
    const { _id, amount, category, date, description } = editModal.data;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/expense/${_id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount, category, date, description })
      });
      if (!response.ok) throw new Error('Update failed');
      const updated = await response.json();
      setExpenses(prev => prev.map(exp => exp._id === _id ? updated : exp));
      const bc = new BroadcastChannel('expense_updates');
      bc.postMessage('expense_added');
      bc.close();
      setEditModal({ isOpen: false, data: null });
    } catch (err) {
      console.error("Edit error:", err);
      alert("Failed to update record.");
    }
  };

  return (
    <div className="pb-12 min-h-[80vh]">
      <header className="max-w-container-max mx-auto mb-stack-lg">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h2 className="font-display-lg text-display-lg text-white mb-2">Transaction Records</h2>
            <p className="font-body-md text-body-md text-neutral-400">Track and manage your detailed historical records.</p>
          </div>
          
          <div className="flex flex-wrap gap-stack-sm w-full md:w-auto">
            <div className="flex-1 md:w-64 relative">
              <input 
                type="text"
                placeholder="Search records..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-surface-container border border-white/10 rounded-xl px-10 py-2.5 text-on-surface text-label-md focus:border-primary/50 outline-none transition-all"
              />
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">search</span>
            </div>

            <div className="relative">
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`px-4 py-2.5 rounded-xl flex items-center gap-2 border transition-all ${isFilterOpen ? 'border-primary bg-primary/10 text-primary' : 'bg-white/5 border-white/10 hover:bg-white/10 text-neutral-400'}`}
              >
                <span className="material-symbols-outlined text-sm">filter_list</span>
                <span className="font-label-md text-label-md">{selectedCategory}</span>
              </button>

              {isFilterOpen && (
                <div className="absolute right-0 mt-2 w-48 glass-card border border-white/10 rounded-2xl p-2 z-50 shadow-2xl animate-in fade-in zoom-in duration-200">
                  <div className="max-h-64 overflow-y-auto no-scrollbar">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setIsFilterOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 rounded-lg text-label-md transition-colors ${selectedCategory === cat ? 'bg-primary text-white' : 'text-neutral-400 hover:bg-white/5 hover:text-white'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-container-max mx-auto space-y-stack-xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-label-md font-bold uppercase tracking-widest text-neutral-500">Retrieving Records...</p>
          </div>
        ) : Object.keys(groupedExpenses).length === 0 ? (
          <div className="glass-card rounded-3xl p-20 flex flex-col items-center justify-center border border-dashed border-white/10">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-4xl text-neutral-600">history</span>
            </div>
            <h3 className="text-white font-headline-md mb-2">No records yet</h3>
            <p className="text-neutral-500 text-body-md text-center max-w-sm">Your transactions will appear here with detailed descriptions and categories.</p>
          </div>
        ) : (
          Object.entries(groupedExpenses).map(([month, data]) => (
            <section key={month} className="animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-4 mb-stack-md">
                <h3 className="font-headline-md text-headline-md text-white whitespace-nowrap">{month}</h3>
                <div className="h-[1px] flex-1 bg-white/5"></div>
                <div className="flex flex-col items-end">
                  <span className="text-primary font-bold text-headline-md">₹ {data.total.toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">{data.items.length} Transactions</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {data.items.map((exp) => (
                  <div key={exp._id} className="glass-card glass-stroke-top p-5 rounded-2xl flex items-center justify-between hover:bg-white/[0.03] transition-all duration-300 group">
                    <div className="flex items-center gap-5">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${categoryColors[exp.category] || categoryColors['Other']}`}>
                        <span className="material-symbols-outlined text-2xl">{icons[exp.category] || icons['Other']}</span>
                      </div>
                      <div>
                        <h4 className="font-body-lg text-body-lg text-white font-semibold leading-tight">{exp.category}</h4>
                        {exp.description && exp.description.trim() && (
                          <p className="text-sm text-neutral-500 mt-1 truncate max-w-[250px]" title={exp.description}>
                            {exp.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">{exp.date}</span>
                          <span className="w-1 h-1 rounded-full bg-neutral-700"></span>
                          <span className="text-[10px] text-neutral-600 font-medium">Ref: {exp._id.slice(-6).toUpperCase()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-6">
                      <div className="min-w-[100px]">
                        <p className="font-headline-md text-headline-md text-white">₹ {exp.amount.toLocaleString('en-IN')}</p>
                        <div className="flex items-center justify-end gap-1 mt-1 opacity-60">
                          <div className="w-1.5 h-1.5 rounded-full bg-secondary"></div>
                          <span className="text-[10px] text-secondary font-bold uppercase tracking-wider">Verified</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEditClick(exp)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-600 hover:text-primary hover:bg-primary/10 transition-all active:scale-90"
                          title="Edit Record"
                        >
                          <span className="material-symbols-outlined text-xl">edit</span>
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(exp._id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-600 hover:text-error hover:bg-error/10 transition-all active:scale-90"
                          title="Delete Record"
                        >
                          <span className="material-symbols-outlined text-xl">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Custom Edit Modal */}
      {editModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setEditModal({ isOpen: false, data: null })}></div>
          <div className="glass-card w-full max-w-md rounded-3xl border border-white/10 p-8 relative z-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-xl font-bold text-white mb-6">Edit Transaction</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-2 block">Amount (₹)</label>
                <input 
                  type="number"
                  value={editModal.data.amount}
                  onChange={(e) => setEditModal({ ...editModal, data: { ...editModal.data, amount: parseInt(e.target.value) || 0 }})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-2 block">Category</label>
                <select 
                  value={editModal.data.category}
                  onChange={(e) => setEditModal({ ...editModal, data: { ...editModal.data, category: e.target.value }})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50 appearance-none"
                >
                  {Object.keys(icons).map(cat => <option key={cat} value={cat} className="bg-neutral-900">{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-2 block">Description</label>
                <input 
                  type="text"
                  value={editModal.data.description || ''}
                  onChange={(e) => setEditModal({ ...editModal, data: { ...editModal.data, description: e.target.value }})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50"
                  placeholder="e.g. Dinner with friends"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-500 mb-2 block">Date</label>
                <input 
                  type="date"
                  value={toInputDateString(editModal.data.date)}
                  onChange={(e) => {
                    const formatted = fromInputDateString(e.target.value);
                    setEditModal({ ...editModal, data: { ...editModal.data, date: formatted } });
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-primary/50 [color-scheme:dark] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button 
                onClick={() => setEditModal({ isOpen: false, data: null })}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button 
                onClick={handleEditSave}
                className="btn-primary flex-1"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setDeleteModal({ isOpen: false, id: null })}></div>
          <div className="glass-card w-full max-w-sm rounded-3xl border border-white/10 p-8 relative z-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center mb-6 mx-auto">
              <span className="material-symbols-outlined text-3xl text-error">delete_forever</span>
            </div>
            <h3 className="text-xl font-bold text-white text-center mb-2">Delete Record?</h3>
            <p className="text-neutral-400 text-sm text-center mb-8 leading-relaxed">
              Are you sure you want to delete this record? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteModal({ isOpen: false, id: null })}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="btn-primary flex-1 bg-gradient-to-r from-red-500 to-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="max-w-container-max mx-auto mt-20 border-t border-white/5 py-stack-md flex justify-between items-center">
        <p className="font-label-sm text-label-sm text-neutral-500">© 2026 SpendIQ. Data synced with MongoDB.</p>
        <div className="flex gap-stack-md">
          <a className="font-label-sm text-label-sm text-neutral-500 hover:text-primary transition-colors" href="#">System Status</a>
          <a className="font-label-sm text-label-sm text-neutral-500 hover:text-primary transition-colors" href="#">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
