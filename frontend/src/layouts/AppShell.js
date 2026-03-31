import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ChevronLeft, ChevronRight, LogOut, Menu } from 'lucide-react';

const AppShell = ({ children, role, navItems = [], title = 'TableOS', accentColor = 'emerald', badgeText }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const logout = () => { localStorage.clear(); navigate('/login'); };

  const colorMap = { emerald: 'text-emerald-400', amber: 'text-amber-400', orange: 'text-orange-400', violet: 'text-violet-400', red: 'text-red-400', cyan: 'text-cyan-400' };
  const bgMap = { emerald: 'bg-emerald-500/10', amber: 'bg-amber-500/10', orange: 'bg-orange-500/10', violet: 'bg-violet-500/10', red: 'bg-red-500/10', cyan: 'bg-cyan-500/10' };
  const activeBgMap = { emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30', orange: 'bg-orange-500/20 text-orange-300 border-orange-500/30', violet: 'bg-violet-500/20 text-violet-300 border-violet-500/30' };
  const accent = colorMap[accentColor] || 'text-emerald-400';
  const activeBg = activeBgMap[accentColor] || activeBgMap.emerald;

  const renderNav = (isMobile) => (
    <div className={`flex flex-col h-full bg-[#111827] border-r border-[#1e293b] ${isMobile ? 'w-64' : collapsed ? 'w-16' : 'w-56'} transition-all duration-300`}>
      <div className="p-3 border-b border-[#1e293b] flex items-center justify-between">
        {!collapsed && <div className="flex items-center gap-2">
          <span className="text-white font-bold text-sm">Table<span className={accent}>OS</span></span>
          {badgeText && <Badge className={`${activeBg} text-xs px-1.5`}>{badgeText}</Badge>}
        </div>}
        {!isMobile && <button onClick={() => setCollapsed(!collapsed)} className="text-slate-400 hover:text-white p-1" data-testid="toggle-sidebar">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>}
      </div>

      <div className="flex-1 py-2 overflow-y-auto space-y-0.5 px-2">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <button key={item.path} onClick={() => { navigate(item.path); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? `${activeBg} border` : 'text-slate-400 hover:text-white hover:bg-[#1e293b]'}`}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s/g,'-')}`}>
              <item.icon className={`h-4 w-4 shrink-0 ${isActive ? '' : accent}`} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t border-[#1e293b]">
        {!collapsed && <div className="mb-2">
          <p className="text-white text-xs font-medium truncate">{user.name}</p>
          <p className="text-slate-500 text-[10px] truncate">{user.email}</p>
        </div>}
        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 text-sm transition-colors" data-testid="sidebar-logout">
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0f1c] flex" data-testid={`${role}-shell`}>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">{renderNav(false)}</div>
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
        <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
        <div className="relative z-10 h-full">{renderNav(true)}</div>
      </div>}
      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="bg-[#111827] border-b border-[#1e293b] px-4 py-3 flex items-center justify-between lg:hidden sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="text-white" data-testid="mobile-menu-toggle"><Menu className="h-5 w-5" /></button>
            <span className="text-white font-bold text-sm">{title}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
