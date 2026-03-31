import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ArrowLeft, Users } from 'lucide-react';

const StaffManager = () => {
  const navigate = useNavigate();
  const roleColors = { ADMIN: 'text-emerald-400', MANAGER: 'text-cyan-400', WAITER: 'text-amber-400', KITCHEN: 'text-violet-400', DELIVERY: 'text-rose-400', CUSTOMER: 'text-slate-400' };

  return (
    <div className="min-h-screen bg-[#0a0f1c]" data-testid="staff-manager-page">
      <nav className="bg-[#111827] border-b border-[#1e293b] px-6 py-3 flex items-center gap-3 sticky top-0 z-50">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin')} className="text-slate-300 hover:text-white hover:bg-[#1e293b]"><ArrowLeft className="h-4 w-4" /></Button>
        <span className="text-white font-bold">Staff Manager</span>
      </nav>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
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
    </div>
  );
};

export default StaffManager;
