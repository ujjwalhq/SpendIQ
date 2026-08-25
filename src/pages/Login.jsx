import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [successMsg, setSuccessMsg] = useState(location.state?.successMessage || '');

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(''), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Login failed');
        } else {
          const text = await response.text();
          console.error("Non-JSON error response:", text);
          throw new Error("Server error (HTML received). Please check backend logs.");
        }
      }

      const data = await response.json();

      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-login-gradient text-on-background font-body-md min-h-screen flex flex-col overflow-x-hidden">
      {successMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-6 py-4 rounded-2xl shadow-lg backdrop-blur-xl transition-all duration-300">
          <span className="material-symbols-outlined text-emerald-400">check_circle</span>
          <p className="font-body-md font-medium">{successMsg}</p>
          <button 
            onClick={() => setSuccessMsg('')}
            className="ml-2 text-emerald-500 hover:text-emerald-300 transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}
      {/* TopAppBar */}
      <header className="fixed top-0 w-full border-b border-white/10 bg-slate-950/50 backdrop-blur-md z-50">
        <div className="flex justify-between items-center h-20 px-8 max-w-[1440px] mx-auto w-full">
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity">
            <img src="/logo-icon.png" alt="SpendIQ Icon" className="w-9 h-9 object-contain rounded-xl shadow-lg shadow-purple-500/20" />
            <span className="text-2xl logo-text">SPENDIQ</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <a className="text-slate-400 font-medium hover:text-white transition-colors duration-300 font-label-md text-label-md" href="#">Help</a>
            <Link to="/signup">
              <button className="btn-primary py-2 px-6 rounded-full text-sm">
                Sign Up
              </button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row max-w-[1440px] mx-auto w-full pt-20">
        {/* Left Section: Login Card */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 lg:p-16">
          <div className="w-full max-w-md glass-stroke bg-surface-container/40 backdrop-blur-xl rounded-[24px] p-8 md:p-12 purple-glow">
            <div className="mb-10">
              <h1 className="font-display-lg text-display-lg text-white mb-2">Welcome Back</h1>
              <p className="font-body-md text-body-md text-slate-400">Manage your expenses with AI</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl flex flex-col gap-2">
                <span>{error}</span>
                {error.toLowerCase().includes("verify") && (
                  <button
                    type="button"
                    onClick={() => navigate('/verify-otp', { state: { email } })}
                    className="text-primary-container font-semibold hover:text-primary transition-colors text-left text-xs underline cursor-pointer mt-1"
                  >
                    Verify your email now &rarr;
                  </button>
                )}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="font-label-sm text-label-sm text-slate-300 ml-1">Email</label>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-container/50 focus:border-primary-container transition-all" 
                  placeholder="name@company.com" 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="font-label-sm text-label-sm text-slate-300">Password</label>
                  <a className="font-label-sm text-label-sm text-primary-container hover:text-primary transition-colors" href="#">Forgot password?</a>
                </div>
                <input 
                  className="w-full bg-surface-container-lowest border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-container/50 focus:border-primary-container transition-all" 
                  placeholder="••••••••" 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button 
                className="btn-primary w-full py-4 disabled:opacity-50 disabled:cursor-not-allowed" 
                type="submit"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="mt-8 text-center font-label-md text-label-md text-slate-400">
              Don't have an account? <Link to="/signup" className="text-primary-container font-semibold hover:text-primary transition-colors">Sign Up</Link>
            </p>
          </div>
        </div>

        {/* Right Section: App Preview */}
        <div className="hidden md:flex w-1/2 items-center justify-center p-8 lg:p-16 overflow-hidden">
          <div className="relative w-full max-w-xl">
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#9D5CFF]/20 blur-[100px] rounded-full"></div>
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-secondary/10 blur-[100px] rounded-full"></div>

            <div className="relative z-10 space-y-8">
              <h2 className="font-display-xl text-display-xl text-white leading-tight">
                Track expenses by <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">just talking</span>
              </h2>

              {/* Preview UI Frame */}
              <div className="glass-stroke bg-surface-container-low/80 rounded-[32px] overflow-hidden shadow-2xl border border-white/5 h-[480px] flex flex-col">
                {/* Preview Header */}
                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                    </div>
                    <div>
                      <p className="font-label-md text-label-md text-white">SpendIQ Assistant</p>
                      <p className="font-label-sm text-label-sm text-secondary">Always active</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-slate-700"></div>
                    <div className="w-2 h-2 rounded-full bg-slate-700"></div>
                  </div>
                </div>

                {/* Preview Chat Area */}
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="max-w-[80%] bg-primary-container/20 glass-stroke rounded-[24px] rounded-tr-none p-4">
                      <p className="font-body-md text-body-md text-white">I spent $42 on lunch at the Italian bistro today.</p>
                    </div>
                  </div>

                  {/* AI Response */}
                  <div className="flex justify-start">
                    <div className="max-w-[80%] bg-surface-container-highest/50 glass-stroke border-l-2 border-l-secondary rounded-[24px] rounded-tl-none p-4">
                      <p className="font-body-md text-body-md text-slate-300">Got it! I've logged $42.00 under <span className="text-secondary font-semibold">Dining</span>. Your remaining monthly budget for food is $258.</p>
                      
                      {/* Mini Chart Inside Chat */}
                      <div className="mt-4 p-3 bg-black/20 rounded-xl">
                        <div className="flex justify-between items-end h-16 gap-1">
                          <div className="w-full bg-slate-800 rounded-t-sm h-[40%]"></div>
                          <div className="w-full bg-slate-800 rounded-t-sm h-[60%]"></div>
                          <div className="w-full bg-slate-800 rounded-t-sm h-[30%]"></div>
                          <div className="w-full bg-primary-container h-[90%] rounded-t-sm shadow-[0_0_15px_rgba(170,115,255,0.4)]"></div>
                          <div className="w-full bg-slate-800 rounded-t-sm h-[50%]"></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-[10px] text-slate-500">Mon</span>
                          <span className="text-[10px] text-primary-container font-bold">Tue</span>
                          <span className="text-[10px] text-slate-500">Wed</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Input Area */}
                <div className="p-6 pt-0">
                  <div className="bg-surface-container-highest/40 border border-white/5 rounded-full px-6 py-4 flex items-center gap-3">
                    <span className="material-symbols-outlined text-slate-500">mic</span>
                    <span className="text-slate-500 font-body-md flex-1">Type or ask anything...</span>
                    <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -right-12 top-1/4 glass-stroke bg-surface-container/60 p-4 rounded-2xl shadow-xl w-40 transform rotate-6 hidden lg:block">
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Savings</p>
                <p className="text-white text-xl font-bold">+12.5%</p>
                <div className="w-full h-1 bg-secondary/20 rounded-full mt-2 overflow-hidden">
                  <div className="w-[70%] h-full bg-secondary"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 border-t border-white/5 bg-slate-950 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 max-w-[1440px] mx-auto gap-4">
          <p className="text-sm font-['Inter'] text-slate-500">© 2024 SpendIQ Inc. Built for the future of finance.</p>
          <div className="flex gap-8">
            <a className="text-slate-500 hover:text-[#9D5CFF] transition-colors cursor-pointer text-sm font-['Inter']" href="#">Privacy Policy</a>
            <a className="text-slate-500 hover:text-[#9D5CFF] transition-colors cursor-pointer text-sm font-['Inter']" href="#">Terms of Service</a>
            <a className="text-slate-500 hover:text-[#9D5CFF] transition-colors cursor-pointer text-sm font-['Inter']" href="#">Security</a>
            <a className="text-slate-500 hover:text-[#9D5CFF] transition-colors cursor-pointer text-sm font-['Inter']" href="#">Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
