import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('features');

  useEffect(() => {
    const sections = ['features', 'how-it-works', 'pricing', 'insights'];
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'features', label: 'Features', href: '#features' },
    { id: 'how-it-works', label: 'How it Works', href: '#how-it-works' },
    { id: 'pricing', label: 'Pricing', href: '#pricing' },
    { id: 'insights', label: 'Insights', href: '#insights' }
  ];

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen">
      {/* TopNavBar */}
      <nav className="sticky top-0 z-50 w-full bg-zinc-950/80 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_32px_0_rgba(157,92,255,0.1)]">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-8">
            <Link 
              to={user ? "/dashboard" : "/"} 
              className="flex items-center gap-3 hover:opacity-90 transition-opacity cursor-pointer"
              title={user ? "Go to Dashboard" : "SpendIQ Home"}
            >
              <img src="/logo-icon.png" alt="SpendIQ Icon" className="w-9 h-9 object-contain rounded-xl shadow-lg shadow-purple-500/20" />
              <span className="text-2xl logo-text">SPENDIQ</span>
            </Link>
            <div className="hidden md:flex gap-6">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveSection(item.id)}
                  className={`font-label-md transition-all pb-1 ${
                    activeSection === item.id
                      ? 'text-purple-400 font-semibold border-b-2 border-purple-500'
                      : 'text-zinc-400 font-medium hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <button className="btn-primary py-2 px-5 text-sm rounded-xl flex items-center gap-2">
                  <span>Go to Dashboard</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-zinc-400 font-medium hover:text-white transition-colors px-4 py-2 font-label-md active:scale-95 transform transition-transform">
                  Login
                </Link>
                <Link to="/signup">
                  <button className="btn-primary py-2 text-sm rounded-xl">
                    Get Started
                  </button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="overflow-x-hidden">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 px-6 max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-container/10 border border-primary-container/20 text-primary font-label-sm">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                <span>AI-Powered Financial Intelligence</span>
              </div>
              <h1 className="font-display-xl text-white text-5xl md:text-7xl leading-tight">
                Track Expenses by <span className="text-primary">Just Talking</span>
              </h1>
              <p className="text-on-surface-variant font-body-lg max-w-xl">
                Turn conversations into financial insights with AI. Stop manual entry and start meaningful dialogues with your money.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Link to={user ? "/dashboard" : "/signup"}>
                  <button className="btn-primary px-8 py-4">{user ? "Go to Dashboard" : "Get Started"}</button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-primary/20 blur-[100px] rounded-full"></div>
              <div className="glass-panel glass-stroke p-6 rounded-[32px] relative z-10">
                {/* Chat UI Preview */}
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <div className="bg-primary-container/20 text-primary-fixed border border-primary/20 px-4 py-3 rounded-2xl rounded-tr-none font-body-md max-w-[80%]">
                      I just spent ₹450 on a taxi to the airport.
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-on-primary text-[18px]">bolt</span>
                    </div>
                    <div className="bg-surface-container-high border border-white/5 px-4 py-3 rounded-2xl rounded-tl-none font-body-md max-w-[80%]">
                      Logged ₹450 under <span className="text-secondary font-semibold">Transport</span>. Your monthly budget for travel is now 65% utilized.
                    </div>
                  </div>
                  <div className="pt-6">
                    <div className="h-[200px] w-full rounded-2xl bg-surface-container-lowest/50 overflow-hidden relative border border-white/5">
                      <img className="w-full h-full object-cover opacity-60" data-alt="abstract sleek financial dashboard with purple glowing line chart showing upward trend and translucent data points" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC-ScZsL3TJqxpJ8LA3eRi0ee217PFwm79QKJIiQWJSYj2Mo297HZMS4ZmQ8YkgqnQRQ6ZjxIWzNaGA9Ou1G2fbgKQB3oCOWCymwzaNlDP07oJdjNl8KcM3YcrhJSFtbRg0kBC66XoT3J9KupCDuP3Dlpa76IjcaelAl3-ZJpPw0db1HdMdVVsrGIltStjrN8Ohf-fGSq9UtCJ72j-7oDrOyRd-NuxTg2ClsIM_JEe9v9ZR_nyB26jqWfse9VYVQPk_0K8tPquZmZ0"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="py-24 px-6 max-w-7xl mx-auto" id="features">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-display-lg text-white">Designed for Clarity</h2>
            <p className="text-on-surface-variant max-w-2xl mx-auto">Powerful AI engines work silently in the background to give you unprecedented control over your capital.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-6">
            <div className="md:col-span-2 lg:col-span-3 glass-panel glass-stroke p-8 rounded-[24px]">
              <span className="material-symbols-outlined text-primary text-4xl mb-4">chat_bubble</span>
              <h3 className="font-headline-md text-white mb-2">Chat-based Tracking</h3>
              <p className="text-on-surface-variant">Log expenses naturally. SpendIQ understands context, currencies, and categories automatically from your speech or text.</p>
            </div>
            <div className="md:col-span-2 lg:col-span-3 glass-panel glass-stroke p-8 rounded-[24px]">
              <span className="material-symbols-outlined text-secondary text-4xl mb-4">psychology</span>
              <h3 className="font-headline-md text-white mb-2">AI Insights</h3>
              <p className="text-on-surface-variant">Predictive analysis that identifies spending patterns and suggests ways to optimize your monthly savings goals.</p>
            </div>
            <div className="md:col-span-2 lg:col-span-2 glass-panel glass-stroke p-8 rounded-[24px]">
              <span className="material-symbols-outlined text-tertiary text-4xl mb-4">account_balance_wallet</span>
              <h3 className="font-headline-md text-white mb-2">Smart Budgeting</h3>
              <p className="text-on-surface-variant">Dynamic limits that adjust based on your income cycles and priority goals.</p>
            </div>
            <div className="md:col-span-4 lg:col-span-4 glass-panel glass-stroke p-8 rounded-[24px] overflow-hidden relative">
              <div className="relative z-10">
                <span className="material-symbols-outlined text-primary text-4xl mb-4">query_stats</span>
                <h3 className="font-headline-md text-white mb-2">Real-time Analytics</h3>
                <p className="text-on-surface-variant">Instant visualization of your net worth and cash flow across all connected accounts.</p>
              </div>
              <div className="absolute right-0 bottom-0 w-1/2 opacity-20">
                <img className="object-cover h-full" data-alt="magnified view of a glowing digital graph with teal accents on a dark background showing financial growth metrics" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrGAvHaamaB2-w6_fF0ND7V04e6xukIcUyiTbpZedEJQi2Ho_qgGCyLRysadtaQNoXn-8XMy0c4zHJyh71Mj_w5QI-HF3BP6P9RJ0KVyRT1ai6sjV-RbTQk9bMy-7zpZSs-D_sFwDH0iaX3CgohkK1iGVs2iMKlG1cFSH6AvOWxRIEvpnIgwsXZFZV0vec0MUWCukO_k6CvFq7-_eQdQgJ11w1Htgn5-1sEW060LsDoh_Elfst-uwpyWo9xtcUGXRui2E8QfnN05U"/>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 px-6 max-w-7xl mx-auto" id="how-it-works">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="w-full md:w-1/2">
              <h2 className="font-display-lg text-white mb-8">Effortless Intelligence</h2>
              <div className="space-y-12">
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full border border-primary text-primary flex items-center justify-center font-bold text-xl">1</div>
                  <div>
                    <h4 className="font-headline-md text-white mb-1">Speak or Type</h4>
                    <p className="text-on-surface-variant">"Bought a coffee for ₹120" or "Rent paid". No complicated forms required.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full border border-primary text-primary flex items-center justify-center font-bold text-xl">2</div>
                  <div>
                    <h4 className="font-headline-md text-white mb-1">AI Classification</h4>
                    <p className="text-on-surface-variant">SpendIQ categorizes and tags the expense instantly using its neural categorization engine.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full border border-primary text-primary flex items-center justify-center font-bold text-xl">3</div>
                  <div>
                    <h4 className="font-headline-md text-white mb-1">Live Update</h4>
                    <p className="text-on-surface-variant">Your dashboard and budget limits update in milliseconds across all your devices.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full md:w-1/2">
              <div className="rounded-[32px] overflow-hidden border border-white/5 relative shadow-2xl">
                <img className="w-full h-auto" data-alt="close up of a hand holding a sleek smartphone displaying a minimalist purple financial application with glowing data charts" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWLQAWXpCGkH2JRDaH6RKMV683l93rsH5v3wo2dMi5qm0vBMRexu2TSjMzyvAi9HO4NgXAdWF9wOmlzJ_3-geCaHQCwZQf-jEePZfk90JfHBkcEFsaZzgj6xQV1Ref1t8I-NjfBI8C6S1QZWTC_AKHKPINJXQecDer0q7VAwLWDp0ULcfV-HI6wBaN-pwmv7CVMF0Rd3UyXaZvMB2xAfeuDyz9OTNV0LICi92bYrajk5VOXM4N9_c1FLDwBdGd59LjHq9PJqloN0I"/>
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent"></div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Insights Highlight */}
        <section className="py-24 bg-surface-container-low/30 px-6" id="insights">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="font-display-lg text-white">AI-Powered Wins</h2>
                <p className="text-on-surface-variant">Specific actions taken by SpendIQ to optimize users' wealth.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="glass-panel glass-stroke p-6 rounded-[24px] border-l-4 border-l-secondary">
                <div className="flex justify-between mb-4">
                  <span className="text-secondary font-bold font-label-md">SUBSCRIPTION ALERT</span>
                  <span className="material-symbols-outlined text-secondary">notifications_active</span>
                </div>
                <p className="text-white text-xl font-semibold mb-2">Save ₹500/month</p>
                <p className="text-on-surface-variant text-sm">We noticed two streaming services with identical content. One can be safely cancelled.</p>
              </div>
              <div className="glass-panel glass-stroke p-6 rounded-[24px] border-l-4 border-l-primary">
                <div className="flex justify-between mb-4">
                  <span className="text-primary font-bold font-label-md">SAVINGS BOOSTER</span>
                  <span className="material-symbols-outlined text-primary">trending_up</span>
                </div>
                <p className="text-white text-xl font-semibold mb-2">+12% Wealth Gain</p>
                <p className="text-on-surface-variant text-sm">By moving idle cash to a high-yield vault, your projected annual growth increased by 12%.</p>
              </div>
              <div className="glass-panel glass-stroke p-6 rounded-[24px] border-l-4 border-l-tertiary">
                <div className="flex justify-between mb-4">
                  <span className="text-tertiary font-bold font-label-md">BUDGET OPTIMIZER</span>
                  <span className="material-symbols-outlined text-tertiary">dinner_dining</span>
                </div>
                <p className="text-white text-xl font-semibold mb-2">₹1,200 Dining Buffer</p>
                <p className="text-on-surface-variant text-sm">You are 20% under budget this week. We've allocated this surplus to your Vacation Fund.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Preview */}
        <section className="py-24 px-6 max-w-7xl mx-auto overflow-hidden">
          <div className="glass-panel glass-stroke rounded-[40px] p-2 md:p-6 lg:p-12">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="lg:w-1/3 space-y-6">
                <h2 className="font-display-lg text-white">Institutional Grade Analytics</h2>
                <p className="text-on-surface-variant">Everything from your basic spending to complex investment portfolios, analyzed with machine learning precision.</p>
                <ul className="space-y-4">
                  <li className="flex items-center gap-3 text-white">
                    <span className="material-symbols-outlined text-secondary">check_circle</span>
                    Multi-currency support
                  </li>
                  <li className="flex items-center gap-3 text-white">
                    <span className="material-symbols-outlined text-secondary">check_circle</span>
                    Bank-grade 256-bit encryption
                  </li>
                  <li className="flex items-center gap-3 text-white">
                    <span className="material-symbols-outlined text-secondary">check_circle</span>
                    Tax preparation exports
                  </li>
                </ul>
              </div>
              <div className="lg:w-2/3">
                <div className="bg-zinc-900 rounded-[24px] border border-white/5 overflow-hidden shadow-inner">
                  <img className="w-full h-auto opacity-90" data-alt="high resolution dashboard screen showing multiple dark themed widgets with purple and teal financial progress bars and scatter charts" src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9wIFjEBMYLxovZpTAXqEgjv2pNjJldqkisvpxuM2caotDXezes0PHsiz0Q8Licb2VorMqwqgHPyQHorRFH4gVSQxo-BU8ND4-3ejR3pLmnCWkpmxeBMIWNo7fhASYc3LSS0YJ1HjvWU-7CfSzxrZkgaMxnYNGY99xTh0IWbcuho_qBA6Vj4ee3671ViN2E51UNtfMW9xO_MMbYUeX2yMGKLbDq3V9iYAXxBRAydbO1SmqW2JeZHGr5uIwfNIAJrRQcUUc3sSuICg"/>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 px-6 max-w-7xl mx-auto">
          <h2 className="font-display-lg text-white text-center mb-16">Trusted by 50,000+ Users</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-panel glass-stroke p-8 rounded-[24px]">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container-highest">
                  <img className="w-full h-full object-cover" data-alt="portrait of a young professional man with a friendly smile wearing a casual shirt" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-HXD9AdoY2WGKtgrJDSluxxhdhgy_B7tsQRfmt-Hjt8_7tnDZSQpK64M_4TjIXCz448SCRCNBy_0DWT79m5bW_o-uOEweogUBc4wTkqPWHVdy0w5ApdNZ5DXv3TuohNbMMvYtDFGZnbanEtkqlYR3bkTwWnCGhwrp9mzs6YTUL2SXdl85sVEhraTLXvp3EXpFjR-MCq6VGqM2ouUBdE9RFEtwTuz0G0_ZzpvFJNdjxtNP2I3XE3pMef2PxCdOJOL-SIVW2PtpD8c"/>
                </div>
                <div>
                  <p className="text-white font-bold">Arjun Mehta</p>
                  <p className="text-zinc-500 text-xs">Product Manager</p>
                </div>
              </div>
              <p className="text-on-surface-variant font-body-md italic">"Finally, an app that actually makes me want to track my expenses. The voice entry is a game changer for my busy schedule."</p>
            </div>
            <div className="glass-panel glass-stroke p-8 rounded-[24px]">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container-highest">
                  <img className="w-full h-full object-cover" data-alt="portrait of a confident woman with glasses smiling at the camera in a modern office setting" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDX1L9XlMooULwZUlm4Co5wE81BmtppuAPZTz9rGn1omeB3nxF7QroJv0Djjh0PtIfeBglKaEBLs5V30Qp9tCHhf7jKV-yoDEOnvvtHELMKPsPrWxS9X1l9QIx_oIQ8umNE7T8XhPfPEhQRnZBR5kjveMdNW4r_lqK3m17YU-jqj3j4QjKXuuzh9d_rNeCUuUQXYcmF1I9BEUW76vqAM2ppuCwjujdk-WgFACXNNsqA9Y9DXRHprY1Py3YjDRA_Y0QLmMyfQ6Dwomc"/>
                </div>
                <div>
                  <p className="text-white font-bold">Sarah Jenkins</p>
                  <p className="text-zinc-500 text-xs">Freelance Designer</p>
                </div>
              </div>
              <p className="text-on-surface-variant font-body-md italic">"The AI insights found three forgotten subscriptions in the first 10 minutes. The app paid for itself instantly!"</p>
            </div>
            <div className="glass-panel glass-stroke p-8 rounded-[24px]">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container-highest">
                  <img className="w-full h-full object-cover" data-alt="portrait of a middle-aged male entrepreneur with a clean-cut look and professional attire" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAGglEmSStEJsHcyHFRlRnMz6QSbeECDPmYGk9KPlZKvyV33fhjWFhaaiWfH_w8ZgC9mrAMr8IKL5vyPvgsUbuYEqZfkwg_bCOHKpjtLIl55u0AcZsNvRgoGhLZhp2X0FHlfyO1xCxaeKm7kL4n3RSer5EtveB51U7yepXn6PSgV_G1ZqGM1p2K1XPoA3blSnFi6UG2xsyCDylc0WCMuHjYkTAaEYUw09L0i9kvVEocucfTMHFDIS39704ar922A4gbxuEhByMUWA8"/>
                </div>
                <div>
                  <p className="text-white font-bold">David Chen</p>
                  <p className="text-zinc-500 text-xs">Tech Founder</p>
                </div>
              </div>
              <p className="text-on-surface-variant font-body-md italic">"I've used every fintech app out there. SpendIQ is the first one that feels like it's from the future. The UI is impeccable."</p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="py-24 px-6 max-w-5xl mx-auto" id="pricing">
          <h2 className="font-display-lg text-white text-center mb-16">Choose Your Level</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Free Plan */}
            <div className="glass-panel glass-stroke p-10 rounded-[32px] flex flex-col">
              <h3 className="text-white text-2xl font-bold mb-2">Free</h3>
              <p className="text-zinc-500 mb-6">Essential tracking for individuals.</p>
              <div className="text-4xl font-black text-white mb-8">₹0 <span className="text-lg font-medium text-zinc-500">/ forever</span></div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-zinc-500 text-sm">done</span>
                  Manual & Chat tracking
                </li>
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-zinc-500 text-sm">done</span>
                  Basic monthly insights
                </li>
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-zinc-500 text-sm">done</span>
                  1 Linked bank account
                </li>
              </ul>
              <button className="btn-secondary w-full">Start for Free</button>
            </div>
            {/* Pro Plan */}
            <div className="glass-panel glass-stroke p-10 rounded-[32px] border-primary/50 relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 bg-primary text-on-primary px-4 py-1 text-xs font-bold rounded-bl-xl">POPULAR</div>
              <h3 className="text-white text-2xl font-bold mb-2">Pro</h3>
              <p className="text-zinc-500 mb-6">Full suite financial intelligence.</p>
              <div className="text-4xl font-black text-white mb-8">₹299 <span className="text-lg font-medium text-zinc-500">/ month</span></div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">done</span>
                  All Free features
                </li>
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">done</span>
                  Unlimited bank connections
                </li>
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">done</span>
                  Predictive wealth insights
                </li>
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">done</span>
                  Tax optimization engine
                </li>
                <li className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">done</span>
                  Priority support
                </li>
              </ul>
              <Link to="/signup">
                <button className="btn-primary w-full py-4">Get Pro Now</button>
              </Link>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 px-6">
          <div className="max-w-5xl mx-auto glass-panel glass-stroke rounded-[48px] p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/5 pointer-events-none"></div>
            <div className="relative z-10 space-y-8">
              <h2 className="font-display-xl text-white text-4xl md:text-6xl">Start Managing Smarter Today</h2>
              <p className="text-on-surface-variant text-xl max-w-2xl mx-auto">Join thousands of users who have transformed their relationship with money through AI intelligence.</p>
              <Link to="/signup">
                <button className="btn-primary px-12 py-6 text-xl rounded-[24px]">Get Started for Free</button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-zinc-950 w-full border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 items-center gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src="/logo-icon.png" alt="SpendIQ Icon" className="w-7 h-7 object-contain rounded-lg" />
              <span className="text-lg font-bold text-white uppercase tracking-tighter logo-text">SPENDIQ</span>
            </div>
            <p className="font-inter text-sm text-zinc-500">© 2026 SpendIQ. Precision financial intelligence.</p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-x-8 gap-y-4">
            <a className="text-zinc-500 hover:text-purple-400 transition-colors font-inter text-sm hover:underline decoration-purple-500 underline-offset-4" href="#features">Features</a>
            <a className="text-zinc-500 hover:text-purple-400 transition-colors font-inter text-sm hover:underline decoration-purple-500 underline-offset-4" href="#pricing">Pricing</a>
            <a className="text-zinc-500 hover:text-purple-400 transition-colors font-inter text-sm hover:underline decoration-purple-500 underline-offset-4" href="#">Security</a>
            <a className="text-zinc-500 hover:text-purple-400 transition-colors font-inter text-sm hover:underline decoration-purple-500 underline-offset-4" href="#">Privacy</a>
            <a className="text-zinc-500 hover:text-purple-400 transition-colors font-inter text-sm hover:underline decoration-purple-500 underline-offset-4" href="#">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
