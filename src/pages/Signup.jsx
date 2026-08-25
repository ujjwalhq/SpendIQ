import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: formData.fullName, 
          email: formData.email, 
          password: formData.password 
        })
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Signup failed');
        } else {
          const text = await response.text();
          console.error("Non-JSON error response:", text);
          throw new Error("Server error (HTML received). Please check backend logs.");
        }
      }

      const data = await response.json();

      navigate('/verify-otp', {
        state: {
          email: formData.email,
          successMessage: "Account created successfully. We've sent a 6-digit OTP code to your email."
        }
      });
    } catch (err) {
      setErrors({ server: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name] || errors.server) {
      setErrors(prev => ({ ...prev, [name]: '', server: '' }));
    }
  };

  return (
    <div className="bg-login-gradient text-on-background font-body-md min-h-screen flex flex-col overflow-x-hidden">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full border-b border-white/10 bg-slate-950/50 backdrop-blur-md z-50">
        <div className="flex justify-between items-center h-20 px-8 max-w-[1440px] mx-auto w-full">
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity">
            <img src="/logo-icon.png" alt="SpendIQ Icon" className="w-9 h-9 object-contain rounded-xl shadow-lg shadow-purple-500/20" />
            <span className="text-2xl logo-text">SPENDIQ</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <a className="text-slate-400 font-medium hover:text-white transition-colors duration-300 font-label-md text-label-md" href="#">Help</a>
            <Link to="/login">
              <button className="btn-secondary py-2 px-6 rounded-full text-sm">
                Login
              </button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row max-w-[1440px] mx-auto w-full pt-20">
        {/* Left Section: Signup Card */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 lg:p-16">
          <div className="w-full max-w-md glass-stroke bg-surface-container/40 backdrop-blur-xl rounded-[24px] p-8 md:p-12 purple-glow mt-8">
            <div className="mb-8">
              <h1 className="font-display-lg text-display-lg text-white mb-2">Create Account</h1>
              <p className="font-body-md text-body-md text-slate-400">Start tracking your expenses with AI</p>
            </div>

            {errors.server && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
                {errors.server}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1.5">
                <label className="font-label-sm text-label-sm text-slate-300 ml-1">Full Name</label>
                <input 
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={`w-full bg-surface-container-lowest border ${errors.fullName ? 'border-error/50 focus:ring-error/50 focus:border-error' : 'border-white/10 focus:ring-primary-container/50 focus:border-primary-container'} rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 transition-all`} 
                  placeholder="John Doe" 
                  type="text" 
                />
                {errors.fullName && <p className="text-error text-[11px] ml-1 mt-1">{errors.fullName}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-label-sm text-label-sm text-slate-300 ml-1">Email Address</label>
                <input 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full bg-surface-container-lowest border ${errors.email ? 'border-error/50 focus:ring-error/50 focus:border-error' : 'border-white/10 focus:ring-primary-container/50 focus:border-primary-container'} rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 transition-all`} 
                  placeholder="name@company.com" 
                  type="email" 
                />
                {errors.email && <p className="text-error text-[11px] ml-1 mt-1">{errors.email}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-label-sm text-label-sm text-slate-300 ml-1">Password</label>
                <div className="relative">
                  <input 
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full bg-surface-container-lowest border ${errors.password ? 'border-error/50 focus:ring-error/50 focus:border-error' : 'border-white/10 focus:ring-primary-container/50 focus:border-primary-container'} rounded-xl pl-4 pr-12 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 transition-all`} 
                    placeholder="••••••••" 
                    type={showPassword ? "text" : "password"} 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {errors.password && <p className="text-error text-[11px] ml-1 mt-1">{errors.password}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="font-label-sm text-label-sm text-slate-300 ml-1">Confirm Password</label>
                <div className="relative">
                  <input 
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full bg-surface-container-lowest border ${errors.confirmPassword ? 'border-error/50 focus:ring-error/50 focus:border-error' : 'border-white/10 focus:ring-primary-container/50 focus:border-primary-container'} rounded-xl pl-4 pr-12 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 transition-all`} 
                    placeholder="••••••••" 
                    type={showConfirmPassword ? "text" : "password"} 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]">{showConfirmPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-error text-[11px] ml-1 mt-1">{errors.confirmPassword}</p>}
              </div>

              <button 
                className="btn-primary w-full py-3.5 mt-6 disabled:opacity-50 disabled:cursor-not-allowed" 
                type="submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>

            <p className="mt-6 text-center font-label-md text-label-md text-slate-400">
              Already have an account? <Link to="/login" className="text-primary-container font-semibold hover:text-primary transition-colors">Login</Link>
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
