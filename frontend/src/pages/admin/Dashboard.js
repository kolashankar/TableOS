import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent } from '../../components/ui/card';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, ShoppingCart, ChefHat, Clock, TrendingUp, Users } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Menu Manager', path: '/admin/menu', icon: UtensilsCrossed },
  { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
  { label: 'Tables', path: '/admin/tables', icon: Armchair },
  { label: 'Staff', path: '/admin/staff', icon: UserCog },
  { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { label: 'Reviews', path: '/admin/reviews', icon: Star },
  { label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Loyalty', path: '/admin/loyalty', icon: Gift },
  { label: 'Templates', path: '/admin/templates', icon: Palette },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { api.get('/analytics/dashboard').then(r => setStats(r.data)).catch(console.error); }, []);

  const cards = [
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: ShoppingCart, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Pending', value: stats?.pending_orders || 0, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Preparing', value: stats?.preparing_orders || 0, icon: ChefHat, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Completed', value: stats?.completed_orders || 0, icon: TrendingUp, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'Menu Items', value: stats?.total_menu_items || 0, icon: UtensilsCrossed, color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { label: 'Tables', value: stats?.total_tables || 0, icon: Armchair, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  ];

  const quickLinks = [
    { label: 'Menu Manager', desc: 'Manage items & categories', path: '/admin/menu', icon: UtensilsCrossed },
    { label: 'Orders', desc: 'View & manage orders', path: '/admin/orders', icon: ClipboardList },
    { label: 'Tables', desc: 'Manage tables & QR codes', path: '/admin/tables', icon: Armchair },
    { label: 'Analytics', desc: 'Revenue & order trends', path: '/admin/analytics', icon: BarChart3 },
  ];

  return (
    <AppShell role="admin" navItems={navItems} title="Admin" accentColor="emerald" badgeText="Admin">
      <div className="max-w-7xl mx-auto p-6 space-y-6" data-testid="admin-dashboard">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Restaurant overview</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {cards.map(s => (
            <Card key={s.label} className="bg-[#111827] border-[#1e293b]" data-testid={`admin-stat-${s.label.toLowerCase().replace(/\s/g,'-')}`}>
              <CardContent className="p-4 text-center">
                <div className={`mx-auto w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-2`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {stats?.total_revenue > 0 && (
          <Card className="bg-[#111827] border-[#1e293b]">
            <CardContent className="p-5"><p className="text-slate-400 text-xs uppercase">Total Revenue</p><p className="text-3xl font-bold text-emerald-400 mt-1">Rs. {((stats?.total_revenue||0)/100).toLocaleString()}</p></CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map(item => (
            <Card key={item.label} className="bg-[#111827] border-[#1e293b] hover:border-emerald-500/30 transition-all cursor-pointer group" onClick={() => navigate(item.path)} data-testid={`quick-${item.label.toLowerCase().replace(/\s/g,'-')}`}>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20"><item.icon className="h-5 w-5 text-emerald-400" /></div>
                <div><p className="text-white font-medium">{item.label}</p><p className="text-slate-400 text-xs mt-0.5">{item.desc}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export default AdminDashboard;
