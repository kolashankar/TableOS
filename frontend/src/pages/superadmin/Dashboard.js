import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Building2, Users, ShoppingCart, TrendingUp, LogOut, Store, LayoutDashboard } from 'lucide-react';

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/superadmin/dashboard/stats'),
      api.get('/superadmin/tenants'),
    ]).then(([statsRes, tenantsRes]) => {
      setStats(statsRes.data);
      setTenants(tenantsRes.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const logout = () => { localStorage.clear(); navigate('/login'); };

  if (loading) return <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center text-white">Loading...</div>;

  const statCards = [
    { label: 'Total Tenants', value: stats?.total_tenants || 0, icon: Building2, color: 'text-emerald-400' },
    { label: 'Active Tenants', value: stats?.active_tenants || 0, icon: Store, color: 'text-cyan-400' },
    { label: 'Total Users', value: stats?.total_users || 0, icon: Users, color: 'text-violet-400' },
    { label: 'Total Orders', value: stats?.total_orders || 0, icon: ShoppingCart, color: 'text-amber-400' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="superadmin-dashboard">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-6 py-3 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="h-5 w-5 text-emerald-400" />
          <span className="text-white font-bold text-lg">Table<span className="text-emerald-400">OS</span></span>
          <Badge className="bg-red-500/20 text-red-300 border-red-500/30 text-xs">Super Admin</Badge>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/superadmin/tenants"><Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-[#1e293b]" data-testid="manage-tenants-link">Tenants</Button></Link>
          <Button variant="ghost" size="sm" onClick={logout} className="text-slate-400 hover:text-red-400 hover:bg-[#1e293b]" data-testid="logout-button"><LogOut className="h-4 w-4" /></Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Overview</h1>
          <p className="text-slate-400 text-sm mt-1">Manage all restaurants on TableOS</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <Card key={s.label} className="bg-[#111827] border-[#1e293b]" data-testid={`stat-${s.label.toLowerCase().replace(/\s/g,'-')}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">{s.label}</p>
                    <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                  </div>
                  <s.icon className={`h-8 w-8 ${s.color} opacity-40`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-[#111827] border-[#1e293b]">
          <CardHeader><CardTitle className="text-white text-base">Recent Tenants</CardTitle></CardHeader>
          <CardContent>
            {tenants.length === 0 ? (
              <p className="text-slate-400 text-sm">No tenants yet</p>
            ) : (
              <div className="space-y-3">
                {tenants.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-[#1e293b]/50 hover:bg-[#1e293b] transition-colors" data-testid={`tenant-row-${t.slug}`}>
                    <div>
                      <p className="text-white font-medium">{t.business_name}</p>
                      <p className="text-slate-400 text-xs">/{t.slug}</p>
                    </div>
                    <Badge className={t.status === 'active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'}>{t.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
