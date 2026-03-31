import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Crown, TrendingUp } from 'lucide-react';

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

const tierColors = {
  bronze: 'bg-amber-700/20 text-amber-400 border-amber-700/30',
  silver: 'bg-slate-400/20 text-slate-300 border-slate-400/30',
  gold: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  platinum: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
};

const LoyaltyManager = () => {
  const [rules, setRules] = useState([]);

  useEffect(() => { api.get('/loyalty/rules').then(r => setRules(r.data)).catch(console.error); }, []);

  const tierInfo = [
    { name: 'Bronze', range: '0 - 500 points', perks: 'Basic rewards', color: tierColors.bronze },
    { name: 'Silver', range: '501 - 2000 points', perks: '5% bonus on all orders', color: tierColors.silver },
    { name: 'Gold', range: '2001 - 5000 points', perks: '10% bonus + priority service', color: tierColors.gold },
    { name: 'Platinum', range: '5000+ points', perks: '15% bonus + birthday special', color: tierColors.platinum },
  ];

  return (
    <AppShell role="admin" navItems={navItems} title="Loyalty" accentColor="emerald" badgeText="Admin">
      <div className="max-w-4xl mx-auto p-6 space-y-6" data-testid="loyalty-page">
        <h1 className="text-2xl font-bold text-white">Loyalty Program</h1>

        <Card className="bg-[#111827] border-[#1e293b]">
          <CardHeader><CardTitle className="text-white text-base flex items-center gap-2"><Crown className="h-5 w-5 text-amber-400" />Earning Rules</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 rounded-lg bg-[#1e293b]/50 flex items-center justify-between">
              <div><p className="text-white text-sm font-medium">Points per Rs 10 spent</p><p className="text-slate-400 text-xs">Customers earn 1 point for every Rs 10 spent</p></div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">Active</Badge>
            </div>
            <div className="p-3 rounded-lg bg-[#1e293b]/50 flex items-center justify-between">
              <div><p className="text-white text-sm font-medium">Redemption Rate</p><p className="text-slate-400 text-xs">100 points = Rs 10 discount at checkout</p></div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">Active</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#111827] border-[#1e293b]">
          <CardHeader><CardTitle className="text-white text-base flex items-center gap-2"><TrendingUp className="h-5 w-5 text-violet-400" />Tier Levels</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tierInfo.map(t => (
                <div key={t.name} className={`p-4 rounded-lg border ${t.color}`} data-testid={`tier-${t.name.toLowerCase()}`}>
                  <p className="font-bold text-sm">{t.name}</p>
                  <p className="text-xs opacity-80 mt-1">{t.range}</p>
                  <p className="text-xs opacity-60 mt-1">{t.perks}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default LoyaltyManager;
