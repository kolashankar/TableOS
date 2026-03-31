import React, { useEffect, useState } from 'react';
import AppShell from '../../layouts/AppShell';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, Armchair, UserCog, Settings, BarChart3, Star, Gift, Ticket, Palette, Plus, Trash2, X } from 'lucide-react';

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

const CouponsManager = () => {
  const [coupons, setCoupons] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ code: '', type: 'percentage', value: 10, min_order_amount: 0, max_discount: null, usage_limit: null });

  useEffect(() => { fetchCoupons(); }, []);
  const fetchCoupons = () => api.get('/coupons/').then(r => setCoupons(r.data)).catch(console.error);

  const addCoupon = async (e) => {
    e.preventDefault();
    await api.post('/coupons/', { ...form, min_order_amount: form.min_order_amount * 100 });
    toast.success('Coupon created');
    setShowAdd(false);
    setForm({ code: '', type: 'percentage', value: 10, min_order_amount: 0, max_discount: null, usage_limit: null });
    fetchCoupons();
  };

  const deleteCoupon = async (id) => {
    await api.delete(`/coupons/${id}`);
    toast.success('Coupon deleted');
    fetchCoupons();
  };

  return (
    <AppShell role="admin" navItems={navItems} title="Coupons" accentColor="emerald" badgeText="Admin">
      <div className="max-w-4xl mx-auto p-6 space-y-6" data-testid="coupons-page">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Coupons</h1>
          <Button size="sm" onClick={() => setShowAdd(true)} className="bg-emerald-500 hover:bg-emerald-600" data-testid="add-coupon-btn"><Plus className="h-4 w-4 mr-1" />Add Coupon</Button>
        </div>

        {showAdd && (
          <Card className="bg-[#111827] border-emerald-500/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-white text-base">New Coupon</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowAdd(false)} className="text-slate-400"><X className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={addCoupon} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Code (e.g. SAVE20)" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="coupon-code-input" />
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="bg-[#1e293b] border border-[#334155] text-white rounded-md px-3 py-2 text-sm">
                    <option value="percentage">Percentage</option>
                    <option value="flat">Flat Amount</option>
                    <option value="free_delivery">Free Delivery</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Input type="number" placeholder="Value" value={form.value} onChange={e => setForm({...form, value: parseFloat(e.target.value)})} className="bg-[#1e293b] border-[#334155] text-white" />
                  <Input type="number" placeholder="Min Order (Rs)" value={form.min_order_amount} onChange={e => setForm({...form, min_order_amount: parseInt(e.target.value) || 0})} className="bg-[#1e293b] border-[#334155] text-white" />
                  <Input type="number" placeholder="Usage Limit" value={form.usage_limit || ''} onChange={e => setForm({...form, usage_limit: parseInt(e.target.value) || null})} className="bg-[#1e293b] border-[#334155] text-white" />
                </div>
                <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600" data-testid="save-coupon-btn">Create Coupon</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {coupons.length === 0 ? <p className="text-slate-400 text-center py-8">No coupons yet</p> : (
          <div className="space-y-2">
            {coupons.map(c => (
              <Card key={c.id} className="bg-[#111827] border-[#1e293b]" data-testid={`coupon-${c.id}`}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="text-emerald-400 font-bold text-sm">{c.code}</code>
                      <Badge className="bg-[#1e293b] text-slate-300 border-[#334155] text-xs">{c.type}</Badge>
                    </div>
                    <p className="text-slate-400 text-xs mt-1">
                      {c.type === 'percentage' ? `${c.value}% off` : c.type === 'flat' ? `Rs ${c.value} off` : 'Free delivery'}
                      {c.min_order_amount > 0 ? ` on orders above Rs ${c.min_order_amount / 100}` : ''}
                      {c.usage_limit ? ` · ${c.usage_count}/${c.usage_limit} used` : ''}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => deleteCoupon(c.id)} className="text-red-400 hover:text-red-300"><Trash2 className="h-4 w-4" /></Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default CouponsManager;
