import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ShoppingCart, ChefHat, UtensilsCrossed, TrendingUp, Clock, Users, LayoutGrid, LogOut, Menu as MenuIcon, ClipboardList, Armchair, UserCog } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    api.get('/analytics/dashboard').then(res => setStats(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const logout = () => { localStorage.clear(); navigate('/login'); };

  const statCards = [
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: ShoppingCart, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Pending', value: stats?.pending_orders || 0, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Preparing', value: stats?.preparing_orders || 0, icon: ChefHat, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Completed', value: stats?.completed_orders || 0, icon: TrendingUp, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'Menu Items', value: stats?.total_menu_items || 0, icon: UtensilsCrossed, color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { label: 'Tables', value: stats?.total_tables || 0, icon: LayoutGrid, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  ];

  const navItems = [
    { label: 'Menu Manager', icon: MenuIcon, path: '/admin/menu', desc: 'Manage categories & items' },
    { label: 'Orders', icon: ClipboardList, path: '/admin/orders', desc: 'View & manage orders' },
    { label: 'Tables', icon: Armchair, path: '/admin/tables', desc: 'Manage dining tables & QR' },
    { label: 'Staff', icon: UserCog, path: '/admin/staff', desc: 'Manage team members' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="admin-dashboard">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-6 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <ChefHat className="h-5 w-5 text-emerald-400" />
          <span className="text-white font-bold text-lg">Table<span className="text-emerald-400">OS</span></span>
          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">Admin</Badge>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm hidden sm:block">Hi, {user?.name}</span>
          <Button variant="ghost" size="sm" onClick={logout} className="text-slate-400 hover:text-red-400" data-testid="admin-logout-button"><LogOut className="h-4 w-4" /></Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Restaurant overview and quick actions</p>
        </div>

        {loading ? <p className="text-slate-400">Loading stats...</p> : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {statCards.map((s) => (
                <Card key={s.label} className="bg-[#111827] border-[#1e293b]" data-testid={`admin-stat-${s.label.toLowerCase().replace(/\s/g,'-')}`}>
                  <CardContent className="p-4 text-center">
                    <div className={`mx-auto w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
                      <s.icon className={`h-5 w-5 ${s.color}`} />
                    </div>
                    <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {stats?.total_revenue > 0 && (
              <Card className="bg-[#111827] border-[#1e293b]">
                <CardContent className="p-5">
                  <p className="text-slate-400 text-xs uppercase tracking-wider">Total Revenue</p>
                  <p className="text-3xl font-bold text-emerald-400 mt-1">Rs. {((stats?.total_revenue || 0) / 100).toLocaleString()}</p>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {navItems.map((item) => (
                <Card key={item.label} className="bg-[#111827] border-[#1e293b] hover:border-emerald-500/30 transition-all cursor-pointer group" onClick={() => navigate(item.path)} data-testid={`nav-${item.label.toLowerCase().replace(/\s/g,'-')}`}>
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                      <item.icon className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{item.label}</p>
                      <p className="text-slate-400 text-xs mt-0.5">{item.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
