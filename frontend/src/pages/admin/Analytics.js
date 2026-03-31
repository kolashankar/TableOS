import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette } from 'lucide-react';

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

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#06b6d4'];

const Analytics = () => {
  const [revenue, setRevenue] = useState([]);
  const [byType, setByType] = useState([]);
  const [popular, setPopular] = useState([]);
  const [byHour, setByHour] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/revenue-chart?days=30'),
      api.get('/analytics/orders-by-type'),
      api.get('/analytics/popular-items?limit=8'),
      api.get('/analytics/orders-by-hour'),
    ]).then(([rev, type, pop, hour]) => {
      setRevenue(rev.data.map(d => ({ ...d, revenue: d.revenue / 100 })));
      setByType(type.data);
      setPopular(pop.data.map(d => ({ ...d, revenue: d.revenue / 100 })));
      setByHour(hour.data);
    }).catch(console.error);
  }, []);

  return (
    <AppShell role="admin" navItems={navItems} title="Analytics" accentColor="emerald" badgeText="Admin">
      <div className="max-w-7xl mx-auto p-6 space-y-6" data-testid="analytics-page">
        <h1 className="text-2xl font-bold text-white">Analytics</h1>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="bg-[#111827] border-[#1e293b]" data-testid="revenue-chart">
            <CardHeader><CardTitle className="text-white text-base">Revenue (Last 30 Days)</CardTitle></CardHeader>
            <CardContent>
              {revenue.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">No revenue data yet. Place some orders!</p> : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={revenue}><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="date" stroke="#64748b" fontSize={10} /><YAxis stroke="#64748b" fontSize={10} /><Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} /><Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} /></LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-[#1e293b]" data-testid="orders-by-type-chart">
            <CardHeader><CardTitle className="text-white text-base">Orders by Type</CardTitle></CardHeader>
            <CardContent>
              {byType.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">No order data yet</p> : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart><Pie data={byType} cx="50%" cy="50%" outerRadius={80} dataKey="count" nameKey="type" label={({ type, count }) => `${type?.replace('_',' ')} (${count})`}>
                    {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie><Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} /></PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-[#1e293b]" data-testid="popular-items-chart">
            <CardHeader><CardTitle className="text-white text-base">Popular Items</CardTitle></CardHeader>
            <CardContent>
              {popular.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">No data yet</p> : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={popular} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis type="number" stroke="#64748b" fontSize={10} /><YAxis type="category" dataKey="name" stroke="#64748b" fontSize={10} width={100} /><Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} /><Bar dataKey="quantity" fill="#6366f1" radius={[0, 4, 4, 0]} /></BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-[#1e293b]" data-testid="hourly-chart">
            <CardHeader><CardTitle className="text-white text-base">Orders by Hour</CardTitle></CardHeader>
            <CardContent>
              {byHour.length === 0 ? <p className="text-slate-400 text-sm py-8 text-center">No data yet</p> : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={byHour}><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="hour" stroke="#64748b" fontSize={10} /><YAxis stroke="#64748b" fontSize={10} /><Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} /><Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} /></BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
};

export default Analytics;
