import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { toast } from 'sonner';
import { Store, ArrowRight } from 'lucide-react';

const OnboardingWizard = () => {
  const [form, setForm] = useState({
    business_name: '', slug: '', tagline: '', description: '', business_type: 'restaurant',
    phone: '', email: '', address: '', dine_in_enabled: true, takeout_enabled: true, delivery_enabled: true,
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSlug = (name) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setForm(prev => ({ ...prev, business_name: name, slug }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/onboarding/create-tenant', form);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.tenant_id = res.data.tenant.id;
      localStorage.setItem('user', JSON.stringify(user));
      toast.success('Restaurant created!');
      navigate('/admin');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to create tenant');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] flex items-center justify-center p-4" data-testid="onboarding-page">
      <Card className="w-full max-w-lg bg-[#111827]/90 border-[#1e293b] backdrop-blur-xl">
        <CardHeader className="text-center">
          <Store className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
          <CardTitle className="text-white text-xl">Setup Your Restaurant</CardTitle>
          <CardDescription className="text-slate-400">Tell us about your business</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input placeholder="Restaurant Name" value={form.business_name} onChange={e => handleSlug(e.target.value)} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="onboarding-name-input" />
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm shrink-0">tableos.com/</span>
              <Input placeholder="slug" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} required className="bg-[#1e293b] border-[#334155] text-white" data-testid="onboarding-slug-input" />
            </div>
            <Input placeholder="Tagline" value={form.tagline} onChange={e => setForm({...form, tagline: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
            <Input placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
            <Input placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
            <Input placeholder="Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="bg-[#1e293b] border-[#334155] text-white" />
            <div className="space-y-2">
              <p className="text-slate-300 text-sm">Order Modes</p>
              <div className="flex gap-3">
                {[{ key: 'dine_in_enabled', label: 'Dine In' }, { key: 'takeout_enabled', label: 'Takeout' }, { key: 'delivery_enabled', label: 'Delivery' }].map(m => (
                  <label key={m.key} className="flex items-center gap-2 text-slate-300 text-sm cursor-pointer">
                    <input type="checkbox" checked={form[m.key]} onChange={e => setForm({...form, [m.key]: e.target.checked})} className="rounded" />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-600 h-11" data-testid="onboarding-submit-button">
              {loading ? 'Creating...' : <span className="flex items-center gap-2">Launch Restaurant <ArrowRight className="h-4 w-4" /></span>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingWizard;
