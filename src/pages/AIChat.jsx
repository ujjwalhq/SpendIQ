import React, { useState, useRef, useEffect } from 'react';

export default function AIChat() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const fetchChatHistory = async () => {
    try {
      setIsHistoryLoading(true);
      console.log("Persistence Check: Calling GET /chat...");
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/chat', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      // MANDATORY DEBUG: Log GET response
      console.log("GET /chat Response (History Loaded):", data);
      
      if (data && data.length > 0) {
        // Map backend data to UI structure (preserving oldest -> newest order)
        const formatted = data.map(msg => ({
          id: msg._id,
          sender: msg.sender,
          text: msg.message,
          type: msg.type || 'text',
          amount: msg.metadata?.amount,
          category: msg.metadata?.category,
          categoryIcon: msg.metadata?.categoryIcon,
          expenseDate: msg.metadata?.expenseDate,
          time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        setMessages(formatted);
      }
    } catch (e) {
      console.error("Critical: Failed to load chat history:", e);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const saveChatMessage = async (msgData) => {
    try {
      console.log(`Persistence Check: Saving ${msgData.sender} message...`);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: msgData.text || msgData.message || '',
          sender: msgData.sender,
          type: msgData.type || 'text',
          metadata: msgData.metadata || msgData || {}
        })
      });
      const saved = await response.json();
      
      // MANDATORY DEBUG: Log POST response
      console.log("POST /chat Response (Message Saved):", saved);
    } catch (e) {
      console.error("Critical: Failed to save chat message:", e);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // ROUTE CHANGE FIX: Always fetch on mount
    fetchChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    // 1. Prevent default form behavior immediately
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text'
    };

    // 2. Add to UI immediately (Additive)
    setMessages(prev => [...prev, userMsg]);
    
    // 3. Save User Message to Backend
    saveChatMessage(userMsg);
    
    setInputValue('');
    setIsTyping(true);

    try {
      let parsedData = { amount: 0, category: 'Other', date: 'Today' };

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/parse-expense', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userText })
      });

      if (!response.ok) throw new Error('Failed to reach backend server');
      parsedData = await response.json();

      const icons = {
        'Food': 'restaurant', 'Travel': 'flight', 'Shopping': 'shopping_bag', 'Household': 'home',
        'Utilities': 'bolt', 'Entertainment': 'movie', 'Health': 'favorite', 'Education': 'school',
        'Work': 'work', 'Personal': 'person', 'Finance': 'account_balance', 'Other': 'receipt_long'
      };

      if (parsedData.amount === null && parsedData.category === null) {
        const isGreeting = ['hi', 'hello', 'hey', 'help'].some(word => userText.toLowerCase().includes(word));
        const textResponse = isGreeting 
          ? "I can help you track expenses. Try 'I spent 200 on food'" 
          : "I didn't understand. Please enter a valid expense";
          
        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          type: 'text',
          text: textResponse,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
        saveChatMessage(aiMsg);
        return;
      }

      if (parsedData.amount === null) {
        const aiMsg = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "How much did you spend?", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        setMessages(prev => [...prev, aiMsg]);
        saveChatMessage(aiMsg);
        return;
      }

      if (parsedData.category === null) {
        const aiMsg = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "What was this expense for?", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        setMessages(prev => [...prev, aiMsg]);
        saveChatMessage(aiMsg);
        return;
      }

      const category = parsedData.category;
      const icon = icons[category] || Object.entries(icons).find(([k, v]) => category.toLowerCase().includes(k.toLowerCase()))?.[1] || 'receipt_long';
      const amount = `₹${parsedData.amount}`;
      const dateStr = parsedData.date || 'Today';

      if (parsedData.amount !== null && parsedData.category !== null) {
        try {
          const token = localStorage.getItem('token');
          const saveResponse = await fetch('http://localhost:5000/expense', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
              amount: parsedData.amount, 
              category: parsedData.category, 
              description: parsedData.description, 
              date: dateStr 
            })
          });

          if (!saveResponse.ok) throw new Error('Failed to save to database');

          const bc = new BroadcastChannel('expense_updates');
          bc.postMessage('expense_added');
          bc.close();

          const newAiMessage = {
            id: Date.now() + 1,
            sender: 'ai',
            type: 'structured',
            text: `Added ${amount} for ${parsedData.description || parsedData.category}`,
            amount: amount,
            category: category,
            description: parsedData.description,
            categoryIcon: icon,
            expenseDate: dateStr,
            metadata: { amount, category, categoryIcon: icon, expenseDate: dateStr, description: parsedData.description },
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };

          // Add AI Message to UI (Additive)
          setMessages(prev => [...prev, newAiMessage]);
          
          // Save AI Message to Backend
          saveChatMessage(newAiMessage);
        } catch (dbError) {
          console.error("Failed to save to database:", dbError);
          const aiMsg = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "Sorry, I couldn't save your expense right now.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
          setMessages(prev => [...prev, aiMsg]);
          saveChatMessage(aiMsg);
        }
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      const aiMsg = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "Sorry, I couldn't process that expense right now.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      setMessages(prev => [...prev, aiMsg]);
      saveChatMessage(aiMsg);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = async (text, action) => {
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text'
    };
    
    setMessages(prev => [...prev, userMsg]);
    saveChatMessage(userMsg);
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 800));
    let aiResponse = null;

    switch (action) {
      case 'SHOW_TODAY': {
        try {
          const token = localStorage.getItem('token');
          const res = await fetch('http://localhost:5000/expenses/today', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (!res.ok) throw new Error('Failed to fetch');
          const data = await res.json();
          
          if (data.length === 0) {
            aiResponse = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "You haven't recorded any expenses for today.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
          } else {
            const total = data.reduce((sum, exp) => sum + exp.amount, 0);
            const expenseList = data.map(exp => `• ₹${exp.amount.toLocaleString('en-IN')} on ${exp.category}`).join('\n');
            aiResponse = { id: Date.now() + 1, sender: 'ai', type: 'text', text: `Here are your expenses for today:\n${expenseList}\n\nTotal spent today: ₹${total.toLocaleString('en-IN')}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
          }
        } catch (e) {
          aiResponse = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "Sorry, I couldn't fetch your expenses right now.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        }
        break;
      }
      case 'ADD_TRAVEL_500': {
        const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
        try {
          const token = localStorage.getItem('token');
          const saveResponse = await fetch('http://localhost:5000/expense', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ amount: 500, category: 'Travel', date: todayStr })
          });
          if (!saveResponse.ok) throw new Error('Failed to save');
          const bc = new BroadcastChannel('expense_updates');
          bc.postMessage('expense_added');
          bc.close();

          aiResponse = {
            id: Date.now() + 1, sender: 'ai', type: 'structured', amount: '₹500', category: 'Travel', categoryIcon: 'flight', expenseDate: todayStr,
            text: `Added ₹500 to Travel`,
            metadata: { amount: '₹500', category: 'Travel', categoryIcon: 'flight', expenseDate: todayStr },
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        } catch (e) {
          aiResponse = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "Sorry, I couldn't save your expense right now.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        }
        break;
      }
      case 'MONTHLY_SUMMARY':
        aiResponse = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "Your total spending this month is ₹14,500.\n\nBreakdown:\n• Rent: ₹10,000\n• Food: ₹3,000\n• Travel: ₹1,500\n\nYou are 15% below your average monthly spend! 🎉", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        break;
      case 'SET_BUDGET':
        aiResponse = { id: Date.now() + 1, sender: 'ai', type: 'text', text: "Sure! I can help you set up an alert. What is your target monthly budget limit? (e.g., ₹20,000)", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        break;
      default:
        break;
    }

    if (aiResponse) {
      setMessages(prev => [...prev, aiResponse]);
      saveChatMessage(aiResponse);
    }
    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col gap-stack-md pb-48 overflow-y-auto">
        {/* System Greeting */}
        <div className="flex justify-center mb-4">
          <span className="text-[10px] text-neutral-500 bg-neutral-800/50 px-3 py-1 rounded-full uppercase tracking-widest font-bold">Today, Oct 24</span>
        </div>

        {isHistoryLoading && (
          <div className="flex flex-col items-center justify-center py-10 gap-3 opacity-50">
            <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Syncing History...</p>
          </div>
        )}

        {/* Messages List */}
        {messages.map((msg) => {
          if (msg.sender === 'ai' && msg.type === 'text') {
            return (
              <div key={msg.id} className="flex flex-col items-start max-w-[80%]">
                <div className="flex items-center gap-2 mb-2 ml-1">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[14px] text-purple-400" data-weight="fill">smart_toy</span>
                  </div>
                  <span className="text-xs font-bold text-white opacity-60">SpendIQ Assistant</span>
                </div>
                <div className="bg-surface-container border border-white/5 rounded-3xl rounded-tl-none px-6 py-4 glass-stroke shadow-lg">
                  <p className="text-on-surface font-body-md">{msg.text}</p>
                </div>
                <span className="text-[10px] text-neutral-600 mt-2 ml-2">{msg.time}</span>
              </div>
            );
          }

          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex flex-col items-end self-end max-w-[80%]">
                <div className="bg-gradient-to-br from-primary-container to-on-primary-fixed-variant text-white rounded-3xl rounded-tr-none px-6 py-4 shadow-xl shadow-purple-900/20">
                  <p className="font-body-md font-medium">{msg.text}</p>
                </div>
                <span className="text-[10px] text-neutral-600 mt-2 mr-2">{msg.time}</span>
              </div>
            );
          }

          if (msg.sender === 'ai' && msg.type === 'structured') {
            return (
              <div key={msg.id} className="flex flex-col items-start w-full max-w-md">
                <div className="flex items-center gap-2 mb-2 ml-1">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[14px] text-purple-400" data-weight="fill">smart_toy</span>
                  </div>
                  <span className="text-xs font-bold text-white opacity-60">SpendIQ Assistant</span>
                </div>
                <div className="w-full glass-card border border-purple-500/20 rounded-2xl p-5 shadow-[0_0_20px_rgba(120,50,217,0.1)] relative overflow-hidden group">
                  {/* Top Line */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-secondary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-secondary text-sm font-bold">check</span>
                    </div>
                    <p className="text-on-surface font-semibold text-base">
                      <span className="text-purple-400">{msg.amount}</span> added to <span className="text-purple-400">{msg.category}</span>
                    </p>
                  </div>
                  {/* Grid Details */}
                  <div className="grid grid-cols-3 gap-2 py-3 border-t border-white/5">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-tighter font-bold">Category</span>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-purple-400 text-sm">{msg.categoryIcon}</span>
                        <span className="text-xs text-white font-medium">{msg.category}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 border-x border-white/5 px-3">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-tighter font-bold">Amount</span>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-purple-400 text-sm">payments</span>
                        <span className="text-xs text-white font-medium">{msg.amount}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 pl-3">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-tighter font-bold">Date</span>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-purple-400 text-sm">calendar_today</span>
                        <span className="text-xs text-white font-medium">{msg.expenseDate || "Today"}</span>
                      </div>
                    </div>
                  </div>
                  {/* Glow Effect */}
                  <div className="absolute -right-10 -top-10 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors duration-500"></div>
                </div>
                <span className="text-[10px] text-neutral-600 mt-2 ml-2">{msg.time}</span>
              </div>
            );
          }
          return null;
        })}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 px-4 py-3 bg-neutral-800/30 rounded-full w-fit mt-2 ml-1">
            <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        )}
        
        {/* Empty div for scrolling to bottom */}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips & Input Area */}
      <div className="absolute bottom-0 left-0 right-0 pt-4 bg-gradient-to-t from-background to-transparent">
        {/* Suggestion Chips */}
        <div className="flex gap-stack-sm mb-6 overflow-x-auto no-scrollbar pb-2">
          {[
            { text: "Show today's expenses", action: 'SHOW_TODAY' },
            { text: "Add ₹500 travel", action: 'ADD_TRAVEL_500' },
            { text: "Monthly summary", action: 'MONTHLY_SUMMARY' },
            { text: "Set budget alert", action: 'SET_BUDGET' }
          ].map((suggestion, idx) => (
            <button 
              key={idx}
              onClick={() => handleSuggestionClick(suggestion.text, suggestion.action)}
              className="whitespace-nowrap px-4 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-purple-500/50 text-xs font-bold text-neutral-300 transition-all duration-200"
            >
              {suggestion.text}
            </button>
          ))}
        </div>
        
        {/* Sticky Bottom Input Bar */}
        <div className="relative w-full mx-auto">
          <form 
            onSubmit={handleSend}
            className="flex items-center bg-surface-container-high border border-white/10 rounded-2xl p-2 shadow-2xl focus-within:border-purple-500/50 transition-all duration-300"
          >
            <button type="button" className="p-2 text-neutral-500 hover:text-purple-400 transition-colors">
              <span className="material-symbols-outlined">attach_file</span>
            </button>
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-white placeholder-neutral-500 px-4 py-2 text-md font-medium" 
              placeholder="Try: I spent 200 on food today" 
              type="text" 
            />
            <div className="flex items-center gap-1">
              <button type="button" className="p-2 text-neutral-400 hover:text-secondary transition-colors active:scale-90 duration-150">
                <span className="material-symbols-outlined">mic</span>
              </button>
              <button 
                type="submit"
                disabled={!inputValue.trim()}
                className={`p-3 rounded-xl transition-all duration-150 flex items-center justify-center ${
                  inputValue.trim() 
                    ? 'bg-primary text-white hover:brightness-110 active:scale-95' 
                    : 'bg-white/5 text-neutral-500 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined font-bold">send</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
