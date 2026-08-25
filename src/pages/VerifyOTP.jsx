import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function VerifyOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  // Retrieve email from state, default to empty string if not present
  const [email, setEmail] = useState(location.state?.email || '');
  const [isEmailReadOnly, setIsEmailReadOnly] = useState(!!location.state?.email);
  
  // 6 digits OTP state
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  
  // Resend countdown timer
  const [countdown, setCountdown] = useState(0);
  
  // Refs for focusing next/prev inputs
  const inputRefs = useRef([]);

  useEffect(() => {
    // If we have a success message, clear it after 5 seconds
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    // Countdown timer effect
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Autofocus the first digit on load
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleDigitChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newDigits = [...otpDigits];
    newDigits[index] = value;
    setOtpDigits(newDigits);
    setError('');

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Backspace: clear current and focus previous
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
        inputRefs.current[index - 1].focus();
      } else if (otpDigits[index]) {
        const newDigits = [...otpDigits];
        newDigits[index] = '';
        setOtpDigits(newDigits);
      }
    }
    // Left arrow: focus previous
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
    // Right arrow: focus next
    if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (!/^\d{6}$/.test(pastedData)) return;

    const newDigits = pastedData.split('');
    setOtpDigits(newDigits);
    setError('');
    
    // Focus the last input field
    inputRefs.current[5].focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    if (!email) {
      setError('Email address is required.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Verification failed');
        } else {
          const text = await response.text();
          throw new Error('Server error occurred during verification.');
        }
      }

      const data = await response.json();
      setSuccess('Email verified successfully! Logging you in...');
      
      // Store token and user details to context (logs in)
      setTimeout(() => {
        login(data.user, data.token);
        navigate('/dashboard');
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    if (!email) {
      setError('Please enter your email to resend the code.');
      return;
    }

    setError('');
    setSuccess('');
    setResending(true);

    try {
      const response = await fetch('http://localhost:5000/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to resend verification code');
        } else {
          throw new Error('Server error occurred during resending.');
        }
      }

      setSuccess('A new 6-digit verification code has been sent to your email.');
      setCountdown(30); // Start 30 seconds countdown lockout

    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-login-gradient text-on-background font-body-md min-h-screen flex flex-col overflow-x-hidden">
      {success && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-6 py-4 rounded-2xl shadow-lg backdrop-blur-xl transition-all duration-300">
          <span className="material-symbols-outlined text-emerald-400">check_circle</span>
          <p className="font-body-md font-medium">{success}</p>
          <button 
            onClick={() => setSuccess('')}
            className="ml-2 text-emerald-500 hover:text-emerald-300 transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <header className="fixed top-0 w-full border-b border-white/10 bg-slate-950/50 backdrop-blur-md z-50">
        <div className="flex justify-between items-center h-20 px-8 max-w-[1440px] mx-auto w-full">
          <Link to="/" className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity">
            <img src="/logo-icon.png" alt="SpendIQ Icon" className="w-9 h-9 object-contain rounded-xl shadow-lg shadow-purple-500/20" />
            <span className="text-2xl logo-text">SPENDIQ</span>
          </Link>
          <nav className="flex items-center gap-8">
            <Link to="/login" className="text-slate-400 font-medium hover:text-white transition-colors duration-300 text-sm">
              Back to Login
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-8 lg:p-16 pt-28">
        <div className="w-full max-w-lg glass-stroke bg-surface-container/40 backdrop-blur-xl rounded-[28px] p-8 md:p-12 purple-glow">
          
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 border border-primary/20 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>mark_email_read</span>
            </div>
            <h1 className="font-display-lg text-display-lg text-white mb-2">Verify Your Email</h1>
            <p className="font-body-md text-body-md text-slate-400 max-w-xs mx-auto">
              Please enter the 6-digit verification code sent to your email inbox.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl flex items-start gap-2">
              <span className="material-symbols-outlined text-red-400 mt-0.5 text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Email Address Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="font-label-sm text-label-sm text-slate-300">Email Address</label>
                {isEmailReadOnly && (
                  <button 
                    type="button" 
                    onClick={() => setIsEmailReadOnly(false)}
                    className="text-xs text-primary-container hover:text-primary transition-colors cursor-pointer"
                  >
                    Change Email
                  </button>
                )}
              </div>
              <input 
                className="w-full bg-surface-container-lowest border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-container/50 focus:border-primary-container transition-all disabled:opacity-50 disabled:cursor-not-allowed" 
                placeholder="name@company.com" 
                type="email" 
                required
                disabled={isEmailReadOnly}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* OTP Inputs Group */}
            <div className="space-y-3">
              <label className="font-label-sm text-label-sm text-slate-300 ml-1 block">Verification Code</label>
              
              <div className="flex justify-between gap-2.5 md:gap-4" onPaste={handlePaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (inputRefs.current[idx] = el)}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-surface-container-lowest border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
                  />
                ))}
              </div>
            </div>

            {/* Submit Verification */}
            <button 
              className="btn-primary w-full py-4 mt-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" 
              type="submit"
              disabled={loading || otpDigits.some(d => !d)}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 width-5 text-white" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </>
              ) : 'Verify Code'}
            </button>
          </form>

          {/* Resend Action */}
          <div className="mt-8 text-center border-t border-white/5 pt-6">
            <p className="font-label-md text-label-md text-slate-400 flex items-center justify-center gap-1.5">
              <span>Didn't receive the email?</span>
              <button 
                type="button"
                onClick={handleResend}
                disabled={resending || countdown > 0}
                className="text-primary-container font-semibold hover:text-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {countdown > 0 ? `Resend Code in ${countdown}s` : resending ? 'Resending...' : 'Resend OTP'}
              </button>
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-white/5 bg-slate-950 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center px-8 max-w-[1440px] mx-auto gap-4">
          <p className="text-sm font-['Inter'] text-slate-500">© 2024 SpendIQ Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
