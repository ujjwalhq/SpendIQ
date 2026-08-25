import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileModal from './ProfileModal';

export default function Layout() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-surface text-on-surface font-['Inter'] antialiased min-h-screen">
      {/* SideNavBar */}
      <nav className="h-screen w-64 fixed left-0 top-0 border-r border-white/5 bg-[#0a0a0b]/95 backdrop-blur-2xl flex flex-col gap-6 p-6 z-50">
        <Link to="/dashboard" className="mb-2 flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity" title="Go to Dashboard">
          <img src="/logo-icon.png" alt="SpendIQ Icon" className="w-9 h-9 object-contain rounded-xl shadow-md shadow-purple-500/20" />
          <div>
            <span className="text-xl logo-text">SPENDIQ</span>
            <p className="text-[9px] uppercase tracking-widest text-neutral-500 font-bold leading-none">Institutional Trust</p>
          </div>
        </Link>
        <div className="flex flex-col gap-1 mt-4">
          <Link to="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${location.pathname === '/dashboard' ? 'text-primary bg-primary/10' : 'text-neutral-500 hover:text-white hover:bg-white/5'}`}>
            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">dashboard</span>
            <span className="font-medium text-sm">Dashboard</span>
          </Link>
          <Link to="/chat" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${location.pathname === '/chat' ? 'text-primary bg-primary/10' : 'text-neutral-500 hover:text-white hover:bg-white/5'}`}>
            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">forum</span>
            <span className="font-medium text-sm">AI Chat</span>
          </Link>
          <Link to="/insights" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${location.pathname === '/insights' ? 'text-primary bg-primary/10' : 'text-neutral-500 hover:text-white hover:bg-white/5'}`}>
            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">auto_awesome</span>
            <span className="font-medium text-sm">Insights</span>
          </Link>
          <Link to="/records" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${location.pathname === '/records' ? 'text-primary bg-primary/10' : 'text-neutral-500 hover:text-white hover:bg-white/5'}`}>
            <span className="material-symbols-outlined group-hover:scale-110 transition-transform">receipt_long</span>
            <span className="font-medium text-sm">Records</span>
          </Link>
        </div>

        <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-3 hover:bg-white/5 p-2 -ml-2 rounded-xl transition-colors text-left flex-1"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/20 shadow-sm shadow-primary/20 overflow-hidden">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-secondary border-2 border-[#0a0a0b] rounded-full"></div>
            </div>
            <div>
              <p className="text-sm font-bold text-on-surface hover:text-white transition-colors">{user?.name || 'User'}</p>
              <p className="text-[10px] text-neutral-500">Manage Profile</p>
            </div>
          </button>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-white/5 rounded-lg text-neutral-500 hover:text-error transition-colors"
            title="Logout"
          >
            <span className="material-symbols-outlined text-xl">logout</span>
          </button>
        </div>
      </nav>

      {/* TopAppBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] border-b border-white/5 bg-surface/80 backdrop-blur-md flex items-center px-8 h-16 ml-64 z-40">
        <h1 className="font-bold text-xl text-on-surface capitalize">{location.pathname.replace('/', '') || 'Dashboard'}</h1>
      </header>

      {/* Main Content Canvas */}
      <main className="ml-64 pt-16 h-screen overflow-hidden">
        <section className="w-full h-full overflow-y-auto bg-surface p-8 scroll-smooth">
          <Outlet />
        </section>
      </main>
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  );
}
