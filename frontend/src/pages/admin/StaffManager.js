import React from 'react';
import AppShell from '../../layouts/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Users } from 'lucide-react';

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

const StaffManager = () => {
  return (
    <AppShell role="admin" navItems={navItems} title="Staff" accentColor="emerald" badgeText="Admin">
      <div className="max-w-4xl mx-auto p-6 space-y-6" data-testid="staff-manager-page">
        <h1 className="text-xl font-bold text-white">Staff Manager</h1>
        <Card className="bg-[#111827] border-[#1e293b]">
          <CardHeader><CardTitle className="text-white text-base flex items-center gap-2"><Users className="h-5 w-5 text-emerald-400" />Team Roles</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { role: 'Restaurant Owner', email: 'owner@demo.com', access: 'Full admin access' },
              { role: 'Waiter', email: 'waiter@demo.com', access: 'Table & order management' },
              { role: 'Kitchen Staff', email: 'kitchen@demo.com', access: 'Kitchen display & order prep' },
              { role: 'Delivery Agent', email: 'delivery@demo.com', access: 'Delivery assignments' },
            ].map(s => (
              <div key={s.email} className="flex items-center justify-between p-3 rounded-lg bg-[#1e293b]/40" data-testid={`staff-${s.role.toLowerCase().replace(/\s/g, '-')}`}>
                <div>
                  <p className="text-white text-sm font-medium">{s.role}</p>
                  <p className="text-slate-400 text-xs">{s.email}</p>
                </div>
                <p className="text-slate-400 text-xs">{s.access}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <p className="text-slate-500 text-xs text-center">Staff management with invite links coming soon</p>
      </div>
    </AppShell>
  );
};

export default StaffManager;
